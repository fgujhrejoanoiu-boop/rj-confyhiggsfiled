"""R17-F29 R02 Multilingual TTS & R10 Voice Command Mode production service."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.auth.r17_auth_guard import AuthenticatedPrincipal
from core.voice_multimodal.pcm_audio import PinnedSileroVAD, encode_opus_packets
from core.r17_platform.db import (
    NotFoundError,
    R17Batch1Database,
    R17FeatureRepository,
    StoredRecord,
)
from core.r17_platform.resilience import (
    CloudEventEnvelope,
    ObservabilityRingBuffer,
    TenantCircuitBreaker,
    TenantTokenBucketLimiter,
    canonical_json,
    sha256_hex,
)
from core.voice_multimodal.r02_multilingual_tts_r10_voice_command_mode_adapter import (
    MultilingualVoiceAdapter,
)
from core.voice_multimodal.r02_multilingual_tts_r10_voice_command_mode_schema import (
    VoiceSessionCreateRequest,
    VoiceSessionUpdateRequest,
)

EVENT_TYPE_F29 = "com.atelier.r17.r02_multilingual_tts_r10_voice_command_mode.v1"


class MultilingualVoiceService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F29", "voc")
        self.adapter = MultilingualVoiceAdapter(
            signing_secret=signing_secret,
            pool_fn=pool_fn,
            circuit_breaker=TenantCircuitBreaker(),
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    def process_authorized_audio(
        self,
        *,
        principal: AuthenticatedPrincipal,
        resource_id: str,
        expected_version: int,
        pcm: bytes,
        vad: PinnedSileroVAD,
        authorize: Callable[[AuthenticatedPrincipal, str], bool],
    ) -> tuple[dict[str, Any], tuple[bytes, ...]]:
        """Internal bounded worker; no persisted audio, speech synthesis or command."""
        self.limiter.consume(principal.tenant_id)

        def check():
            record = self.repo.get_by_id(
                tenant_id=principal.tenant_id, resource_id=resource_id
            )
            if record is None:
                raise NotFoundError("Voice session not found")
            if (
                type(expected_version) is not int
                or record.version != expected_version
                or record.status != "pending"
                or authorize(principal, resource_id) is not True
            ):
                raise PermissionError("Voice session stale, archived or unauthorized")
            return record

        record = check()
        result = vad.analyze(pcm, threshold=record.payload["vad_threshold"])
        codec = record.payload["codec"]
        if codec == "opus":
            packets = encode_opus_packets(pcm)
        elif codec == "pcm16":
            packets = tuple(pcm[i : i + 640] for i in range(0, len(pcm), 640))
        else:
            raise ValueError("Unsupported audio codec")
        check()
        result.update(
            codec=codec,
            packet_count=len(packets),
            packet_samples=320,
            padded_sample_count=(
                len(packets) * 320 if codec == "opus" else result["sample_count"]
            ),
            transport_verified=False,
        )
        return result, packets

    @staticmethod
    def _public_status(status: str) -> str:
        return status if status in {"pending", "archived", "deleted"} else "unverified"

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        return {
            "id": rec.id,
            "feature_id": "R17-F29",
            "tenant_id": rec.tenant_id,
            "idempotency_key": rec.idempotency_key,
            "status": self._public_status(rec.status),
            "version": rec.version,
            "audit_checksum": rec.audit_checksum,
            "payload": {
                **{
                    key: value
                    for key, value in rec.payload.items()
                    if key
                    not in {
                        "stream_signature",
                        "stream_digest",
                        "command_intent",
                        "chunk_count",
                        "vad_schedule",
                        "pool_ack",
                        "sla_met",
                        "fallback_envelope",
                    }
                },
                "status": self._public_status(rec.status),
                "synthesis_mode": "text_metadata_preview",
                "audio_generated": False,
                "command_executed": False,
            },
            "idempotent_replay": idempotent_replay,
            "created_at": rec.created_at,
            "updated_at": rec.updated_at,
        }

    def create_or_replay(
        self,
        tenant_id: str,
        actor_id: str,
        idempotency_key: str,
        raw_payload: dict[str, Any],
    ) -> tuple[dict[str, Any], bool]:
        self.limiter.consume(tenant_id)
        req = VoiceSessionCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = self.adapter.synthesize_session(
            tenant_id=tenant_id, req=req
        )
        evaluated["degraded_fallback_used"] = degraded
        if degraded and fallback_err is not None:
            evaluated["fallback_envelope"] = fallback_err

        rec, is_replay = self.repo.create_idempotent(
            tenant_id=tenant_id,
            actor_id=actor_id,
            idempotency_key=idempotency_key,
            request_fingerprint=fingerprint,
            status=evaluated["status"],
            payload=evaluated,
            event_type=EVENT_TYPE_F29,
            usage_units=1,
            usage_unit_kind="voice_text_previews",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F29,
                    source="/api/v2/own-09/r02-multilingual-tts-r10-voice-command-mode",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "locale": req.locale,
                        "codec": req.codec,
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Voice session '{resource_id}' not found.")
        return self._serialize(rec)

    def list_items(
        self, tenant_id: str, limit: int = 50, offset: int = 0
    ) -> list[dict[str, Any]]:
        return [
            self._serialize(r)
            for r in self.repo.list_for_tenant(
                tenant_id=tenant_id, limit=limit, offset=offset
            )
        ]

    def update(
        self,
        tenant_id: str,
        actor_id: str,
        resource_id: str,
        raw_payload: dict[str, Any],
    ) -> dict[str, Any]:
        self.limiter.consume(tenant_id)
        req = VoiceSessionUpdateRequest.model_validate(raw_payload)
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=req.status,
            payload_updates={"status": req.status},
            event_type=EVENT_TYPE_F29,
        )
        return self._serialize(rec)

    update_optimistic = update

    def delete(self, tenant_id: str, actor_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F29,
        )
        return {
            "id": rec.id,
            "status": rec.status,
            "deleted_at": rec.deleted_at,
            "audit_checksum": rec.audit_checksum,
        }

    def verify(self, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Voice session '{resource_id}' not found.")
        evidence = self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )
        return {
            "id": rec.id,
            "feature_id": "R17-F29",
            "status": self._public_status(rec.status),
            "audio_generated": False,
            **evidence,
            "verification_scope": "local_audit_chain",
            "audit_verification_scope": evidence.get(
                "verification_scope", "legacy_local_chain"
            ),
        }

    def healthz(self, tenant_id: str = "system") -> dict[str, Any]:
        return {
            "feature_id": "R17-F29",
            "owner": "OWN-09",
            "status": "degraded",
            "synthesis_mode": "text_metadata_preview",
            "audio_generated": False,
            "recent_events": len(self.observability.recent(1000)),
        }
