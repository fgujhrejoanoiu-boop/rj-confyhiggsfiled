CREATE TABLE IF NOT EXISTS r17_f26_prepared_mime (
    tenant_id VARCHAR(128) NOT NULL,
    draft_id VARCHAR(64) NOT NULL,
    draft_version INTEGER NOT NULL,
    key_id VARCHAR(64) NOT NULL,
    nonce BYTEA NOT NULL,
    ciphertext BYTEA NOT NULL,
    mime_sha256 VARCHAR(64) NOT NULL,
    PRIMARY KEY (tenant_id, draft_id, draft_version)
);
