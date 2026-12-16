-- BLACKSWAN Price Action archive
-- Apply with: npx wrangler d1 execute blackswan-paper-trading --remote --file=workers/blackswan-market-api/migrations/0001_price_action.sql
CREATE TABLE IF NOT EXISTS price_action_candles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  underlying TEXT NOT NULL CHECK (underlying IN ('NIFTY50','BANKNIFTY','SENSEX','BANKEX','FINNIFTY','MIDCAPNIFTY')),
  trade_date TEXT NOT NULL,
  expiry_date TEXT NOT NULL,
  timeframe TEXT NOT NULL CHECK (timeframe IN ('1m','5m')),
  option_type TEXT NOT NULL CHECK (option_type IN ('CE','PE')),
  strike_price REAL NOT NULL,
  candle_time TEXT NOT NULL,
  open REAL NOT NULL,
  high REAL NOT NULL,
  low REAL NOT NULL,
  close REAL NOT NULL,
  volume INTEGER DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'ANGEL_ONE_SMARTAPI',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (underlying, expiry_date, trade_date, timeframe, option_type, strike_price, candle_time)
);
CREATE INDEX IF NOT EXISTS idx_pa_lookup ON price_action_candles (underlying, trade_date, timeframe, option_type, expiry_date, strike_price, candle_time);
CREATE INDEX IF NOT EXISTS idx_pa_expiry ON price_action_candles (underlying, expiry_date, trade_date);
CREATE TABLE IF NOT EXISTS price_action_ingestion_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  underlying TEXT NOT NULL,
  expiry_date TEXT,
  trade_date TEXT NOT NULL,
  timeframe TEXT NOT NULL,
  status TEXT NOT NULL,
  rows_saved INTEGER NOT NULL DEFAULT 0,
  message TEXT,
  started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  finished_at TEXT
);
