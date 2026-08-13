"use server";

import { revalidatePath } from "next/cache";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/turso";
import type { AssetType, CurrencyCode, FCIAssetClass } from "@/types/finance";

export async function createInvestmentAsset(formData: FormData) {
  const userId = await requireUserId();

  const ticker = (formData.get("ticker") as string)?.trim().toUpperCase();
  const name = (formData.get("name") as string)?.trim();
  const assetType = formData.get("asset_type") as AssetType;
  const quantity = Number(formData.get("quantity"));
  const buyPrice = Number(formData.get("buy_price"));
  const buyCurrency = formData.get("buy_currency") as CurrencyCode;
  const buyDate = formData.get("buy_date") as string;

  const validAssetTypes: AssetType[] = ["stock", "cedear", "bond", "fci", "crypto", "cash"];

  if (!ticker) throw new Error("El ticker es obligatorio");
  if (!name) throw new Error("El nombre es obligatorio");
  if (!validAssetTypes.includes(assetType)) throw new Error("Tipo de activo inválido");
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error("La cantidad debe ser mayor a 0");
  }
  if (!Number.isFinite(buyPrice) || buyPrice < 0) {
    throw new Error("El precio de compra debe ser mayor o igual a 0");
  }
  if (!["ARS", "USD"].includes(buyCurrency)) throw new Error("Moneda inválida");
  if (!buyDate) throw new Error("La fecha de compra es obligatoria");

  await db.execute({
    sql: `INSERT INTO investment_assets
            (id, user_id, ticker, name, asset_type, quantity, buy_price, buy_currency, buy_date)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      crypto.randomUUID(),
      userId,
      ticker,
      name,
      assetType,
      quantity,
      buyPrice,
      buyCurrency,
      buyDate,
    ],
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/investments");
}

export async function deleteInvestmentAsset(id: string) {
  const userId = await requireUserId();

  // Verificamos la propiedad antes de borrar: SQLite no tiene RLS, así que
  // la barrera por usuario la ponemos acá.
  const owns = await db.execute({
    sql: "SELECT id FROM investment_assets WHERE id = ? AND user_id = ?",
    args: [id, userId],
  });
  if (owns.rows.length === 0) return;

  await db.batch(
    [
      { sql: "DELETE FROM fci_compositions WHERE investment_asset_id = ?", args: [id] },
      { sql: "DELETE FROM investment_assets WHERE id = ?", args: [id] },
    ],
    "write",
  );

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/investments");
}

export async function saveFCIComposition(formData: FormData) {
  const userId = await requireUserId();

  const investmentAssetId = formData.get("investment_asset_id") as string;
  const subAssetName = (formData.get("sub_asset_name") as string)?.trim();
  const percentage = Number(formData.get("percentage"));
  const assetClass = formData.get("asset_class") as FCIAssetClass;

  const validAssetClasses: FCIAssetClass[] = [
    "money_market",
    "sovereign_bond",
    "corporate_bond",
    "equity",
    "cash",
  ];

  if (!investmentAssetId) throw new Error("Seleccioná un FCI");
  if (!subAssetName) throw new Error("El nombre del componente es obligatorio");
  if (!Number.isFinite(percentage) || percentage <= 0 || percentage > 100) {
    throw new Error("El porcentaje debe estar entre 0 y 100");
  }
  if (!validAssetClasses.includes(assetClass)) throw new Error("Clase de activo inválida");

  // El FCI debe pertenecer al usuario autenticado.
  const fci = await db.execute({
    sql: "SELECT id FROM investment_assets WHERE id = ? AND user_id = ?",
    args: [investmentAssetId, userId],
  });
  if (fci.rows.length === 0) throw new Error("El FCI no existe o no te pertenece");

  const existing = await db.execute({
    sql: "SELECT COALESCE(SUM(percentage), 0) AS total FROM fci_compositions WHERE investment_asset_id = ?",
    args: [investmentAssetId],
  });
  const currentTotal = Number(existing.rows[0]?.total ?? 0);
  if (currentTotal + percentage > 100.01) {
    throw new Error(
      `La composición ya suma ${currentTotal}%. No podés agregar ${percentage}% más de 100%.`,
    );
  }

  await db.execute({
    sql: `INSERT INTO fci_compositions (id, investment_asset_id, sub_asset_name, percentage, asset_class)
          VALUES (?, ?, ?, ?, ?)`,
    args: [crypto.randomUUID(), investmentAssetId, subAssetName, percentage, assetClass],
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/investments");
}

export async function deleteFCIComposition(id: string) {
  const userId = await requireUserId();

  await db.execute({
    sql: `DELETE FROM fci_compositions
          WHERE id = ?
            AND investment_asset_id IN (SELECT id FROM investment_assets WHERE user_id = ?)`,
    args: [id, userId],
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/investments");
}
