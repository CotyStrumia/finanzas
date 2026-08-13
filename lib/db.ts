import type { Row } from "@libsql/client";
import { db } from "@/lib/turso";
import type {
  CurrencyCode,
  FCIAssetClass,
  FCIComposition,
  InvestmentAsset,
  Transaction,
  TransactionType,
} from "@/types/finance";

function toTransaction(row: Row): Transaction {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    type: row.type as TransactionType,
    amount: Number(row.amount),
    currency: row.currency as CurrencyCode,
    category: String(row.category),
    date: String(row.date),
    notes: row.notes == null ? null : String(row.notes),
    created_at: String(row.created_at),
  };
}

/** Movimientos del usuario, ordenados por fecha descendente. */
export async function getTransactions(userId: string): Promise<Transaction[]> {
  const result = await db.execute({
    sql: "SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC, created_at DESC",
    args: [userId],
  });
  return result.rows.map(toTransaction);
}

function toInvestmentAsset(row: Row): InvestmentAsset {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    ticker: String(row.ticker),
    name: String(row.name),
    asset_type: row.asset_type as InvestmentAsset["asset_type"],
    quantity: Number(row.quantity),
    buy_price: Number(row.buy_price),
    buy_currency: row.buy_currency as CurrencyCode,
    buy_date: String(row.buy_date),
    created_at: String(row.created_at),
  };
}

/** Activos de inversión del usuario, más recientes primero. */
export async function getInvestmentAssets(userId: string): Promise<InvestmentAsset[]> {
  const result = await db.execute({
    sql: "SELECT * FROM investment_assets WHERE user_id = ? ORDER BY created_at DESC",
    args: [userId],
  });
  return result.rows.map(toInvestmentAsset);
}

function toFCIComposition(row: Row): FCIComposition {
  return {
    id: String(row.id),
    investment_asset_id: String(row.investment_asset_id),
    sub_asset_name: String(row.sub_asset_name),
    percentage: Number(row.percentage),
    asset_class: row.asset_class as FCIAssetClass,
    created_at: String(row.created_at),
  };
}

/** Composición interna de los FCI indicados (vacío si no se pasa ningún id). */
export async function getFCICompositions(
  investmentAssetIds: string[],
): Promise<FCIComposition[]> {
  if (investmentAssetIds.length === 0) return [];

  const placeholders = investmentAssetIds.map(() => "?").join(", ");
  const result = await db.execute({
    sql: `SELECT * FROM fci_compositions WHERE investment_asset_id IN (${placeholders}) ORDER BY created_at ASC`,
    args: investmentAssetIds,
  });
  return result.rows.map(toFCIComposition);
}
