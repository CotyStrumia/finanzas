export type TransactionType = "income" | "expense";
export type CurrencyCode = "ARS" | "USD";
export type AssetType = "stock" | "cedear" | "bond" | "fci" | "crypto" | "cash";
export type FCIAssetClass =
  | "money_market"
  | "sovereign_bond"
  | "corporate_bond"
  | "equity"
  | "cash";

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  amount: number;
  currency: CurrencyCode;
  category: string;
  date: string;
  notes: string | null;
  created_at: string;
}

export interface InvestmentAsset {
  id: string;
  user_id: string;
  ticker: string;
  name: string;
  asset_type: AssetType;
  quantity: number;
  buy_price: number;
  buy_currency: CurrencyCode;
  buy_date: string;
  created_at: string;
}

export interface FCIComposition {
  id: string;
  investment_asset_id: string;
  sub_asset_name: string;
  percentage: number;
  asset_class: FCIAssetClass;
  created_at: string;
}

/** Respuesta de DolarApi (https://dolarapi.com/v1/dolares/bolsa) */
export interface QuoteData {
  moneda: string;
  casa: string;
  nombre: string;
  compra: number;
  venta: number;
  fechaActualizacion: string;
  /** true si la API externa falló y se devolvió el valor de fallback */
  isFallback?: boolean;
}

/** Precio de mercado actual de un activo (Yahoo Finance / CoinGecko). */
export interface AssetQuote {
  price: number;
  currency: CurrencyCode;
  /** true si no se pudo obtener cotización en vivo y se usó el precio de compra */
  isFallback: boolean;
}
