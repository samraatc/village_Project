import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/cn";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const options = [
    { value: "light" as const, icon: Sun },
    { value: "system" as const, icon: Monitor },
    { value: "dark" as const, icon: Moon },
  ];
  return (
    <div className="inline-flex items-center gap-0.5 p-0.5 rounded-full border border-cream-200 bg-cream-50">
      {options.map(({ value, icon: Icon }) => (
        <button
          key={value}
          onClick={() => setTheme(value)}
          aria-label={`Switch to ${value} mode`}
          className={cn(
            "h-7 w-7 rounded-full grid place-items-center text-ink-muted transition",
            theme === value && "bg-white text-clay-600 shadow-soft"
          )}
        >
          <Icon className="h-3.5 w-3.5" />
        </button>
      ))}
    </div>
  );
}
