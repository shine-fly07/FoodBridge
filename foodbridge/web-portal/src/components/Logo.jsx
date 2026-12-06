import React from "react";

/**
 * FoodBridge Canonical Mark
 * Exact 64x64 geometry from public/logo-mark.svg with theme-aware CSS variables.
 */
export function Logo({
  className = "w-9 h-9",
  showText = true,
  heroTextColor = null,
  heroSubtextColor = null,
}) {
  return (
    <div className="flex items-center gap-3 select-none">
      <svg
        className={`${className} shrink-0`}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="FoodBridge logo"
      >
        <rect width="64" height="64" rx="14" fill="var(--logo-tile)" />
        <path
          d="M17 30a15 15 0 0 1 30 0"
          stroke="var(--logo-bridge)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M12 30h40"
          stroke="var(--logo-bridge)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M17 35.5a15 15 0 0 0 30 0z"
          fill="var(--logo-bowl)"
        />
      </svg>

      {showText && (
        <div>
          <span
            className="font-display text-lg sm:text-xl font-bold tracking-tight leading-none block transition-colors duration-400"
            style={{ color: heroTextColor || "var(--text)" }}
          >
            Food
            <span style={{ color: heroTextColor || "var(--link-and-focus)" }}>
              Bridge
            </span>
          </span>
          <p
            className="hidden sm:block text-xs font-normal leading-tight mt-0.5 transition-colors duration-400"
            style={{ color: heroSubtextColor || "var(--text-secondary)" }}
          >
            Surplus food rescue logistics
          </p>
        </div>
      )}
    </div>
  );
}
