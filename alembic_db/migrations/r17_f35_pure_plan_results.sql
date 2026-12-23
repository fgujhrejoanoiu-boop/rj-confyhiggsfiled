-- Internal, bounded pure numeric plan receipts. No execution authority.
CREATE TABLE IF NOT EXISTS r17_f35_pure_plan_results (
    tenant_id VARCHAR(128) NOT NULL,
    run_id VARCHAR(64) NOT NULL,
    version INTEGER NOT NULL,
    recipe_digest VARCHAR(64) NOT NULL,
    receipt TEXT NOT NULL,
    signature VARCHAR(64) NOT NULL,
    PRIMARY KEY (tenant_id, run_id, version)
);
