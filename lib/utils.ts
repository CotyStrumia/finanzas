import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CurrencyCode } from "@/types/finance";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Tasa de ahorro recomendada (%) según las reglas de negocio del proyecto. */
export const RECOMMENDED_SAVINGS_RATE = 20;

/** ((Ingresos - Gastos) / Ingresos) * 100. Devuelve 0 si no hay ingresos registrados. */
export function calculateSavingsRate(
  totalIncome: number,
  totalExpenses: number,
): number {
  if (totalIncome <= 0) return 0;
  return ((totalIncome - totalExpenses) / totalIncome) * 100;
}

/** Convierte un monto a USD usando el Dólar MEP venta. Si ya está en USD, lo devuelve sin cambios. */
export function convertToUSD(
  amount: number,
  currency: CurrencyCode,
  mepVenta: number,
): number {
  if (currency === "USD") return amount;
  if (!mepVenta) return 0;
  return amount / mepVenta;
}

/** Convierte un monto a ARS usando el Dólar MEP venta. Si ya está en ARS, lo devuelve sin cambios. */
export function convertToARS(
  amount: number,
  currency: CurrencyCode,
  mepVenta: number,
): number {
  if (currency === "ARS") return amount;
  return amount * mepVenta;
}

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}
