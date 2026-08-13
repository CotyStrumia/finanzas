import { NextResponse } from "next/server";
import { getMepQuote } from "@/lib/quotes";

export const revalidate = 300;

export async function GET() {
  const quote = await getMepQuote();

  return NextResponse.json(quote);
}
