-- Explicit operator-only provider inbox; no billing/entitlement mutation.
CREATE TABLE IF NOT EXISTS r17_f20_provider_receipts (
    event_id VARCHAR(128) PRIMARY KEY,
    tenant_id VARCHAR(128) NOT NULL,
    customer_ref VARCHAR(128) NOT NULL,
    invoice_ref VARCHAR(128) NOT NULL,
    event_type VARCHAR(64) NOT NULL,
    live_mode BOOLEAN NOT NULL,
    amount_paid INTEGER NOT NULL,
    currency VARCHAR(3) NOT NULL,
    payload_digest VARCHAR(64) NOT NULL
);
