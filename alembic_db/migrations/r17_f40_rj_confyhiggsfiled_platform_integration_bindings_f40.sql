-- Isolated SQLite/SQLAlchemy migration for R17-F40: Final Platform Integration
CREATE TABLE IF NOT EXISTS rj_confyhiggsfiled_platform_integration_bindings_f40 (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(128) NOT NULL,
    idempotency_key VARCHAR(128) NOT NULL,
    request_fingerprint VARCHAR(64) NOT NULL,
    status VARCHAR(64) NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    payload_json TEXT NOT NULL,
    audit_checksum VARCHAR(64) NOT NULL,
    deleted_at VARCHAR(64),
    created_at VARCHAR(64) NOT NULL,
    updated_at VARCHAR(64) NOT NULL,
    UNIQUE (tenant_id, idempotency_key)
);
CREATE INDEX IF NOT EXISTS idx_rj_confyhiggsfiled_platform_integration_bindings_f40_tenant_active ON rj_confyhiggsfiled_platform_integration_bindings_f40 (tenant_id, deleted_at);
