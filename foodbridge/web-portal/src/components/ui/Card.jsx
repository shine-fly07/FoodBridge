import React from "react";

export function Card({ children, className = "", hoverable = false, ...props }) {
  return (
    <div
      className={`fb-card bg-[var(--surface)] border border-[var(--border)] rounded-[12px] p-6 shadow-[var(--shadow-subtle)] ${
        hoverable ? "fb-card--interactive" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = "" }) {
  return (
    <div className={`flex items-start justify-between gap-4 mb-4 pb-3 border-b border-[var(--border)] ${className}`}>
      <div>
        <h3 className="font-display text-xl font-semibold text-[var(--text)] leading-snug">{title}</h3>
        {subtitle && <p className="text-xs text-[var(--text-secondary)] mt-1">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
