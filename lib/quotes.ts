import type { QuoteData } from "@/types/finance";

const DOLAR_MEP_URL = "https://dolarapi.com/v1/dolares/bolsa";

const FALLBACK_QUOTE: QuoteData = {
  moneda: "USD",
  casa: "bolsa",
  nombre: "Dólar Bolsa (MEP)",
  compra: 0,
  venta: 0,
  fechaActualizacion: new Date(0).toISOString(),
  isFallback: true,
};

/** Cotización del Dólar MEP, cacheada 5 minutos. Si DolarApi falla, devuelve un fallback marcado con isFallback: true. */
export async function getMepQuote(): Promise<QuoteData> {
  try {
    const res = await fetch(DOLAR_MEP_URL, {
      next: { revalidate: 300 },
    });

    if (!res.ok) {
      throw new Error(`DolarApi respondió con status ${res.status}`);
    }

    const data = (await res.json()) as QuoteData;
    return { ...data, isFallback: false };
  } catch (error) {
    console.error("[getMepQuote] Falló la consulta a DolarApi:", error);
    return FALLBACK_QUOTE;
  }
}
