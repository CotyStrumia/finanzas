import { FCIBreakdown, type FCIHolding } from "@/components/FCIBreakdown";
import { PortfolioOverview } from "@/components/PortfolioOverview";
import { requireUserId } from "@/lib/auth";
import { getFCICompositions, getInvestmentAssets, getTransactions } from "@/lib/db";
import { getCurrentPrices } from "@/lib/marketQuotes";
import { getMepQuote } from "@/lib/quotes";
import { convertToARS } from "@/lib/utils";

export default async function DashboardPage() {
  const userId = await requireUserId();

  const [transactions, investmentAssets, dolarQuote] = await Promise.all([
    getTransactions(userId),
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

  const totalIncomeARS = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + convertToARS(t.amount, t.currency, mepVenta), 0);

  const totalExpensesARS = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + convertToARS(t.amount, t.currency, mepVenta), 0);

  const assetValuations = investmentAssets.map((asset) => {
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
    return { asset, currentValueARS };
  });

  const totalInvestmentsARS = assetValuations.reduce(
    (sum, v) => sum + v.currentValueARS,
    0,
  );

  const fciHoldings: FCIHolding[] = assetValuations
    .filter((v) => v.asset.asset_type === "fci")
    .map((v) => ({
      asset: v.asset,
      currentValueARS: v.currentValueARS,
      compositions: compositions.filter((c) => c.investment_asset_id === v.asset.id),
    }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900">
          Resumen
        </h1>
        <p className="text-sm text-neutral-500">
          Patrimonio unificado en ARS y su equivalente en USD al Dólar MEP.
        </p>
      </div>

      <PortfolioOverview
        totalIncomeARS={totalIncomeARS}
        totalExpensesARS={totalExpensesARS}
        totalInvestmentsARS={totalInvestmentsARS}
        mepVenta={mepVenta}
        quoteIsFallback={Boolean(dolarQuote.isFallback)}
      />

      <FCIBreakdown holdings={fciHoldings} />
    </div>
  );
}
