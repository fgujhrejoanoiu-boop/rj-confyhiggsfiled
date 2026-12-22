CREATE TABLE IF NOT EXISTS r17_f27_scim_users (
    tenant_id VARCHAR(128) NOT NULL,
    id VARCHAR(64) NOT NULL,
    external_id VARCHAR(128) NOT NULL,
    user_name VARCHAR(256) NOT NULL,
    user_name_fold VARCHAR(512) NOT NULL,
    active BOOLEAN NOT NULL,
    version INTEGER NOT NULL,
    PRIMARY KEY (tenant_id, id),
    CONSTRAINT uq_f27_scim_external UNIQUE (tenant_id, external_id),
    CONSTRAINT uq_f27_scim_user_name UNIQUE (tenant_id, user_name_fold)
);
CREATE TABLE IF NOT EXISTS r17_f27_scim_user_events (
    tenant_id VARCHAR(128) NOT NULL,
    user_id VARCHAR(64) NOT NULL,
    version INTEGER NOT NULL,
    actor_id VARCHAR(128) NOT NULL,
    active BOOLEAN NOT NULL,
    PRIMARY KEY (tenant_id, user_id, version)
);
