"use client";

import { useRef, useState, useTransition } from "react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { CurrencyCode, TransactionType } from "@/types/finance";
import { createTransaction } from "./actions";

const CATEGORIES: Record<TransactionType, string[]> = {
  income: ["Salario", "Freelance", "Inversiones", "Otro"],
  expense: ["Vivienda", "Comida", "Transporte", "Salud", "Ocio", "Otro"],
};

const DEFAULT_CURRENCY: CurrencyCode = "ARS";

export function TransactionForm() {
  const [type, setType] = useState<TransactionType>("expense");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        await createTransaction(formData);
        formRef.current?.reset();
        setType("expense");
      } catch (err) {
        setError(err instanceof Error ? err.message : "No se pudo guardar el movimiento");
      }
    });
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <Card>
      <h2 className="text-sm font-medium text-neutral-700">Carga rápida</h2>

      <form ref={formRef} action={handleSubmit} className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-6">
        <div className="col-span-2 flex rounded-md border border-neutral-300 p-1 sm:col-span-2">
          {(["expense", "income"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setType(option)}
              className={cn(
                "flex-1 rounded px-2 py-1.5 text-sm font-medium transition-colors",
                type === option
                  ? "bg-neutral-900 text-white"
                  : "text-neutral-600 hover:bg-neutral-100",
              )}
            >
              {option === "expense" ? "Gasto" : "Ingreso"}
            </button>
          ))}
          <input type="hidden" name="type" value={type} />
        </div>

        <div className="col-span-1 sm:col-span-1">
          <label htmlFor="amount" className="block text-xs font-medium text-neutral-500">
            Monto
          </label>
          <input
            id="amount"
            name="amount"
            type="number"
            step="0.01"
            min="0.01"
            required
            className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-neutral-500 focus:outline-none"
          />
        </div>

        <div className="col-span-1 sm:col-span-1">
          <label htmlFor="currency" className="block text-xs font-medium text-neutral-500">
            Moneda
          </label>
          <select
            id="currency"
            name="currency"
            defaultValue={DEFAULT_CURRENCY}
            className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-neutral-500 focus:outline-none"
          >
            <option value="ARS">ARS</option>
            <option value="USD">USD</option>
          </select>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <label htmlFor="category" className="block text-xs font-medium text-neutral-500">
            Categoría
          </label>
          <input
            id="category"
            name="category"
            list="category-options"
            required
            className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-neutral-500 focus:outline-none"
          />
          <datalist id="category-options">
            {CATEGORIES[type].map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
        </div>

        <div className="col-span-1">
          <label htmlFor="date" className="block text-xs font-medium text-neutral-500">
            Fecha
          </label>
          <input
            id="date"
            name="date"
            type="date"
            defaultValue={today}
            required
            className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-neutral-500 focus:outline-none"
          />
        </div>

        <div className="col-span-2 sm:col-span-6">
          <label htmlFor="notes" className="block text-xs font-medium text-neutral-500">
            Notas (opcional)
          </label>
          <input
            id="notes"
            name="notes"
            type="text"
            className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-neutral-500 focus:outline-none"
          />
        </div>

        <div className="col-span-2 sm:col-span-6">
          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60 sm:w-auto"
          >
            {isPending ? "Guardando..." : "Agregar movimiento"}
          </button>
        </div>
      </form>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </Card>
  );
}
