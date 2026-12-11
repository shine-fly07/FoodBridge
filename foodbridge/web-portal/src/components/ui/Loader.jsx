import React from "react";
import { Loader2 } from "lucide-react";

export function Loader({ text = "Loading FoodBridge data...", size = "md", className = "" }) {
  const sizeMap = {
    sm: "w-5 h-5",
    md: "w-8 h-8",
    lg: "w-10 h-10",
  };

  return (
    <div className={`max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6 ${className}`} aria-busy="true">
      <div className="flex items-center justify-center gap-3 text-center">
        <Loader2 className={`${sizeMap[size] || sizeMap.md} animate-spin text-[var(--link-and-focus)]`} aria-hidden="true" />
        {text && <p className="text-sm font-medium text-[var(--text-secondary)]">{text}</p>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3 animate-pulse"
          >
            <div className="h-4 w-24 rounded-[8px] bg-[var(--secondary-soft)]" />
            <div className="h-6 w-3/4 rounded-[8px] bg-[var(--secondary-soft)]" />
            <div className="h-3 w-full rounded-[8px] bg-[var(--secondary-soft)]" />
            <div className="h-3 w-2/3 rounded-[8px] bg-[var(--secondary-soft)]" />
          </div>
        ))}
      </div>
    </div>
  );
}
