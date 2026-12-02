"use client";

import Icon from "@/components/ui/Icon";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";

export default function ThemeToggle({ variant = "icon", className }) {
  const { preference, resolved, setPreference, toggle } = useTheme();

  if (variant === "select") {
    return (
      <div className={cn("inline-flex border border-outline-variant bg-surface-container-low p-0.5", className)}>
        {[
          { value: "system", label: "System" },
          { value: "light", label: "Light" },
          { value: "dark", label: "Dark" },
        ].map((opt) => (
          <button
            key={opt.value}
            type="button"
            aria-pressed={preference === opt.value}
            onClick={() => setPreference(opt.value)}
            className={cn(
              "px-2.5 py-1 font-code-sm text-code-sm uppercase transition-colors",
              preference === opt.value
                ? "bg-on-surface text-surface-container-lowest font-bold"
                : "text-on-surface-variant hover:text-on-surface"
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={resolved === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      title={resolved === "dark" ? "Light mode" : "Dark mode"}
      className={cn(
        "p-1.5 border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:text-on-surface hover:border-on-surface transition-colors inline-flex items-center justify-center",
        className
      )}
    >
      <Icon name={resolved === "dark" ? "light_mode" : "dark_mode"} className="text-body-md" />
    </button>
  );
}
