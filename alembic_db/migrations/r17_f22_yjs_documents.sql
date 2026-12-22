CREATE TABLE IF NOT EXISTS r17_f22_yjs_documents (
    tenant_id VARCHAR(128) NOT NULL,
    room_id VARCHAR(128) NOT NULL,
    document_id VARCHAR(128) NOT NULL,
    version INTEGER NOT NULL,
    snapshot BYTEA NOT NULL,
    sha256 VARCHAR(64) NOT NULL,
    PRIMARY KEY (tenant_id, room_id, document_id)
);
