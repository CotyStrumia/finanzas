import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

/**
 * userId de Clerk del usuario autenticado. Turso/SQLite no tiene Row Level
 * Security: este id es la única barrera entre los datos de un usuario y
 * otro, así que toda lectura/escritura en lib/db.ts y en las server actions
 * debe filtrarse explícitamente por él.
 */
export async function requireUserId(): Promise<string> {
  const { userId } = await auth();
  if (!userId) redirect("/login");
  return userId;
}
