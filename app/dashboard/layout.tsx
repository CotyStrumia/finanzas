import type { ReactNode } from "react";
import { requireUserId } from "@/lib/auth";
import { DashboardNav } from "./DashboardNav";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireUserId();

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <DashboardNav />
      <div className="mt-6">{children}</div>
    </div>
  );
}
