import { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface Props extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  padded?: boolean;
  as?: keyof JSX.IntrinsicElements;
  children?: ReactNode;
}

export function Card({ hover, padded = true, as: As = "div", className, children, ...rest }: Props) {
  return (
    <As
      className={cn(hover ? "card-hover" : "card", padded && "p-4 sm:p-6", className)}
      {...(rest as HTMLAttributes<HTMLElement>)}
    >
      {children}
    </As>
  );
}
