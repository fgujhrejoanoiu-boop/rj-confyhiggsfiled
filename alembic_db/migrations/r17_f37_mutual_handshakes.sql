CREATE TABLE IF NOT EXISTS r17_f37_mutual_handshakes (
    tenant_id VARCHAR(128) NOT NULL,
    link_id VARCHAR(64) NOT NULL,
    nonce_hash VARCHAR(64) NOT NULL,
    proposal_digest VARCHAR(64) NOT NULL,
    evidence TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    PRIMARY KEY (tenant_id, link_id, nonce_hash)
);
