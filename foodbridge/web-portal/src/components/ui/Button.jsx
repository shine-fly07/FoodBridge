import React from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";

export function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  onClick,
  to,
  ...props
}) {
  const baseStyles =
    "fb-button inline-flex items-center justify-center font-medium font-sans transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none rounded-[8px] border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link-and-focus)]";

  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs font-semibold gap-1.5 min-h-[38px]",
    md: "px-4 py-2 text-sm font-semibold gap-2 min-h-[44px]",
    lg: "px-6 py-3 text-base font-semibold gap-2.5 min-h-[48px]",
  };

  const variantStyles = {
    primary:
      "bg-[var(--primary-button)] hover:bg-[var(--primary-button-hover)] text-[var(--text-on-primary)] border-transparent shadow-[var(--shadow-subtle)]",
    secondary:
      "bg-[var(--secondary-soft)] hover:bg-[var(--secondary-soft-hover)] text-[var(--text-on-secondary)] border-[var(--border)]",
    accent:
      "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] border-transparent font-semibold shadow-[var(--shadow-subtle)]",
    mango:
      "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] border-transparent font-semibold shadow-[var(--shadow-subtle)]",
    ghost:
      "bg-transparent hover:bg-[var(--highlight-tint)] text-[var(--link-and-focus)] border-transparent",
    danger:
      "bg-[var(--status-error-bg)] hover:opacity-90 text-[var(--status-error-text)] border-[var(--status-error-border)]",
    outline:
      "bg-[var(--surface)] hover:bg-[var(--highlight-tint)] text-[var(--text)] border-[var(--border-input)]",
  };

  const combinedClasses = `${baseStyles} ${sizeStyles[size] || sizeStyles.md} ${variantStyles[variant] || variantStyles.primary} ${className}`;

  if (to) {
    return (
      <Link to={to} className={combinedClasses} {...props}>
        {loading && <Loader2 className="w-4 h-4 animate-spin text-current" />}
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={combinedClasses}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin text-current" />}
      {children}
    </button>
  );
}
