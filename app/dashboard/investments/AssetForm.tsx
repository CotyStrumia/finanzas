"use client";

import { useRef, useState, useTransition } from "react";
import { Card } from "@/components/ui/Card";
import type { AssetType, CurrencyCode } from "@/types/finance";
import { createInvestmentAsset } from "./actions";

const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  stock: "Acción",
  cedear: "CEDEAR",
  bond: "Bono",
  fci: "FCI",
  crypto: "Cripto",
  cash: "Cash",
};

const DEFAULT_ASSET_TYPE: AssetType = "cedear";
const DEFAULT_CURRENCY: CurrencyCode = "ARS";

export function AssetForm() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        await createInvestmentAsset(formData);
        formRef.current?.reset();
      } catch (err) {
        setError(err instanceof Error ? err.message : "No se pudo guardar el activo");
      }
    });
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <Card>
      <h2 className="text-sm font-medium text-neutral-700">Registrar activo</h2>

      <form ref={formRef} action={handleSubmit} className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="ticker" className="block text-xs font-medium text-neutral-500">
            Ticker
          </label>
          <input
            id="ticker"
            name="ticker"
            type="text"
            placeholder="AAPL, BTC, ..."
            required
            className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm uppercase focus:border-neutral-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="asset_type" className="block text-xs font-medium text-neutral-500">
            Tipo
          </label>
          <select
            id="asset_type"
            name="asset_type"
            defaultValue={DEFAULT_ASSET_TYPE}
            className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-neutral-500 focus:outline-none"
          >
            {Object.entries(ASSET_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="col-span-2">
          <label htmlFor="name" className="block text-xs font-medium text-neutral-500">
            Nombre
          </label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="Apple Inc."
            required
            className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-neutral-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="quantity" className="block text-xs font-medium text-neutral-500">
            Cantidad
          </label>
          <input
            id="quantity"
            name="quantity"
            type="number"
            step="0.000001"
            min="0.000001"
            required
            className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-neutral-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="buy_price" className="block text-xs font-medium text-neutral-500">
            Precio de compra
          </label>
          <input
            id="buy_price"
            name="buy_price"
            type="number"
            step="0.0001"
            min="0"
            required
            className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-neutral-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="buy_currency" className="block text-xs font-medium text-neutral-500">
            Moneda
          </label>
          <select
            id="buy_currency"
            name="buy_currency"
            defaultValue={DEFAULT_CURRENCY}
            className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-neutral-500 focus:outline-none"
          >
            <option value="ARS">ARS</option>
            <option value="USD">USD</option>
          </select>
        </div>

        <div>
          <label htmlFor="buy_date" className="block text-xs font-medium text-neutral-500">
            Fecha de compra
          </label>
          <input
            id="buy_date"
            name="buy_date"
            type="date"
            defaultValue={today}
            required
            className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-neutral-500 focus:outline-none"
          />
        </div>

        <div className="col-span-2">
          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60 sm:w-auto"
          >
            {isPending ? "Guardando..." : "Agregar activo"}
          </button>
        </div>
      </form>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </Card>
  );
}
