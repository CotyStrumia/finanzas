import type { AssetQuote, AssetType, CurrencyCode } from "@/types/finance";

/** Tickers de cripto soportados -> id de CoinGecko. */
const COINGECKO_IDS: Record<string, string> = {
  BTC: "bitcoin",
  ETH: "ethereum",
  USDT: "tether",
  USDC: "usd-coin",
  SOL: "solana",
  ADA: "cardano",
  DOGE: "dogecoin",
  XRP: "ripple",
  BNB: "binancecoin",
  DOT: "polkadot",
  MATIC: "matic-network",
  POL: "polygon-ecosystem-token",
  LTC: "litecoin",
  LINK: "chainlink",
  AVAX: "avalanche-2",
  TRX: "tron",
  SHIB: "shiba-inu",
  ATOM: "cosmos",
  UNI: "uniswap",
  XLM: "stellar",
};

interface AssetForQuote {
  ticker: string;
  asset_type: AssetType;
  buy_price: number;
  buy_currency: CurrencyCode;
}

function fallbackQuote(asset: AssetForQuote): AssetQuote {
  return { price: asset.buy_price, currency: asset.buy_currency, isFallback: true };
}

/** Cotización de CEDEARs/acciones/bonos vía Yahoo Finance (ticker.BA, cotiza en ARS). */
async function getYahooQuote(asset: AssetForQuote): Promise<AssetQuote> {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(asset.ticker)}.BA`,
      { next: { revalidate: 300 } },
    );

    if (!res.ok) throw new Error(`Yahoo Finance respondió con status ${res.status}`);

    const data = await res.json();
    const price = data?.chart?.result?.[0]?.meta?.regularMarketPrice;

    if (typeof price !== "number") throw new Error("Sin precio en la respuesta de Yahoo Finance");

    return { price, currency: "ARS", isFallback: false };
  } catch (error) {
    console.error(`[getYahooQuote] Falló la consulta para ${asset.ticker}:`, error);
    return fallbackQuote(asset);
  }
}

/** Cotización de criptomonedas vía CoinGecko (en USD). */
async function getCryptoQuote(asset: AssetForQuote): Promise<AssetQuote> {
  const coingeckoId = COINGECKO_IDS[asset.ticker.toUpperCase()];
  if (!coingeckoId) return fallbackQuote(asset);

  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${coingeckoId}&vs_currencies=usd`,
      { next: { revalidate: 300 } },
    );

    if (!res.ok) throw new Error(`CoinGecko respondió con status ${res.status}`);

    const data = await res.json();
    const price = data?.[coingeckoId]?.usd;

    if (typeof price !== "number") throw new Error("Sin precio en la respuesta de CoinGecko");

    return { price, currency: "USD", isFallback: false };
  } catch (error) {
    console.error(`[getCryptoQuote] Falló la consulta para ${asset.ticker}:`, error);
    return fallbackQuote(asset);
  }
}

/**
 * Precio de mercado actual de un activo. Los FCI y el cash no tienen cotización de
 * mercado en esta app (se valúan a precio de compra), así que devuelven fallback.
 */
export async function getCurrentPrice(asset: AssetForQuote): Promise<AssetQuote> {
  switch (asset.asset_type) {
    case "stock":
    case "cedear":
    case "bond":
      return getYahooQuote(asset);
    case "crypto":
      return getCryptoQuote(asset);
    case "fci":
    case "cash":
      return fallbackQuote(asset);
  }
}

/** Resuelve las cotizaciones actuales de una lista de activos en paralelo. */
export async function getCurrentPrices(
  assets: AssetForQuote[],
): Promise<Map<string, AssetQuote>> {
  const quotes = await Promise.all(
    assets.map(async (asset) => [asset.ticker, await getCurrentPrice(asset)] as const),
  );
  return new Map(quotes);
}
