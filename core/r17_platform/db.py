"""Shared Layer 1 SQLAlchemy persistence models & live repositories for R17 Batch 1 (F01..F05).

Zero volatile in-memory runtime adapters: every create, read, list, optimistic-locked update,
cascading soft-delete, audit checkpoint append, and immutable usage-ledger write executes
real SQLAlchemy statements against SQLite/PostgreSQL.
"""

from __future__ import annotations

import json
import pathlib
import secrets
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    UniqueConstraint,
    create_engine,
    func,
    select,
    update,
)
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, declarative_base, sessionmaker

from core.r17_platform.resilience import (
    canonical_json,
    compute_chained_checksum,
    sha256_hex,
)

R17Base = declarative_base()


def _utc_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _make_state_model(class_name: str, table_name: str):
    feature = table_name.rsplit("_", 1)[-1]
    return type(
        class_name,
        (R17Base,),
        {
            "__tablename__": table_name,
            "__table_args__": (
                UniqueConstraint(
                    "tenant_id",
                    "idempotency_key",
                    name=f"uq_r17_{feature}_tenant_idempotency",
                ),
            ),
            "id": Column(String(64), primary_key=True),
            "tenant_id": Column(String(128), nullable=False, index=True),
            "idempotency_key": Column(String(128), nullable=False),
            "request_fingerprint": Column(String(64), nullable=False),
            "status": Column(String(32), nullable=False, index=True),
            "version": Column(Integer, nullable=False, default=1),
            "payload_json": Column(Text, nullable=False),
            "audit_checksum": Column(String(64), nullable=False),
            "deleted_at": Column(String(64), nullable=True),
            "created_at": Column(String(64), nullable=False),
            "updated_at": Column(String(64), nullable=False),
        },
    )


R17F01StateModel = _make_state_model(
    "R17F01StateModel", "rj_confyhiggsfiled_core_f01_state_f01"
)
R17F02StateModel = _make_state_model(
    "R17F02StateModel", "rj_confyhiggsfiled_core_f02_state_f02"
)
R17F03StateModel = _make_state_model(
    "R17F03StateModel", "rj_confyhiggsfiled_core_f03_state_f03"
)
R17F04StateModel = _make_state_model(
    "R17F04StateModel", "rj_confyhiggsfiled_core_f04_state_f04"
)
R17F05StateModel = _make_state_model(
    "R17F05StateModel", "rj_confyhiggsfiled_core_f05_state_f05"
)

