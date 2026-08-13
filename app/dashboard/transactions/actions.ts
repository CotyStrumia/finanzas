"use server";

import { revalidatePath } from "next/cache";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/turso";
import type { CurrencyCode, TransactionType } from "@/types/finance";

export async function createTransaction(formData: FormData) {
  const userId = await requireUserId();

  const type = formData.get("type") as TransactionType;
  const amount = Number(formData.get("amount"));
  const currency = formData.get("currency") as CurrencyCode;
  const category = (formData.get("category") as string)?.trim();
  const date = formData.get("date") as string;
  const notes = ((formData.get("notes") as string) || "").trim();

  if (!["income", "expense"].includes(type)) {
    throw new Error("Tipo de movimiento inválido");
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("El monto debe ser mayor a 0");
  }
  if (!["ARS", "USD"].includes(currency)) {
    throw new Error("Moneda inválida");
  }
  if (!category) {
    throw new Error("La categoría es obligatoria");
  }
  if (!date) {
    throw new Error("La fecha es obligatoria");
  }

  await db.execute({
    sql: `INSERT INTO transactions (id, user_id, type, amount, currency, category, date, notes)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [crypto.randomUUID(), userId, type, amount, currency, category, date, notes || null],
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/transactions");
}

export async function deleteTransaction(id: string) {
  const userId = await requireUserId();

  await db.execute({
    sql: "DELETE FROM transactions WHERE id = ? AND user_id = ?",
    args: [id, userId],
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/transactions");
}
