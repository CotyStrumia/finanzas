"use client";

import { useState, useTransition } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { cn, formatCurrency, formatPercentage } from "@/lib/utils";
import type {
  AssetType,
  CurrencyCode,
  FCIAssetClass,
  FCIComposition,
  InvestmentAsset,
} from "@/types/finance";
import { deleteFCIComposition, deleteInvestmentAsset } from "./actions";

const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  stock: "Acción",
  cedear: "CEDEAR",
  bond: "Bono",
  fci: "FCI",
  crypto: "Cripto",
  cash: "Cash",
};

const ASSET_CLASS_LABELS: Record<FCIAssetClass, string> = {
  money_market: "Money Market",
  sovereign_bond: "Bono Soberano",
  corporate_bond: "Bono Corporativo",
  equity: "Renta Variable",
  cash: "Cash / Liquidez",
};

export interface AssetRow {
  asset: InvestmentAsset;
  currentPrice: number;
  quoteCurrency: CurrencyCode;
  isFallback: boolean;
  currentValueARS: number;
  buyValueARS: number;
  returnPct: number;
  compositions: FCIComposition[];
}

interface InvestmentsTableProps {
  rows: AssetRow[];
}

export function InvestmentsTable({ rows }: InvestmentsTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [pendingId, setPendingId] = useState<string | null>(null);

  function handleDeleteAsset(id: string) {
    setPendingId(id);
    startTransition(async () => {
      await deleteInvestmentAsset(id);
      setPendingId(null);
    });
  }

  function handleDeleteComposition(id: string) {
    setPendingId(id);
    startTransition(async () => {
      await deleteFCIComposition(id);
      setPendingId(null);
    });
  }

  return (
    <Card>
      <h2 className="text-sm font-medium text-neutral-700">Cartera de inversiones</h2>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-xs text-neutral-500">
              <th className="py-2 font-medium">Activo</th>
              <th className="py-2 font-medium">Tipo</th>
              <th className="py-2 text-right font-medium">Cantidad</th>
              <th className="py-2 text-right font-medium">Precio compra</th>
              <th className="py-2 text-right font-medium">Valor actual (ARS)</th>
              <th className="py-2 text-right font-medium">Rendimiento</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-neutral-400">
                  Todavía no cargaste ningún activo.
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const isFCI = row.asset.asset_type === "fci";
                const isExpanded = expandedId === row.asset.id;

                return (
                  <FragmentRow
                    key={row.asset.id}
                    row={row}
                    isFCI={isFCI}
                    isExpanded={isExpanded}
                    onToggle={() => setExpandedId(isExpanded ? null : row.asset.id)}
                    onDeleteAsset={() => handleDeleteAsset(row.asset.id)}
                    onDeleteComposition={handleDeleteComposition}
                    isPending={isPending}
                    pendingId={pendingId}
                  />
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function FragmentRow({
  row,
  isFCI,
  isExpanded,
  onToggle,
  onDeleteAsset,
  onDeleteComposition,
  isPending,
  pendingId,
}: {
  row: AssetRow;
  isFCI: boolean;
  isExpanded: boolean;
  onToggle: () => void;
  onDeleteAsset: () => void;
  onDeleteComposition: (id: string) => void;
  isPending: boolean;
  pendingId: string | null;
}) {
  const compositionTotal = row.compositions.reduce(
    (sum, c) => sum + Number(c.percentage),
    0,
  );

  return (
    <>
      <tr className="border-b border-neutral-100">
        <td className="py-2">
          <div className="flex items-center gap-2">
            {isFCI && (
              <button
                type="button"
                onClick={onToggle}
                className="text-xs text-neutral-400 hover:text-neutral-700"
                aria-label="Ver composición"
              >
                {isExpanded ? "▾" : "▸"}
              </button>
            )}
            <div>
              <p className="font-medium text-neutral-800">{row.asset.ticker}</p>
              <p className="text-xs text-neutral-500">{row.asset.name}</p>
            </div>
          </div>
        </td>
        <td className="py-2">
          <Badge>{ASSET_TYPE_LABELS[row.asset.asset_type]}</Badge>
        </td>
        <td className="py-2 text-right text-neutral-700">
          {Number(row.asset.quantity)}
        </td>
        <td className="py-2 text-right text-neutral-700">
          {formatCurrency(Number(row.asset.buy_price), row.asset.buy_currency)}
        </td>
        <td className="py-2 text-right text-neutral-700">
          {formatCurrency(row.currentValueARS, "ARS")}
          {row.isFallback && (
            <span className="ml-1 text-xs text-neutral-400" title="Sin cotización en vivo, se usó el precio de compra">
              *
            </span>
          )}
        </td>
        <td
          className={cn(
            "py-2 text-right font-medium",
            row.returnPct >= 0 ? "text-emerald-700" : "text-red-700",
          )}
        >
          {row.returnPct >= 0 ? "+" : ""}
          {formatPercentage(row.returnPct)}
        </td>
        <td className="py-2 text-right">
          <button
            type="button"
            disabled={isPending && pendingId === row.asset.id}
            onClick={onDeleteAsset}
            className="text-xs font-medium text-neutral-400 hover:text-red-600 disabled:opacity-50"
          >
            {isPending && pendingId === row.asset.id ? "Borrando..." : "Borrar"}
          </button>
        </td>
      </tr>

      {isFCI && isExpanded && (
        <tr className="border-b border-neutral-100 bg-neutral-50">
          <td colSpan={7} className="px-4 py-3">
            {row.compositions.length === 0 ? (
              <p className="text-xs text-neutral-500">
                Este FCI todavía no tiene composición cargada.
              </p>
            ) : (
              <div className="space-y-1.5">
                {row.compositions.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between text-xs text-neutral-600"
                  >
                    <span>
                      {c.sub_asset_name}{" "}
                      <span className="text-neutral-400">
                        ({ASSET_CLASS_LABELS[c.asset_class]})
                      </span>
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="font-medium">{formatPercentage(Number(c.percentage))}</span>
                      <button
                        type="button"
                        disabled={isPending && pendingId === c.id}
                        onClick={() => onDeleteComposition(c.id)}
                        className="text-neutral-400 hover:text-red-600 disabled:opacity-50"
                      >
                        {isPending && pendingId === c.id ? "..." : "Borrar"}
                      </button>
                    </div>
                  </div>
                ))}
                <p className="pt-1 text-xs text-neutral-400">
                  Total cargado: {formatPercentage(compositionTotal)}
                </p>
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
}
