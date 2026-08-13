import { Card } from "@/components/ui/Card";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import type { FCIAssetClass, FCIComposition, InvestmentAsset } from "@/types/finance";

const ASSET_CLASS_LABELS: Record<FCIAssetClass, string> = {
  money_market: "Money Market",
  sovereign_bond: "Bonos Soberanos",
  corporate_bond: "Bonos Corporativos",
  equity: "Renta Variable",
  cash: "Cash / Liquidez",
};

export interface FCIHolding {
  asset: InvestmentAsset;
  /** Valuación actual de la tenencia (cantidad * precio), convertida a ARS. */
  currentValueARS: number;
  compositions: FCIComposition[];
}

interface FCIBreakdownProps {
  holdings: FCIHolding[];
}

/**
 * Desglose ponderado consolidado: multiplica el saldo actual de cada FCI por los
 * porcentajes de su composición interna y agrupa el resultado por clase de activo.
 */
export function FCIBreakdown({ holdings }: FCIBreakdownProps) {
  if (holdings.length === 0) return null;

  const totalsByClass = new Map<FCIAssetClass, number>();
  let totalWeighted = 0;

  for (const holding of holdings) {
    for (const comp of holding.compositions) {
      const weightedValue = holding.currentValueARS * (Number(comp.percentage) / 100);
      totalsByClass.set(
        comp.asset_class,
        (totalsByClass.get(comp.asset_class) ?? 0) + weightedValue,
      );
      totalWeighted += weightedValue;
    }
  }

  const rows = Array.from(totalsByClass.entries())
    .map(([assetClass, valueARS]) => ({
      assetClass,
      valueARS,
      percentage: totalWeighted > 0 ? (valueARS / totalWeighted) * 100 : 0,
    }))
    .sort((a, b) => b.valueARS - a.valueARS);

  return (
    <Card>
      <h2 className="text-sm font-medium text-neutral-700">
        Composición consolidada de FCI
      </h2>

      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-neutral-500">
          Cargá la composición interna de tus FCI en la sección de inversiones para ver
          acá el desglose ponderado.
        </p>
      ) : (
        <div className="mt-3 space-y-3">
          {rows.map((row) => (
            <div key={row.assetClass}>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-neutral-700">
                  {ASSET_CLASS_LABELS[row.assetClass]}
                </span>
                <span className="text-neutral-500">
                  {formatCurrency(row.valueARS, "ARS")} · {formatPercentage(row.percentage)}
                </span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                <div
                  className="h-full rounded-full bg-neutral-800"
                  style={{ width: `${Math.min(row.percentage, 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