R17F06StateModel = _make_state_model(
    "R17F06StateModel", "rj_confyhiggsfiled_core_f06_state_f06"
)
R17F07StateModel = _make_state_model(
    "R17F07StateModel", "rj_confyhiggsfiled_core_f07_state_f07"
)
R17F08StateModel = _make_state_model(
    "R17F08StateModel", "rj_confyhiggsfiled_core_f08_state_f08"
)
R17F09StateModel = _make_state_model(
    "R17F09StateModel", "rj_confyhiggsfiled_reliability_incidents_f09"
)
R17F10StateModel = _make_state_model(
    "R17F10StateModel", "rj_confyhiggsfiled_ai_routing_traces_f10"
)
R17F11StateModel = _make_state_model(
    "R17F11StateModel", "rj_confyhiggsfiled_telemetry_slo_windows_f11"
)
R17F12StateModel = _make_state_model(
    "R17F12StateModel", "rj_confyhiggsfiled_mcp_tool_invocations_f12"
)
R17F13StateModel = _make_state_model(
    "R17F13StateModel", "rj_confyhiggsfiled_cloudevents_outbox_f13"
)
R17F14StateModel = _make_state_model(
    "R17F14StateModel", "rj_confyhiggsfiled_search_sync_checkpoints_f14"
)
R17F15StateModel = _make_state_model(
    "R17F15StateModel", "rj_confyhiggsfiled_ci_quality_snapshots_f15"
)
R17F16StateModel = _make_state_model(
    "R17F16StateModel", "rj_confyhiggsfiled_api_key_grants_f16"
)
R17F17StateModel = _make_state_model(
    "R17F17StateModel", "rj_confyhiggsfiled_storage_partition_catalog_f17"
)
R17F18StateModel = _make_state_model(
    "R17F18StateModel", "rj_confyhiggsfiled_security_audit_ledger_f18"
)
R17F19StateModel = _make_state_model(
    "R17F19StateModel", "rj_confyhiggsfiled_onboarding_progress_f19"
)
R17F20StateModel = _make_state_model(
    "R17F20StateModel", "rj_confyhiggsfiled_billing_entitlements_f20"
)
R17F21StateModel = _make_state_model(
    "R17F21StateModel", "rj_confyhiggsfiled_perf_benchmark_runs_f21"
)
R17F22StateModel = _make_state_model(
    "R17F22StateModel", "rj_confyhiggsfiled_collab_crdt_snapshots_f22"
)
R17F23StateModel = _make_state_model(
    "R17F23StateModel", "rj_confyhiggsfiled_report_schedules_f23"
)
R17F24StateModel = _make_state_model(
    "R17F24StateModel", "rj_confyhiggsfiled_document_export_jobs_f24"
)
R17F25StateModel = _make_state_model(
    "R17F25StateModel", "rj_confyhiggsfiled_experiment_assignments_f25"
)
R17F26StateModel = _make_state_model(
    "R17F26StateModel", "rj_confyhiggsfiled_comms_delivery_log_f26"
)
R17F27StateModel = _make_state_model(
    "R17F27StateModel", "rj_confyhiggsfiled_enterprise_scim_sync_f27"
)
R17F28StateModel = _make_state_model(
    "R17F28StateModel", "rj_confyhiggsfiled_graph_sync_entities_f28"
)
R17F29StateModel = _make_state_model(
    "R17F29StateModel", "rj_confyhiggsfiled_audio_media_sessions_f29"
)
R17F30StateModel = _make_state_model(
    "R17F30StateModel", "rj_confyhiggsfiled_ocr_extraction_jobs_f30"
)
R17F31StateModel = _make_state_model(
    "R17F31StateModel", "rj_confyhiggsfiled_deployment_release_meta_f31"
)
R17F32StateModel = _make_state_model(
    "R17F32StateModel", "rj_confyhiggsfiled_installed_extensions_f32"
)
R17F33StateModel = _make_state_model(
    "R17F33StateModel", "rj_confyhiggsfiled_i18n_override_bundles_f33"
)
R17F34StateModel = _make_state_model(
    "R17F34StateModel", "rj_confyhiggsfiled_mobile_sync_cursors_f34"
)
R17F35StateModel = _make_state_model(
    "R17F35StateModel", "rj_confyhiggsfiled_autonomous_agent_runs_f35"
)
R17F36StateModel = _make_state_model(
    "R17F36StateModel", "rj_confyhiggsfiled_regional_shard_directory_f36"
)
R17F37StateModel = _make_state_model(
    "R17F37StateModel", "rj_confyhiggsfiled_ecosystem_federation_links_f37"
)
R17F38StateModel = _make_state_model(
    "R17F38StateModel", "rj_confyhiggsfiled_web_workspace_sessions_f38"
)
R17F39StateModel = _make_state_model(
    "R17F39StateModel", "rj_confyhiggsfiled_desktop_sync_state_f39"
)
R17F40StateModel = _make_state_model(
    "R17F40StateModel", "rj_confyhiggsfiled_platform_integration_bindings_f40"
)
R17F41StateModel = _make_state_model(
    "R17F41StateModel", "rj_confyhiggsfiled_auto_graph_engines_f41"
)
R17F42StateModel = _make_state_model(
    "R17F42StateModel", "rj_confyhiggsfiled_nvme_model_mesh_f42"
)
R17F43StateModel = _make_state_model(
    "R17F43StateModel", "rj_confyhiggsfiled_multishot_char_locks_f43"
)
R17F44StateModel = _make_state_model(
    "R17F44StateModel", "rj_confyhiggsfiled_workflow_api_endpoints_f44"
)
R17F45StateModel = _make_state_model(
    "R17F45StateModel", "rj_confyhiggsfiled_deterministic_dag_locks_f45"
)
R17F46StateModel = _make_state_model(
    "R17F46StateModel", "rj_confyhiggsfiled_custom_node_gates_f46"
)
R17F47StateModel = _make_state_model(
    "R17F47StateModel", "rj_confyhiggsfiled_brand_lora_jobs_f47"
)
R17F48StateModel = _make_state_model(
    "R17F48StateModel", "rj_confyhiggsfiled_gaussian_pbr_jobs_f48"
)
R17F49StateModel = _make_state_model(
    "R17F49StateModel", "rj_confyhiggsfiled_webgpu_canvas_sessions_f49"
)
R17F50StateModel = _make_state_model(
    "R17F50StateModel", "rj_confyhiggsfiled_c2pa_treering_manifests_f50"
)
R17F51StateModel = _make_state_model(
    "R17F51StateModel", "rj_confyhiggsfiled_tensor_context_parallel_f51"
)
R17F52StateModel = _make_state_model(
    "R17F52StateModel", "rj_confyhiggsfiled_nl_dag_builds_f52"
)
R17F53StateModel = _make_state_model(
    "R17F53StateModel", "rj_confyhiggsfiled_asset_slot_bridges_f53"
)
R17F54StateModel = _make_state_model(
    "R17F54StateModel", "rj_confyhiggsfiled_zero_charge_retries_f54"
)
R17F55StateModel = _make_state_model(
    "R17F55StateModel", "rj_confyhiggsfiled_multiview_product_shoots_f55"
)
R17F56StateModel = _make_state_model(
    "R17F56StateModel", "rj_confyhiggsfiled_video_inpaint_paintouts_f56"
)
R17F57StateModel = _make_state_model(
    "R17F57StateModel", "rj_confyhiggsfiled_driving_audio_avatars_f57"
)
R17F58StateModel = _make_state_model(
    "R17F58StateModel", "rj_confyhiggsfiled_spot_gpu_batches_f58"
)
R17F59StateModel = _make_state_model(
    "R17F59StateModel", "rj_confyhiggsfiled_crdt_graph_sessions_f59"
)
R17F60StateModel = _make_state_model(
    "R17F60StateModel", "rj_confyhiggsfiled_semantic_asset_index_f60"
)
R17F61StateModel = _make_state_model(
    "R17F61StateModel", "rj_confyhiggsfiled_parametric_forms_f61"
)
R17F62StateModel = _make_state_model(
    "R17F62StateModel", "rj_confyhiggsfiled_openexr_acescg_outputs_f62"
)
R17F63StateModel = _make_state_model(
    "R17F63StateModel", "rj_confyhiggsfiled_copyright_policy_checks_f63"
)
R17F64StateModel = _make_state_model(
    "R17F64StateModel", "rj_confyhiggsfiled_storyboard_animatics_f64"
)
R17F65StateModel = _make_state_model(
    "R17F65StateModel", "rj_confyhiggsfiled_gpu_metering_events_f65"
)
R17F66StateModel = _make_state_model(
    "R17F66StateModel", "rj_confyhiggsfiled_e2ee_prerelease_vault_f66"
)
R17F67StateModel = _make_state_model(
    "R17F67StateModel", "rj_confyhiggsfiled_ab_eval_matrices_f67"
)
R17F68StateModel = _make_state_model(
    "R17F68StateModel", "rj_confyhiggsfiled_regional_model_routes_f68"
)
R17F69StateModel = _make_state_model(
    "R17F69StateModel", "rj_confyhiggsfiled_mcp_studio_tools_f69"
)
R17F70StateModel = _make_state_model(
    "R17F70StateModel", "rj_confyhiggsfiled_controlnet_precache_f70"
)
R17F71StateModel = _make_state_model(
    "R17F71StateModel", "rj_confyhiggsfiled_lora_registry_f71"
)
R17F72StateModel = _make_state_model(
    "R17F72StateModel", "rj_confyhiggsfiled_hybrid_burst_f72"
)
R17F73StateModel = _make_state_model(
    "R17F73StateModel", "rj_confyhiggsfiled_upscale_print_f73"
)
R17F74StateModel = _make_state_model(
    "R17F74StateModel", "rj_confyhiggsfiled_camera_motion_dag_f74"
)
R17F75StateModel = _make_state_model(
    "R17F75StateModel", "rj_confyhiggsfiled_sovereign_appliance_f75"
)
R17F76StateModel = _make_state_model(
    "R17F76StateModel", "rj_confyhiggsfiled_nsfw_brand_gate_f76"
)
R17F77StateModel = _make_state_model(
    "R17F77StateModel", "rj_confyhiggsfiled_creator_marketplace_f77"
)
R17F78StateModel = _make_state_model(
    "R17F78StateModel", "rj_confyhiggsfiled_p5_atelier_fabric_f78"
)
R17F79StateModel = _make_state_model(
    "R17F79StateModel", "rj_confyhiggsfiled_open_weight_matrix_f79"
)
R17F80StateModel = _make_state_model(
    "R17F80StateModel", "rj_confyhiggsfiled_autonomous_nl_exec_f80"
)

