import React from "react";
import { PackageOpen } from "lucide-react";

export function EmptyState({
  icon: Icon = PackageOpen,
  title = "No active items",
  message = "Check back soon or post a new surplus batch to begin rescue coordination.",
  action,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-[12px] border border-dashed border-[var(--border-input)] bg-[var(--surface)] ${className}`}
    >
      <div className="w-12 h-12 rounded-[8px] bg-[var(--highlight-tint)] border border-[var(--border)] flex items-center justify-center text-[var(--link-and-focus)] mb-4">
        <Icon className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="font-display text-xl font-semibold text-[var(--text)] mb-1">{title}</h3>
      <p className="text-sm text-[var(--text-secondary)] max-w-[54ch] mb-4">{message}</p>
      {action && <div>{action}</div>}
    </div>
  );
}
