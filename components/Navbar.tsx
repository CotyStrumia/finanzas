import Link from "next/link";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { getMepQuote } from "@/lib/quotes";

export async function Navbar() {
  const quote = await getMepQuote();

  return (
    <header className="border-b border-neutral-200">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-sm font-semibold tracking-tight">
          Finanzas
        </Link>

        <div className="flex items-center gap-4 text-sm">
          <span
            className="rounded-full bg-neutral-100 px-3 py-1 font-medium text-neutral-700"
            title={
              quote.isFallback
                ? "Cotización no disponible, mostrando último valor conocido"
                : `Actualizado: ${new Date(quote.fechaActualizacion).toLocaleString("es-AR")}`
            }
          >
            MEP {quote.isFallback ? "s/d" : `$${quote.venta.toFixed(2)}`}
          </span>

          <Show when="signed-in">
            <UserButton />
          </Show>
          <Show when="signed-out">
            <div className="flex items-center gap-2">
              <SignInButton mode="modal">
                <button
                  type="button"
                  className="rounded-md px-3 py-1.5 font-medium text-neutral-700 hover:bg-neutral-100"
                >
                  Iniciar sesión
                </button>
              </SignInButton>
              <Link
                href="/signup"
                className="rounded-md bg-neutral-900 px-3 py-1.5 font-medium text-white hover:bg-neutral-800"
              >
                Registrarme
              </Link>
            </div>
          </Show>
        </div>
      </nav>
    </header>
  );
}