FEATURE_MODELS: dict[str, Any] = {
    "R17-F01": R17F01StateModel,
    "R17-F02": R17F02StateModel,
    "R17-F03": R17F03StateModel,
    "R17-F04": R17F04StateModel,
    "R17-F05": R17F05StateModel,
    "R17-F06": R17F06StateModel,
    "R17-F07": R17F07StateModel,
    "R17-F08": R17F08StateModel,
    "R17-F09": R17F09StateModel,
    "R17-F10": R17F10StateModel,
    "R17-F11": R17F11StateModel,
    "R17-F12": R17F12StateModel,
    "R17-F13": R17F13StateModel,
    "R17-F14": R17F14StateModel,
    "R17-F15": R17F15StateModel,
    "R17-F16": R17F16StateModel,
    "R17-F17": R17F17StateModel,
    "R17-F18": R17F18StateModel,
    "R17-F19": R17F19StateModel,
    "R17-F20": R17F20StateModel,
    "R17-F21": R17F21StateModel,
    "R17-F22": R17F22StateModel,
    "R17-F23": R17F23StateModel,
    "R17-F24": R17F24StateModel,
    "R17-F25": R17F25StateModel,
    "R17-F26": R17F26StateModel,
    "R17-F27": R17F27StateModel,
    "R17-F28": R17F28StateModel,
    "R17-F29": R17F29StateModel,
    "R17-F30": R17F30StateModel,
    "R17-F31": R17F31StateModel,
    "R17-F32": R17F32StateModel,
    "R17-F33": R17F33StateModel,
    "R17-F34": R17F34StateModel,
    "R17-F35": R17F35StateModel,
    "R17-F36": R17F36StateModel,
    "R17-F37": R17F37StateModel,
    "R17-F38": R17F38StateModel,
    "R17-F39": R17F39StateModel,
    "R17-F40": R17F40StateModel,
    "R17-F41": R17F41StateModel,
    "R17-F42": R17F42StateModel,
    "R17-F43": R17F43StateModel,
    "R17-F44": R17F44StateModel,
    "R17-F45": R17F45StateModel,
    "R17-F46": R17F46StateModel,
    "R17-F47": R17F47StateModel,
    "R17-F48": R17F48StateModel,
    "R17-F49": R17F49StateModel,
    "R17-F50": R17F50StateModel,
    "R17-F51": R17F51StateModel,
    "R17-F52": R17F52StateModel,
    "R17-F53": R17F53StateModel,
    "R17-F54": R17F54StateModel,
    "R17-F55": R17F55StateModel,
    "R17-F56": R17F56StateModel,
    "R17-F57": R17F57StateModel,
    "R17-F58": R17F58StateModel,
    "R17-F59": R17F59StateModel,
    "R17-F60": R17F60StateModel,
    "R17-F61": R17F61StateModel,
    "R17-F62": R17F62StateModel,
    "R17-F63": R17F63StateModel,
    "R17-F64": R17F64StateModel,
    "R17-F65": R17F65StateModel,
    "R17-F66": R17F66StateModel,
    "R17-F67": R17F67StateModel,
    "R17-F68": R17F68StateModel,
    "R17-F69": R17F69StateModel,
    "R17-F70": R17F70StateModel,
    "R17-F71": R17F71StateModel,
    "R17-F72": R17F72StateModel,
    "R17-F73": R17F73StateModel,
    "R17-F74": R17F74StateModel,
    "R17-F75": R17F75StateModel,
    "R17-F76": R17F76StateModel,
    "R17-F77": R17F77StateModel,
    "R17-F78": R17F78StateModel,
    "R17-F79": R17F79StateModel,
    "R17-F80": R17F80StateModel,
}


