-- BLACKSWAN Price Action automated index + all-contract ingestion
CREATE TABLE IF NOT EXISTS price_action_index_candles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  underlying TEXT NOT NULL CHECK (underlying IN ('NIFTY50','BANKNIFTY','SENSEX','BANKEX')),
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
CREATE INDEX IF NOT EXISTS idx_pa_index_lookup
  ON price_action_index_candles (underlying, trade_date, timeframe, candle_time);

CREATE TABLE IF NOT EXISTS price_action_ingestion_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  underlying TEXT NOT NULL,
  expiry_date TEXT NOT NULL,
  trade_date TEXT NOT NULL,
  timeframe TEXT NOT NULL CHECK (timeframe IN ('1m','5m')),
  option_type TEXT NOT NULL CHECK (option_type IN ('CE','PE')),
  strike_price REAL NOT NULL,
  contract_symbol TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','PROCESSING','DONE','FAILED')),
  attempts INTEGER NOT NULL DEFAULT 0,
  rows_saved INTEGER NOT NULL DEFAULT 0,
  message TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (underlying, expiry_date, trade_date, timeframe, option_type, strike_price)
);
CREATE INDEX IF NOT EXISTS idx_pa_queue_work
  ON price_action_ingestion_queue (trade_date, status, id);
