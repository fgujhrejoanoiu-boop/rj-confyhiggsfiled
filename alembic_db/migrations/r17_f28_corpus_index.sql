CREATE TABLE IF NOT EXISTS r17_f28_corpus_heads (
    tenant_id VARCHAR(128) NOT NULL, corpus_id VARCHAR(128) NOT NULL, version INTEGER NOT NULL,
    PRIMARY KEY (tenant_id, corpus_id)
);
CREATE TABLE IF NOT EXISTS r17_f28_corpus_revisions (
    tenant_id VARCHAR(128) NOT NULL, corpus_id VARCHAR(128) NOT NULL, version INTEGER NOT NULL,
    embedding_model VARCHAR(128) NOT NULL, dimensions INTEGER NOT NULL, digest VARCHAR(64) NOT NULL,
    PRIMARY KEY (tenant_id, corpus_id, version)
);
CREATE TABLE IF NOT EXISTS r17_f28_corpus_nodes (
    tenant_id VARCHAR(128) NOT NULL, corpus_id VARCHAR(128) NOT NULL, version INTEGER NOT NULL, node_id VARCHAR(128) NOT NULL,
    content TEXT NOT NULL, vector_json TEXT NOT NULL,
    PRIMARY KEY (tenant_id, corpus_id, version, node_id)
);
CREATE TABLE IF NOT EXISTS r17_f28_corpus_edges (
    tenant_id VARCHAR(128) NOT NULL, corpus_id VARCHAR(128) NOT NULL, version INTEGER NOT NULL, source VARCHAR(128) NOT NULL, target VARCHAR(128) NOT NULL,
    PRIMARY KEY (tenant_id, corpus_id, version, source, target)
);
