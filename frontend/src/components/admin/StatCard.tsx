import { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

interface Props {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  trend?: { value: number; label?: string };
  tint?: "clay" | "sage" | "amber" | "neutral";
}

const tintMap: Record<NonNullable<Props["tint"]>, string> = {
  clay: "bg-clay-50 text-clay-700",
  sage: "bg-sage-100 text-sage-700",
  amber: "bg-cream-200 text-cream-800",
  neutral: "bg-stone-100 text-stone-700",
};

export function StatCard({ label, value, icon, trend, tint = "clay" }: Props) {
  return (
    <motion.div whileHover={{ y: -2 }} className="card p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <div className="text-xs sm:text-sm text-ink-muted truncate">{label}</div>
        <div className={cn("w-9 h-9 rounded-xl grid place-items-center", tintMap[tint])}>
          {icon}
        </div>
      </div>
      <div className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-ink">{value}</div>
      {trend && (
        <div className="mt-1 text-xs text-ink-muted">
          <span className={trend.value >= 0 ? "text-sage-700" : "text-red-600"}>
            {trend.value >= 0 ? "↗" : "↘"} {Math.abs(trend.value).toFixed(1)}%
          </span>{" "}
          {trend.label}
        </div>
      )}
    </motion.div>
  );
}
