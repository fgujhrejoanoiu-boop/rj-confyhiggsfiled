CREATE TABLE IF NOT EXISTS r17_f27_oidc_nonces (
    tenant_id VARCHAR(128) NOT NULL,
    nonce_hash VARCHAR(64) NOT NULL,
    issuer VARCHAR(256) NOT NULL,
    client_id VARCHAR(256) NOT NULL,
    expires INTEGER NOT NULL,
    consumed BOOLEAN NOT NULL,
    PRIMARY KEY (tenant_id, nonce_hash)
);
