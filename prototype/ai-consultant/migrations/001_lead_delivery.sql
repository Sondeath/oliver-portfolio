-- Apply once to an EXISTING D1 database, in a tracked migration, before deploying new code.
-- Historical pending rows (or old-version writes after rollback) remain legacy; NEVER resend them automatically.
ALTER TABLE leads ADD COLUMN email_delivery_state TEXT NOT NULL DEFAULT 'legacy';
ALTER TABLE leads ADD COLUMN email_attempts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE leads ADD COLUMN email_next_attempt_at TEXT;
ALTER TABLE leads ADD COLUMN email_lease_until TEXT;
ALTER TABLE leads ADD COLUMN email_attempt_token TEXT;
ALTER TABLE leads ADD COLUMN email_failure_code TEXT;
ALTER TABLE leads ADD COLUMN email_provider_message_id TEXT;
CREATE INDEX IF NOT EXISTS leads_email_due ON leads(email_delivery_state,email_next_attempt_at);
CREATE INDEX IF NOT EXISTS leads_email_lease ON leads(email_delivery_state,email_lease_until);
