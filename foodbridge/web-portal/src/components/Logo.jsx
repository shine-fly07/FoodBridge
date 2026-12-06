import React from "react";

/**
 * FoodBridge Institutional Emblem
 * Clean geometric arch bridge and harvest node colored purely via theme CSS variables.
 */
export function Logo({ className = "w-9 h-9", showText = true, badgeText = null }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <svg
        className={`${className} shrink-0`}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="FoodBridge emblem"
      >
        <rect x="2" y="2" width="60" height="60" rx="12" fill="var(--primary-button)" />
        <path
          d="M12 44 Q32 18 52 44"
          stroke="var(--text-on-primary)"
          strokeWidth="4.5"
          strokeLinecap="round"
          fill="none"
        />
        <line x1="20" y1="36" x2="20" y2="44" stroke="var(--text-on-primary)" strokeOpacity="0.85" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="32" y1="29" x2="32" y2="44" stroke="var(--text-on-primary)" strokeOpacity="0.85" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="44" y1="36" x2="44" y2="44" stroke="var(--text-on-primary)" strokeOpacity="0.85" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="32" cy="19" r="5" fill="var(--accent)" />
      </svg>

      {showText && (
        <div>
          <div className="flex items-center gap-2">
            <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[var(--text)] leading-none">
              Food<span className="text-[var(--link-and-focus)]">Bridge</span>
            </span>
            {badgeText && (
              <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-[8px] bg-[var(--secondary-soft)] text-[var(--text-on-secondary)] border border-[var(--border)]">
                {badgeText}
              </span>
            )}
          </div>
          <p className="hidden sm:block text-xs text-[var(--text-secondary)] font-normal leading-tight mt-0.5">
            Surplus food rescue logistics
          </p>
        </div>
      )}
    </div>
  );
}
