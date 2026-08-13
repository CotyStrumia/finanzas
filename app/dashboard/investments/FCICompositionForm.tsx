"use client";

import { useRef, useState, useTransition } from "react";
import { Card } from "@/components/ui/Card";
import type { FCIAssetClass, InvestmentAsset } from "@/types/finance";
import { saveFCIComposition } from "./actions";

const ASSET_CLASS_LABELS: Record<FCIAssetClass, string> = {
  money_market: "Money Market",
  sovereign_bond: "Bono Soberano",
  corporate_bond: "Bono Corporativo",
  equity: "Renta Variable",
  cash: "Cash / Liquidez",
};

const DEFAULT_ASSET_CLASS: FCIAssetClass = "money_market";

interface FCICompositionFormProps {
  fciAssets: InvestmentAsset[];
}

export function FCICompositionForm({ fciAssets }: FCICompositionFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        await saveFCIComposition(formData);
        formRef.current?.reset();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "No se pudo guardar la composición",
        );
      }
    });
  }

  return (
    <Card>
      <h2 className="text-sm font-medium text-neutral-700">Composición de FCI</h2>
      <p className="mt-0.5 text-xs text-neutral-500">
        Definí el desglose ponderado interno de un fondo (ej. 60% Cobertura CER, 40%
        Renta Fija).
      </p>

      {fciAssets.length === 0 ? (
        <p className="mt-3 rounded-md bg-neutral-50 px-3 py-2 text-sm text-neutral-500">
          Registrá primero un activo de tipo FCI para poder cargar su composición.
        </p>
      ) : (
        <form ref={formRef} action={handleSubmit} className="mt-3 grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label
              htmlFor="investment_asset_id"
              className="block text-xs font-medium text-neutral-500"
            >
              Fondo (FCI)
            </label>
            <select
              id="investment_asset_id"
              name="investment_asset_id"
              required
              className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-neutral-500 focus:outline-none"
            >
              {fciAssets.map((asset) => (
                <option key={asset.id} value={asset.id}>
                  {asset.ticker} — {asset.name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-2">
            <label
              htmlFor="sub_asset_name"
              className="block text-xs font-medium text-neutral-500"
            >
              Nombre del componente
            </label>
            <input
              id="sub_asset_name"
              name="sub_asset_name"
              type="text"
              placeholder="Cobertura CER"
              required
              className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-neutral-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="percentage" className="block text-xs font-medium text-neutral-500">
              Porcentaje
            </label>
            <input
              id="percentage"
              name="percentage"
              type="number"
              step="0.01"
              min="0.01"
              max="100"
              required
              className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-neutral-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="asset_class" className="block text-xs font-medium text-neutral-500">
              Clase de activo
            </label>
            <select
              id="asset_class"
              name="asset_class"
              defaultValue={DEFAULT_ASSET_CLASS}
              className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-neutral-500 focus:outline-none"
            >
              {Object.entries(ASSET_CLASS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-2">
            <button
              type="submit"
              disabled={isPending}
              className="w-full rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60 sm:w-auto"
            >
              {isPending ? "Guardando..." : "Agregar componente"}
            </button>
          </div>
        </form>
      )}

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </Card>
  );
}
