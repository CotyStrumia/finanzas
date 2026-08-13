import { requireUserId } from "@/lib/auth";
import { getTransactions } from "@/lib/db";
import { TransactionForm } from "./TransactionForm";
import { TransactionsTable } from "./TransactionsTable";

export default async function TransactionsPage() {
  const userId = await requireUserId();
  const transactions = await getTransactions(userId);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900">
          Transacciones
        </h1>
        <p className="text-sm text-neutral-500">
          Cargá tus ingresos y gastos y llevá el historial de movimientos.
        </p>
      </div>

      <TransactionForm />

      <TransactionsTable transactions={transactions} />
    </div>
  );
}
