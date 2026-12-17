-- Persist the seven confirmed daily phase selections independently of option-candle rows.
-- This preserves each phase's ATM reference and chosen CE/PE contracts after expiry.
CREATE TABLE IF NOT EXISTS price_action_phase_selections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  underlying TEXT NOT NULL,
  trade_date TEXT NOT NULL,
  expiry_date TEXT NOT NULL,
  phase_id TEXT NOT NULL,
  phase_name TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  reference_index_open REAL NOT NULL,
  atm_strike REAL NOT NULL,
  ce_strike REAL NOT NULL,
  pe_strike REAL NOT NULL,
  ce_symbol TEXT NOT NULL,
  pe_symbol TEXT NOT NULL,
  ce_exchange TEXT NOT NULL,
  pe_exchange TEXT NOT NULL,
  ce_token TEXT NOT NULL,
  pe_token TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'ANGEL_ONE_SMARTAPI',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (underlying, trade_date, expiry_date, phase_id)
);
CREATE INDEX IF NOT EXISTS idx_pa_phase_lookup
  ON price_action_phase_selections (underlying, trade_date, expiry_date, phase_id);
