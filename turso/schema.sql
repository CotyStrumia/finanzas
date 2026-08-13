-- =========================================================================
-- Control de Finanzas Personales e Inversiones - Esquema Turso (SQLite)
-- =========================================================================
-- Ejecutar con Turso CLI, por ejemplo:
--   turso db shell <nombre-db> < turso/schema.sql
--
-- La autenticación y el perfil de usuario los gestiona Clerk (no hay tabla
-- local de usuarios). `user_id` guarda el id de usuario de Clerk (string,
-- ej. "user_2abc...").
--
-- SQLite/Turso no tiene Row Level Security: la separación de datos por
-- usuario se aplica en la capa de aplicación (lib/db.ts y las server
-- actions en app/dashboard/**/actions.ts filtran siempre por user_id).
-- =========================================================================

-- -------------------------------------------------------------------------
-- Tabla: transactions
-- Registro de ingresos y gastos
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  amount REAL NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL CHECK (currency IN ('ARS', 'USD')),
  category TEXT NOT NULL,
  date TEXT NOT NULL,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS transactions_user_id_idx ON transactions (user_id);
CREATE INDEX IF NOT EXISTS transactions_date_idx ON transactions (date);

-- -------------------------------------------------------------------------
-- Tabla: investment_assets
-- Portafolio de inversiones
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS investment_assets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  ticker TEXT NOT NULL,
  name TEXT NOT NULL,
  asset_type TEXT NOT NULL
    CHECK (asset_type IN ('stock', 'cedear', 'bond', 'fci', 'crypto', 'cash')),
  quantity REAL NOT NULL CHECK (quantity > 0),
  buy_price REAL NOT NULL CHECK (buy_price >= 0),
  buy_currency TEXT NOT NULL CHECK (buy_currency IN ('ARS', 'USD')),
  buy_date TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS investment_assets_user_id_idx ON investment_assets (user_id);

-- -------------------------------------------------------------------------
-- Tabla: fci_compositions
-- Desglose ponderado manual de cada FCI (composición interna)
-- No tiene user_id propio: la propiedad se resuelve vía investment_asset_id
-- (ver validaciones en app/dashboard/investments/actions.ts)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS fci_compositions (
  id TEXT PRIMARY KEY,
  investment_asset_id TEXT NOT NULL REFERENCES investment_assets (id) ON DELETE CASCADE,
  sub_asset_name TEXT NOT NULL,
  percentage REAL NOT NULL CHECK (percentage > 0 AND percentage <= 100),
  asset_class TEXT NOT NULL
    CHECK (asset_class IN ('money_market', 'sovereign_bond', 'corporate_bond', 'equity', 'cash')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS fci_compositions_investment_asset_id_idx
  ON fci_compositions (investment_asset_id);
