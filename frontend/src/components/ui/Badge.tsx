import { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "success" | "warning" | "info" | "danger" | "neutral";

interface Props extends HTMLAttributes<HTMLSpanElement> {
  variant?: Variant;
  children: ReactNode;
}

const map: Record<Variant, string> = {
  success: "badge-success",
  warning: "badge-warning",
  info: "badge-info",
  danger: "badge-danger",
  neutral: "badge-neutral",
};

export function Badge({ variant = "neutral", className, children, ...rest }: Props) {
  return (
    <span className={cn(map[variant], className)} {...rest}>
      {children}
    </span>
  );
}
