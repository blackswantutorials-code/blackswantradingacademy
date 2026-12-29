-- Speed up Price Action queue diagnostics by index and trade date.
-- The queue-status endpoint filters by underlying + trade_date and sorts recent
-- jobs by updated_at; the previous indexes did not cover this access pattern.
CREATE INDEX IF NOT EXISTS idx_pa_queue_underlying_date_status_updated
  ON price_action_ingestion_queue (underlying, trade_date, status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_pa_queue_underlying_date_updated
  ON price_action_ingestion_queue (underlying, trade_date, updated_at DESC);
