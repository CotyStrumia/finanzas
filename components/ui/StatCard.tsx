import { cn } from "@/lib/utils";
import { Card } from "./Card";

type Tone = "neutral" | "positive" | "negative";

const TONE_CLASSES: Record<Tone, string> = {
  neutral: "text-neutral-900",
  positive: "text-emerald-600",
  negative: "text-red-600",
};

interface StatCardProps {
  label: string;
  primaryValue: string;
  secondaryValue?: string;
  tone?: Tone;
}

export function StatCard({
  label,
  primaryValue,
  secondaryValue,
  tone = "neutral",
}: StatCardProps) {
  return (
    <Card>
      <p className="text-sm font-medium text-neutral-500">{label}</p>
      <p
        className={cn(
          "mt-1 text-2xl font-semibold tracking-tight",
          TONE_CLASSES[tone],
        )}
      >
        {primaryValue}
      </p>
      {secondaryValue && (
        <p className="mt-0.5 text-sm text-neutral-500">{secondaryValue}</p>
      )}
    </Card>
  );
}
