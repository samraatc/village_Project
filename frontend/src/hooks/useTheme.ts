import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import { setTheme } from "@/store/slices/uiSlice";

export function useTheme() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((s) => s.ui.theme);

  useEffect(() => {
    const root = document.documentElement;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const isDark = theme === "dark" || (theme === "system" && mql.matches);
      root.classList.toggle("dark", isDark);
    };
    apply();
    mql.addEventListener("change", apply);
    return () => mql.removeEventListener("change", apply);
  }, [theme]);

  return { theme, setTheme: (t: "light" | "dark" | "system") => dispatch(setTheme(t)) };
}
