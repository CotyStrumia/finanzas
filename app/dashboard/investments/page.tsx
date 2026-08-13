import { requireUserId } from "@/lib/auth";
import { getFCICompositions, getInvestmentAssets } from "@/lib/db";
import { getCurrentPrices } from "@/lib/marketQuotes";
import { getMepQuote } from "@/lib/quotes";
import { convertToARS } from "@/lib/utils";
import { AssetForm } from "./AssetForm";
import { FCICompositionForm } from "./FCICompositionForm";
import { InvestmentsTable, type AssetRow } from "./InvestmentsTable";

export default async function InvestmentsPage() {
  const userId = await requireUserId();

  const [investmentAssets, dolarQuote] = await Promise.all([
    getInvestmentAssets(userId),
    getMepQuote(),
  ]);

  const mepVenta = dolarQuote.venta;
  const fciAssetIds = investmentAssets
    .filter((asset) => asset.asset_type === "fci")
    .map((asset) => asset.id);

  const [compositions, priceMap] = await Promise.all([
    getFCICompositions(fciAssetIds),
    getCurrentPrices(investmentAssets),
  ]);

  const rows: AssetRow[] = investmentAssets.map((asset) => {
    const quote = priceMap.get(asset.ticker) ?? {
      price: asset.buy_price,
      currency: asset.buy_currency,
      isFallback: true,
    };

    const currentValueARS = convertToARS(
      asset.quantity * quote.price,
      quote.currency,
      mepVenta,
    );
    const buyValueARS = convertToARS(
      asset.quantity * asset.buy_price,
      asset.buy_currency,
      mepVenta,
    );
    const returnPct =
      buyValueARS > 0 ? ((currentValueARS - buyValueARS) / buyValueARS) * 100 : 0;

    return {
      asset,
      currentPrice: quote.price,
      quoteCurrency: quote.currency,
      isFallback: quote.isFallback,
      currentValueARS,
      buyValueARS,
      returnPct,
      compositions: compositions.filter((c) => c.investment_asset_id === asset.id),
    };
  });

  const fciAssets = investmentAssets.filter((asset) => asset.asset_type === "fci");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900">
          Inversiones
        </h1>
        <p className="text-sm text-neutral-500">
          Registrá tus activos y la composición interna de tus FCI.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <AssetForm />
        <FCICompositionForm fciAssets={fciAssets} />
      </div>

      <InvestmentsTable rows={rows} />
    </div>
  );
}
