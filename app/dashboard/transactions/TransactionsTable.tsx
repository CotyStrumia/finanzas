"use client";

import { useMemo, useState, useTransition } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";
import type { Transaction, TransactionType } from "@/types/finance";
import { deleteTransaction } from "./actions";

type TypeFilter = "all" | TransactionType;

interface TransactionsTableProps {
  transactions: Transaction[];
}

export function TransactionsTable({ transactions }: TransactionsTableProps) {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(transactions.map((t) => t.category))).sort(),
    [transactions],
  );

  const filtered = transactions.filter((t) => {
    if (typeFilter !== "all" && t.type !== typeFilter) return false;
    if (categoryFilter !== "all" && t.category !== categoryFilter) return false;
    return true;
  });

  function handleDelete(id: string) {
    setDeletingId(id);
    startTransition(async () => {
      await deleteTransaction(id);
      setDeletingId(null);
    });
  }

  return (
    <Card>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-sm font-medium text-neutral-700">Historial de movimientos</h2>

        <div className="flex gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
            className="rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-neutral-500 focus:outline-none"
          >
            <option value="all">Todos los tipos</option>
            <option value="income">Ingresos</option>
            <option value="expense">Gastos</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-neutral-500 focus:outline-none"
          >
            <option value="all">Todas las categorías</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-xs text-neutral-500">
              <th className="py-2 font-medium">Fecha</th>
              <th className="py-2 font-medium">Tipo</th>
              <th className="py-2 font-medium">Categoría</th>
              <th className="py-2 font-medium">Notas</th>
              <th className="py-2 text-right font-medium">Monto</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-neutral-400">
                  No hay movimientos que coincidan con el filtro.
                </td>
              </tr>
            ) : (
              filtered.map((t) => (
                <tr key={t.id} className="border-b border-neutral-100 last:border-0">
                  <td className="py-2 text-neutral-700">{t.date}</td>
                  <td className="py-2">
                    <Badge tone={t.type === "income" ? "positive" : "negative"}>
                      {t.type === "income" ? "Ingreso" : "Gasto"}
                    </Badge>
                  </td>
                  <td className="py-2 text-neutral-700">{t.category}</td>
                  <td className="py-2 max-w-[16rem] truncate text-neutral-500">
                    {t.notes ?? "—"}
                  </td>
                  <td
                    className={
                      "py-2 text-right font-medium " +
                      (t.type === "income" ? "text-emerald-700" : "text-red-700")
                    }
                  >
                    {t.type === "income" ? "+" : "-"}
                    {formatCurrency(Number(t.amount), t.currency)}
                  </td>
                  <td className="py-2 text-right">
                    <button
                      type="button"
                      disabled={isPending && deletingId === t.id}
                      onClick={() => handleDelete(t.id)}
                      className="text-xs font-medium text-neutral-400 hover:text-red-600 disabled:opacity-50"
                    >
                      {isPending && deletingId === t.id ? "Borrando..." : "Borrar"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
