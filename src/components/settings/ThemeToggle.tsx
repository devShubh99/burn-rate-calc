"use client";
import { SunIcon, MoonIcon } from "lucide-react";
import { useTheme } from "@/components/shared/ThemeProvider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className="p-2 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] transition-colors"
    >
      {theme === "dark"
        ? <SunIcon size={18} className="text-[var(--text-secondary)]" />
        : <MoonIcon size={18} className="text-[var(--text-secondary)]" />
      }
    </button>
  );
}
