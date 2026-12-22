CREATE TABLE IF NOT EXISTS r17_f25_published_flags (
    tenant_id VARCHAR(128) NOT NULL,
    flag_key VARCHAR(128) NOT NULL,
    version INTEGER NOT NULL,
    PRIMARY KEY (tenant_id, flag_key)
);
CREATE TABLE IF NOT EXISTS r17_f25_flag_revisions (
    tenant_id VARCHAR(128) NOT NULL,
    flag_key VARCHAR(128) NOT NULL,
    version INTEGER NOT NULL,
    publisher VARCHAR(128) NOT NULL,
    rollout_percent INTEGER NOT NULL,
    kill_switch BOOLEAN NOT NULL,
    variants_json TEXT NOT NULL,
    bucket_version VARCHAR(64) NOT NULL,
    digest VARCHAR(64) NOT NULL,
    PRIMARY KEY (tenant_id, flag_key, version)
);
