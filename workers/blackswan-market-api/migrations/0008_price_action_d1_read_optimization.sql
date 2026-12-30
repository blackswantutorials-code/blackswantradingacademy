-- Avoid full-table scans in the scheduled Price Action index-coverage query.
-- The query filters by trade_date first, then groups by underlying/timeframe.
CREATE INDEX IF NOT EXISTS idx_pa_index_trade_date_underlying_tf
  ON price_action_index_candles (trade_date, underlying, timeframe);

-- The ingestion worker selects the oldest pending job by status/trade_date/id.
CREATE INDEX IF NOT EXISTS idx_pa_queue_pending_work
  ON price_action_ingestion_queue (status, trade_date, id);
