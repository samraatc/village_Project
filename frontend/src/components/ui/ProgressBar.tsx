import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

interface Props {
  value: number; // 0-100
  showLabel?: boolean;
  size?: "sm" | "md";
  variant?: "primary" | "success" | "warning";
  className?: string;
}

const heightMap = { sm: "h-1.5", md: "h-2.5" };
const colorMap = {
  primary: "bg-gradient-to-r from-clay-500 to-cream-500",
  success: "bg-gradient-to-r from-sage-500 to-sage-600",
  warning: "bg-gradient-to-r from-amber-400 to-amber-600",
};

export function ProgressBar({ value, showLabel, size = "md", variant = "primary", className }: Props) {
  const v = Math.min(100, Math.max(0, value));
  return (
    <div className={cn("w-full", className)}>
      <div className={cn("w-full rounded-full bg-cream-200 overflow-hidden", heightMap[size])}>
        <motion.div
          className={cn("h-full rounded-full", colorMap[variant])}
          initial={{ width: 0 }}
          animate={{ width: `${v}%` }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      </div>
      {showLabel && (
        <div className="mt-1 flex justify-between text-xs text-ink-muted">
          <span>Progress</span>
          <span className="font-medium text-ink">{v.toFixed(0)}%</span>
        </div>
      )}
    </div>
  );
}
