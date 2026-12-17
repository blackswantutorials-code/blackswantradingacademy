-- Expand archived index-candle support to every index exposed by Price Action.
-- Preserve every existing candle while rebuilding the CHECK constraint.
ALTER TABLE price_action_index_candles RENAME TO price_action_index_candles_legacy;
CREATE TABLE price_action_index_candles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  underlying TEXT NOT NULL CHECK (underlying IN ('NIFTY50','BANKNIFTY','SENSEX','BANKEX','FINNIFTY','MIDCAPNIFTY')),
  trade_date TEXT NOT NULL,
  timeframe TEXT NOT NULL CHECK (timeframe IN ('1m','5m')),
  candle_time TEXT NOT NULL,
  open REAL NOT NULL,
  high REAL NOT NULL,
  low REAL NOT NULL,
  close REAL NOT NULL,
  volume INTEGER DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'ANGEL_ONE_SMARTAPI',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (underlying, trade_date, timeframe, candle_time)
);
INSERT INTO price_action_index_candles
  (id,underlying,trade_date,timeframe,candle_time,open,high,low,close,volume,source,created_at,updated_at)
SELECT id,underlying,trade_date,timeframe,candle_time,open,high,low,close,volume,source,created_at,updated_at
FROM price_action_index_candles_legacy;
DROP TABLE price_action_index_candles_legacy;
CREATE INDEX IF NOT EXISTS idx_pa_index_lookup
  ON price_action_index_candles (underlying, trade_date, timeframe, candle_time);