class R17AuditCheckpointModel(R17Base):
    __tablename__ = "r17_audit_checkpoints"

    id = Column(String(64), primary_key=True)
    feature_code = Column(String(16), nullable=False, index=True)
    tenant_id = Column(String(128), nullable=False, index=True)
    resource_id = Column(String(64), nullable=False, index=True)
    seq = Column(Integer, nullable=False)
    prev_checksum = Column(String(64), nullable=False)
    audit_checksum = Column(String(64), nullable=False)
    event_type = Column(String(128), nullable=False)
    detail_json = Column(Text, nullable=False)
    created_at = Column(String(64), nullable=False)


class R17UsageLedgerModel(R17Base):
    __tablename__ = "r17_usage_ledger"

    id = Column(String(64), primary_key=True)
    feature_code = Column(String(16), nullable=False, index=True)
    tenant_id = Column(String(128), nullable=False, index=True)
    resource_id = Column(String(64), nullable=False)
    actor_id = Column(String(128), nullable=False)
    units = Column(Integer, nullable=False)
    unit_kind = Column(String(64), nullable=False)
    created_at = Column(String(64), nullable=False)


class ConflictError(Exception):
    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code
        self.message = message


class NotFoundError(Exception):
    def __init__(self, message: str = "Resource not found.") -> None:
        super().__init__(message)
        self.message = message


@dataclass(frozen=True)
class StoredRecord:
    id: str
    tenant_id: str
    idempotency_key: str
    request_fingerprint: str
    status: str
    version: int
    payload: dict[str, Any]
    audit_checksum: str
    deleted_at: str | None
    created_at: str
    updated_at: str


class R17Batch1Database:
    def __init__(self, db_url: str) -> None:
        self.db_url = db_url
        connect_args = (
            {"check_same_thread": False} if db_url.startswith("sqlite") else {}
        )
        self.engine = create_engine(db_url, future=True, connect_args=connect_args)
        R17Base.metadata.create_all(self.engine)
        self.session_factory = sessionmaker(
            bind=self.engine, expire_on_commit=False, future=True
        )

    @classmethod
    def from_sqlite_path(cls, db_path: str | pathlib.Path) -> "R17Batch1Database":
        resolved = pathlib.Path(db_path).resolve()
        resolved.parent.mkdir(parents=True, exist_ok=True)
        return cls(f"sqlite:///{resolved}")


