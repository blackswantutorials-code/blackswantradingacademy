CREATE TABLE IF NOT EXISTS option_greek_snapshots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  underlying TEXT NOT NULL,
  expiry_date TEXT NOT NULL,
  timeframe TEXT NOT NULL CHECK (timeframe IN ('1m','5m')),
  snapshot_time TEXT NOT NULL,
  trade_date TEXT NOT NULL,
  strike_price REAL NOT NULL,
  option_type TEXT NOT NULL CHECK (option_type IN ('CE','PE')),
  delta REAL,
  theta REAL,
  vega REAL,
  gamma REAL,
  implied_volatility REAL,
  premium REAL,
  open_interest REAL,
  trade_volume REAL,
  source TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (underlying, expiry_date, timeframe, snapshot_time, strike_price, option_type)
);
CREATE INDEX IF NOT EXISTS idx_option_greeks_lookup
  ON option_greek_snapshots (underlying, expiry_date, trade_date, timeframe, snapshot_time);
