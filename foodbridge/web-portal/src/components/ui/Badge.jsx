import React from "react";

export function Badge({ children, variant = "neutral", size = "sm", className = "", ...props }) {
  const sizeStyles = {
    sm: "px-2.5 py-0.5 text-xs font-medium",
    md: "px-3 py-1 text-xs font-semibold",
    lg: "px-3.5 py-1.5 text-sm font-semibold",
  };

  const variantStyles = {
    neutral: "bg-[var(--secondary-soft)] text-[var(--text-on-secondary)] border border-[var(--border)]",
    leaf: "bg-[var(--highlight-tint)] text-[var(--text)] border border-[var(--border)] font-semibold",
    primary: "bg-[var(--highlight-tint)] text-[var(--link-and-focus)] border border-[var(--border)] font-semibold",
    success: "bg-[var(--status-success-bg)] text-[var(--status-success-text)] border border-[var(--status-success-border)] font-semibold",
    accent: "bg-[var(--accent)] text-[var(--accent-text)] border border-transparent font-semibold",
    mango: "bg-[var(--accent)] text-[var(--accent-text)] border border-transparent font-semibold",
    warning: "bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] border border-[var(--status-warning-border)] font-semibold",
    danger: "bg-[var(--status-error-bg)] text-[var(--status-error-text)] border border-[var(--status-error-border)] font-semibold",
    info: "bg-[var(--status-info-bg)] text-[var(--status-info-text)] border border-[var(--status-info-border)] font-semibold",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-sans ${sizeStyles[size] || sizeStyles.sm} ${
        variantStyles[variant] || variantStyles.neutral
      } ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