def _audit_detail(
    *,
    action: str,
    actor_id: str,
    status: str,
    payload: dict[str, Any],
    deleted_at: str | None = None,
) -> dict[str, Any]:
    # Retain a digest, not an additional copy of potentially sensitive payload data.
    return {
        "checksum_version": 2,
        "action": action,
        "actor_id": actor_id,
        "status": status,
        "payload_digest": sha256_hex(canonical_json(payload)),
        "deleted_at": deleted_at,
    }


def _audit_checksum_v2(
    prev: str,
    *,
    feature: str,
    tenant: str,
    resource: str,
    idempotency_key: str,
    request_fingerprint: str,
    seq: int,
    event_type: str,
    created_at: str,
    recorded_at: str,
    detail: dict[str, Any],
) -> str:
    return compute_chained_checksum(
        prev,
        {
            "format": "r17-audit-v2",
            "feature": feature,
            "tenant": tenant,
            "resource": resource,
            "idempotency_key": idempotency_key,
            "request_fingerprint": request_fingerprint,
            "seq": seq,
            "event_type": event_type,
            "created_at": created_at,
            "recorded_at": recorded_at,
            "detail": detail,
        },
    )


class R17FeatureRepository:
    """Live SQLAlchemy repository for an R17 feature entity with idempotency, locking, audit chain & immutable ledger."""

    def __init__(
        self, db: R17Batch1Database, feature_code: str, id_prefix: str
    ) -> None:
        if feature_code not in FEATURE_MODELS:
            raise ValueError(f"Unsupported feature_code: {feature_code}")
        self.db = db
        self.feature_code = feature_code
        self.model = FEATURE_MODELS[feature_code]
        self.id_prefix = id_prefix

    def _to_stored(self, row: Any) -> StoredRecord:
        return StoredRecord(
            id=row.id,
            tenant_id=row.tenant_id,
            idempotency_key=row.idempotency_key,
            request_fingerprint=row.request_fingerprint,
            status=row.status,
            version=row.version,
            payload=json.loads(row.payload_json),
            audit_checksum=row.audit_checksum,
            deleted_at=row.deleted_at,
            created_at=row.created_at,
            updated_at=row.updated_at,
        )

    def _find_replay(
        self,
        session: Session,
        tenant_id: str,
        idempotency_key: str,
        request_fingerprint: str,
    ) -> StoredRecord | None:
        existing = session.execute(
            select(self.model).where(
                self.model.tenant_id == tenant_id,
                self.model.idempotency_key == idempotency_key,
            )
        ).scalar_one_or_none()
        if existing is None:
            return None
        if existing.deleted_at is not None:
            raise ConflictError(
                "OWN12_DELETED_RESOURCE_CONFLICT",
                "Idempotency key belongs to a deleted resource and cannot be resurrected.",
            )
        if existing.request_fingerprint != request_fingerprint:
            raise ConflictError(
                "OWN12_IDEMPOTENCY_CONFLICT",
                "Idempotency-Key was already used with a different request payload.",
            )
        return self._to_stored(existing)

    def _write_if_current(
        self, session: Session, row: Any, values: dict[str, Any]
    ) -> None:
        changed = session.execute(
            update(self.model)
            .where(
                self.model.id == row.id,
                self.model.tenant_id == row.tenant_id,
                self.model.version == row.version,
                self.model.deleted_at.is_(None),
            )
            .values(**values)
            .execution_options(synchronize_session=False)
        )
        if changed.rowcount != 1:
            raise ConflictError(
                "OWN12_VERSION_CONFLICT",
                "Resource changed before the write was applied.",
            )

    def create_idempotent(
        self,
        *,
        tenant_id: str,
        actor_id: str,
        idempotency_key: str,
        request_fingerprint: str,
        status: str,
        payload: dict[str, Any],
        event_type: str,
        usage_units: int = 1,
        usage_unit_kind: str = "operation",
    ) -> tuple[StoredRecord, bool]:
        """Create a tenant-scoped record idempotently; returns (record, is_replay)."""
        with self.db.session_factory() as session:
            existing = self._find_replay(
                session, tenant_id, idempotency_key, request_fingerprint
            )
            if existing is not None:
                return existing, True

            now = _utc_iso()
            rec_id = f"{self.id_prefix}_{secrets.token_hex(10)}"
            genesis = "0" * 64
            detail = _audit_detail(
                action="create", actor_id=actor_id, status=status, payload=payload
            )
            checksum = _audit_checksum_v2(
                genesis,
                feature=self.feature_code,
                tenant=tenant_id,
                resource=rec_id,
                idempotency_key=idempotency_key,
                request_fingerprint=request_fingerprint,
                seq=1,
                event_type=event_type,
                created_at=now,
                recorded_at=now,
                detail=detail,
            )

            row = self.model(
                id=rec_id,
                tenant_id=tenant_id,
                idempotency_key=idempotency_key,
                request_fingerprint=request_fingerprint,
                status=status,
                version=1,
                payload_json=json.dumps(payload, sort_keys=True, separators=(",", ":")),
                audit_checksum=checksum,
                deleted_at=None,
                created_at=now,
                updated_at=now,
            )
            session.add(row)
            try:
                session.flush()
            except IntegrityError:
                session.rollback()
                existing = self._find_replay(
                    session, tenant_id, idempotency_key, request_fingerprint
                )
                if existing is None:
                    raise
                return existing, True
            session.add(
                R17AuditCheckpointModel(
                    id=f"chk_{secrets.token_hex(10)}",
                    feature_code=self.feature_code,
                    tenant_id=tenant_id,
                    resource_id=rec_id,
                    seq=1,
                    prev_checksum=genesis,
                    audit_checksum=checksum,
                    event_type=event_type,
                    detail_json=json.dumps(detail),
                    created_at=now,
                )
            )
            session.add(
                R17UsageLedgerModel(
                    id=f"usg_{secrets.token_hex(10)}",
                    feature_code=self.feature_code,
                    tenant_id=tenant_id,
                    resource_id=rec_id,
                    actor_id=actor_id,
                    units=max(1, int(usage_units)),
                    unit_kind=usage_unit_kind,
                    created_at=now,
                )
            )
            result = self._to_stored(row)
            session.commit()
            return result, False

    def get_by_id(self, *, tenant_id: str, resource_id: str) -> StoredRecord | None:
        with self.db.session_factory() as session:
            row = session.execute(
                select(self.model).where(
                    self.model.id == resource_id,
                    self.model.tenant_id == tenant_id,
                    self.model.deleted_at.is_(None),
                )
            ).scalar_one_or_none()
            return self._to_stored(row) if row is not None else None

    def list_for_tenant(
        self, *, tenant_id: str, limit: int = 50, offset: int = 0
    ) -> list[StoredRecord]:
        with self.db.session_factory() as session:
            rows = (
                session.execute(
                    select(self.model)
                    .where(
                        self.model.tenant_id == tenant_id,
                        self.model.deleted_at.is_(None),
                    )
                    .order_by(self.model.created_at.desc(), self.model.id.desc())
                    .limit(max(1, min(limit, 200)))
                    .offset(max(0, offset))
                )
                .scalars()
                .all()
            )
            return [self._to_stored(r) for r in rows]

    def update_optimistic(
        self,
        *,
        tenant_id: str,
        actor_id: str,
        resource_id: str,
        expected_version: int,
        new_status: str,
        payload_updates: dict[str, Any],
        event_type: str,
    ) -> StoredRecord:
        with self.db.session_factory() as session:
            row = session.execute(
                select(self.model).where(
                    self.model.id == resource_id,
                    self.model.tenant_id == tenant_id,
                    self.model.deleted_at.is_(None),
                )
            ).scalar_one_or_none()
            if row is None:
                raise NotFoundError(
                    f"{self.feature_code} resource '{resource_id}' not found."
                )
            if row.version != expected_version:
                raise ConflictError(
                    "OWN12_VERSION_CONFLICT",
                    f"Optimistic lock conflict: expected version {expected_version}, actual version {row.version}.",
                )

            merged_payload = json.loads(row.payload_json)
            merged_payload.update(payload_updates)
            prev_checksum = row.audit_checksum
            new_version = row.version + 1
            now = _utc_iso()
            detail = _audit_detail(
                action="update",
                actor_id=actor_id,
                status=new_status,
                payload=merged_payload,
            )
            new_checksum = _audit_checksum_v2(
                prev_checksum,
                feature=self.feature_code,
                tenant=tenant_id,
                resource=row.id,
                idempotency_key=row.idempotency_key,
                request_fingerprint=row.request_fingerprint,
                seq=new_version,
                event_type=event_type,
                created_at=row.created_at,
                recorded_at=now,
                detail=detail,
            )
            self._write_if_current(
                session,
                row,
                {
                    "status": new_status,
                    "version": new_version,
                    "payload_json": json.dumps(
                        merged_payload, sort_keys=True, separators=(",", ":")
                    ),
                    "audit_checksum": new_checksum,
                    "updated_at": now,
                },
            )

            last_seq = (
                session.execute(
                    select(func.max(R17AuditCheckpointModel.seq)).where(
                        R17AuditCheckpointModel.feature_code == self.feature_code,
                        R17AuditCheckpointModel.tenant_id == tenant_id,
                        R17AuditCheckpointModel.resource_id == resource_id,
                    )
                ).scalar()
                or 0
            )
            session.add(
                R17AuditCheckpointModel(
                    id=f"chk_{secrets.token_hex(10)}",
                    feature_code=self.feature_code,
                    tenant_id=tenant_id,
                    resource_id=resource_id,
                    seq=last_seq + 1,
                    prev_checksum=prev_checksum,
                    audit_checksum=new_checksum,
                    event_type=event_type,
                    detail_json=json.dumps(detail),
                    created_at=now,
                )
            )
            session.refresh(row)
            result = self._to_stored(row)
            session.commit()
            return result

    def soft_delete(
        self,
        *,
        tenant_id: str,
        actor_id: str,
        resource_id: str,
        event_type: str,
    ) -> StoredRecord:
        """Soft-delete resource cleanly; NEVER refunds or decrements r17_usage_ledger."""
        with self.db.session_factory() as session:
            row = session.execute(
                select(self.model).where(
                    self.model.id == resource_id,
                    self.model.tenant_id == tenant_id,
                    self.model.deleted_at.is_(None),
                )
            ).scalar_one_or_none()
            if row is None:
                raise NotFoundError(
                    f"{self.feature_code} resource '{resource_id}' not found."
                )

            now = _utc_iso()
            prev_checksum = row.audit_checksum
            detail = _audit_detail(
                action="soft_delete",
                actor_id=actor_id,
                status="deleted",
                payload=json.loads(row.payload_json),
                deleted_at=now,
            )
            new_checksum = _audit_checksum_v2(
                prev_checksum,
                feature=self.feature_code,
                tenant=tenant_id,
                resource=row.id,
                idempotency_key=row.idempotency_key,
                request_fingerprint=row.request_fingerprint,
                seq=row.version + 1,
                event_type=event_type,
                created_at=row.created_at,
                recorded_at=now,
                detail=detail,
            )
            self._write_if_current(
                session,
                row,
                {
                    "status": "deleted",
                    "deleted_at": now,
                    "updated_at": now,
                    "audit_checksum": new_checksum,
                    "version": row.version + 1,
                },
            )

            last_seq = (
                session.execute(
                    select(func.max(R17AuditCheckpointModel.seq)).where(
                        R17AuditCheckpointModel.feature_code == self.feature_code,
                        R17AuditCheckpointModel.tenant_id == tenant_id,
                        R17AuditCheckpointModel.resource_id == resource_id,
                    )
                ).scalar()
                or 0
            )
            session.add(
                R17AuditCheckpointModel(
                    id=f"chk_{secrets.token_hex(10)}",
                    feature_code=self.feature_code,
                    tenant_id=tenant_id,
                    resource_id=resource_id,
                    seq=last_seq + 1,
                    prev_checksum=prev_checksum,
                    audit_checksum=new_checksum,
                    event_type=event_type,
                    detail_json=json.dumps(detail),
                    created_at=now,
                )
            )
            session.refresh(row)
            result = self._to_stored(row)
            session.commit()
            return result

    def list_checkpoints(
        self, *, tenant_id: str, resource_id: str
    ) -> list[dict[str, Any]]:
        with self.db.session_factory() as session:
            rows = (
                session.execute(
                    select(R17AuditCheckpointModel)
                    .where(
                        R17AuditCheckpointModel.feature_code == self.feature_code,
                        R17AuditCheckpointModel.tenant_id == tenant_id,
                        R17AuditCheckpointModel.resource_id == resource_id,
                    )
                    .order_by(R17AuditCheckpointModel.seq.asc())
                )
                .scalars()
                .all()
            )
            return [
                {
                    "id": r.id,
                    "seq": r.seq,
                    "prev_checksum": r.prev_checksum,
                    "audit_checksum": r.audit_checksum,
                    "event_type": r.event_type,
                    "detail": json.loads(r.detail_json),
                    "created_at": r.created_at,
                }
                for r in rows
            ]

    def verify_audit_chain(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        # Fetch the row and all checkpoints in one statement. PostgreSQL READ
        # COMMITTED gives each statement a consistent snapshot, unlike two reads.
        cp_model = R17AuditCheckpointModel
        with self.db.session_factory() as session:
            rows = session.execute(
                select(self.model, cp_model)
                .outerjoin(
                    cp_model,
                    (cp_model.feature_code == self.feature_code)
                    & (cp_model.tenant_id == self.model.tenant_id)
                    & (cp_model.resource_id == self.model.id),
                )
                .where(self.model.id == resource_id, self.model.tenant_id == tenant_id)
                .order_by(cp_model.seq.asc())
            ).all()
            if not rows or rows[0][1] is None:
                return {
                    "valid": False,
                    "checkpoints": 0,
                    "reason": "No record or checkpoints.",
                }
            row = rows[0][0]
            checkpoints = [item[1] for item in rows]
            count = len(checkpoints)

            def invalid(reason: str) -> dict[str, Any]:
                return {"valid": False, "checkpoints": count, "reason": reason}

            if row.version != count:
                return invalid("Checkpoint count does not match record version.")
            prev = "0" * 64
            v2 = 0
            details = []
            try:
                payload = json.loads(row.payload_json)
                if not isinstance(payload, dict):
                    return invalid("Invalid stored payload.")
                for seq, cp in enumerate(checkpoints, 1):
                    if cp.seq != seq or cp.prev_checksum != prev:
                        return invalid(f"Broken sequence or link at seq={seq}")
                    if len(cp.audit_checksum) != 64 or any(
                        c not in "0123456789abcdef" for c in cp.audit_checksum
                    ):
                        return invalid(f"Invalid checksum at seq={seq}")
                    detail = json.loads(cp.detail_json)
                    if not isinstance(detail, dict):
                        return invalid(f"Invalid checkpoint detail at seq={seq}")
                    details.append(detail)
                    action = detail.get("action")
                    expected_action = (
                        "create"
                        if seq == 1
                        else (
                            "soft_delete"
                            if seq == count and row.deleted_at is not None
                            else "update"
                        )
                    )
                    if action != expected_action:
                        return invalid(f"Unexpected action at seq={seq}")
                    if detail.get("checksum_version") == 2:
                        v2 += 1
                        expected = _audit_checksum_v2(
                            prev,
                            feature=self.feature_code,
                            tenant=tenant_id,
                            resource=resource_id,
                            idempotency_key=row.idempotency_key,
                            request_fingerprint=row.request_fingerprint,
                            seq=seq,
                            event_type=cp.event_type,
                            created_at=row.created_at,
                            recorded_at=cp.created_at,
                            detail=detail,
                        )
                        if cp.audit_checksum != expected:
                            return invalid(f"Checkpoint digest mismatch at seq={seq}")
                    elif "checksum_version" in detail or v2:
                        return invalid(
                            f"Unsupported or downgraded checksum at seq={seq}"
                        )
                    prev = cp.audit_checksum
                last = checkpoints[-1]
                detail = details[-1]
                if (
                    last.audit_checksum != row.audit_checksum
                    or last.created_at != row.updated_at
                ):
                    return invalid("Audit head does not match current record.")
                if row.deleted_at is not None and (
                    row.status != "deleted" or row.deleted_at != row.updated_at
                ):
                    return invalid("Deletion metadata does not match record.")
                if detail.get("checksum_version") == 2:
                    if (
                        detail.get("status") != row.status
                        or detail.get("deleted_at") != row.deleted_at
                        or detail.get("payload_digest")
                        != sha256_hex(canonical_json(payload))
                    ):
                        return invalid(
                            "Current state does not match checkpoint digest."
                        )
                else:
                    # Legacy writes stored only action/status, not a historical
                    # payload digest. Verify the latest available payload, and
                    # also the final delete checksum when the row was deleted.
                    state_cp = last
                    state_detail = detail
                    if row.deleted_at is not None:
                        if (
                            count < 2
                            or compute_chained_checksum(
                                last.prev_checksum,
                                {
                                    "id": row.id,
                                    "action": "soft_delete",
                                    "deleted_at": row.deleted_at,
                                },
                            )
                            != last.audit_checksum
                        ):
                            return invalid("Legacy delete checksum mismatch.")
                        state_cp, state_detail = checkpoints[-2], details[-2]
                    status = state_detail.get("status")
                    material = {"id": row.id, "status": status, "payload": payload}
                    if state_cp.seq != 1:
                        material["version"] = state_cp.seq
                    if (
                        row.deleted_at is None and status != row.status
                    ) or compute_chained_checksum(
                        state_cp.prev_checksum, material
                    ) != state_cp.audit_checksum:
                        return invalid("Legacy current state checksum mismatch.")
            except (ValueError, TypeError, AttributeError):
                return invalid("Malformed audit or record data.")
            return {
                "valid": True,
                "checkpoints": count,
                "head_checksum": prev,
                "v2_checkpoints": v2,
                "legacy_checkpoints": count - v2,
                "historical_payloads_verified": False,
                "verification_scope": "v2_checkpoint_digests_and_current_state"
                if v2 == count
                else "legacy_links_and_current_state_with_v2_suffix",
            }

    def get_tenant_usage_total(self, *, tenant_id: str) -> int:
        with self.db.session_factory() as session:
            total = session.execute(
                select(func.coalesce(func.sum(R17UsageLedgerModel.units), 0)).where(
                    R17UsageLedgerModel.tenant_id == tenant_id,
                    R17UsageLedgerModel.feature_code == self.feature_code,
                )
            ).scalar()
            return int(total or 0)
