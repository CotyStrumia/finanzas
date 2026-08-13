import { Card } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/StatCard";
import {
  RECOMMENDED_SAVINGS_RATE,
  calculateSavingsRate,
  cn,
  convertToUSD,
  formatCurrency,
  formatPercentage,
} from "@/lib/utils";

interface PortfolioOverviewProps {
  totalIncomeARS: number;
  totalExpensesARS: number;
  totalInvestmentsARS: number;
  mepVenta: number;
  quoteIsFallback: boolean;
}

export function PortfolioOverview({
  totalIncomeARS,
  totalExpensesARS,
  totalInvestmentsARS,
  mepVenta,
  quoteIsFallback,
}: PortfolioOverviewProps) {
  const netResultARS = totalIncomeARS - totalExpensesARS;
  const savingsRate = calculateSavingsRate(totalIncomeARS, totalExpensesARS);
  const isHealthy = savingsRate >= RECOMMENDED_SAVINGS_RATE;

  const secondaryUSD = (amountARS: number) =>
    mepVenta > 0
      ? `≈ ${formatCurrency(convertToUSD(amountARS, "ARS", mepVenta), "USD")} MEP`
      : undefined;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Ingresos totales"
          primaryValue={formatCurrency(totalIncomeARS, "ARS")}
          secondaryValue={secondaryUSD(totalIncomeARS)}
          tone="positive"
        />
        <StatCard
          label="Gastos totales"
          primaryValue={formatCurrency(totalExpensesARS, "ARS")}
          secondaryValue={secondaryUSD(totalExpensesARS)}
          tone="negative"
        />
        <StatCard
          label="Inversiones totales"
          primaryValue={formatCurrency(totalInvestmentsARS, "ARS")}
          secondaryValue={secondaryUSD(totalInvestmentsARS)}
        />
        <StatCard
          label="Resultado acumulado"
          primaryValue={formatCurrency(netResultARS, "ARS")}
          secondaryValue={secondaryUSD(netResultARS)}
          tone={netResultARS >= 0 ? "positive" : "negative"}
        />
      </div>

      <Card
        className={cn(
          "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between",
          isHealthy ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50",
        )}
      >
        <div>
          <p className="text-sm font-medium text-neutral-700">Tasa de ahorro</p>
          <p
            className={cn(
              "text-xl font-semibold",
              isHealthy ? "text-emerald-700" : "text-amber-700",
            )}
          >
            {formatPercentage(savingsRate)}
          </p>
        </div>
        <p className="text-sm text-neutral-600 sm:max-w-xs sm:text-right">
          {isHealthy
            ? `Estás por encima del ${RECOMMENDED_SAVINGS_RATE}% recomendado. ¡Buen ritmo de ahorro!`
            : `Por debajo del ${RECOMMENDED_SAVINGS_RATE}% recomendado. Revisá tus gastos del período.`}
        </p>
      </Card>

      {quoteIsFallback && (
        <p className="text-xs text-neutral-400">
          No se pudo obtener la cotización del Dólar MEP en este momento; los valores en
          USD pueden no estar actualizados.
        </p>
      )}
    </div>
  );
}
