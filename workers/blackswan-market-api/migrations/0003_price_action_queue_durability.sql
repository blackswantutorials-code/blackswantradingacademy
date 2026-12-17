-- BLACKSWAN: preserve Angel One contract identifiers for durable queue processing.
-- Existing candle archive rows are untouched.
ALTER TABLE price_action_ingestion_queue ADD COLUMN exchange TEXT;
ALTER TABLE price_action_ingestion_queue ADD COLUMN symbol_token TEXT;
CREATE INDEX IF NOT EXISTS idx_pa_queue_backlog
  ON price_action_ingestion_queue (status, trade_date, id);
