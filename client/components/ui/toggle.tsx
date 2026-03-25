"use client";

import { cn } from "@/lib/utils";

export function Toggle({
  checked,
  onChange,
  label
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className="flex items-center gap-3"
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
    >
      <span
        className={cn(
          "relative inline-flex h-7 w-12 items-center rounded-full transition",
          checked ? "bg-primary" : "bg-accent"
        )}
      >
        <span
          className={cn(
            "inline-block h-5 w-5 transform rounded-full bg-white transition",
            checked ? "translate-x-6" : "translate-x-1"
          )}
        />
      </span>
      <span className="text-sm text-foreground">{label}</span>
    </button>
  );
}
