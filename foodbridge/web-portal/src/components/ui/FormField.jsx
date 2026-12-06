import React, { useId } from "react";

export function Input({ label, error, helperText, id, className = "", ...props }) {
  const generatedId = useId();
  const inputId = id || props.name || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold font-sans text-[var(--text)]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={`w-full px-3.5 py-2.5 rounded-[8px] border text-sm font-sans text-[var(--text)] bg-[var(--surface)] placeholder:text-[var(--text-secondary)] transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link-and-focus)] focus:border-[var(--link-and-focus)] disabled:opacity-50 disabled:cursor-not-allowed ${
          error ? "border-[var(--status-error-text)]" : "border-[var(--border-input)]"
        } ${className}`}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-[var(--status-error-text)] mt-1">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={helperId} className="text-xs text-[var(--text-secondary)] mt-1">
          {helperText}
        </p>
      )}
    </div>
  );
}

export function Select({ label, error, helperText, id, children, className = "", ...props }) {
  const generatedId = useId();
  const selectId = id || props.name || generatedId;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-xs font-semibold font-sans text-[var(--text)]">
          {label}
        </label>
      )}
      <select
        id={selectId}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={`w-full px-3.5 py-2.5 rounded-[8px] border text-sm font-sans text-[var(--text)] bg-[var(--surface)] transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link-and-focus)] focus:border-[var(--link-and-focus)] disabled:opacity-50 disabled:cursor-not-allowed ${
          error ? "border-[var(--status-error-text)]" : "border-[var(--border-input)]"
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-[var(--status-error-text)] mt-1">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={helperId} className="text-xs text-[var(--text-secondary)] mt-1">
          {helperText}
        </p>
      )}
    </div>
  );
}

export function Textarea({ label, error, helperText, id, rows = 3, className = "", ...props }) {
  const generatedId = useId();
  const textareaId = id || props.name || generatedId;
  const errorId = `${textareaId}-error`;
  const helperId = `${textareaId}-helper`;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={textareaId} className="block text-xs font-semibold font-sans text-[var(--text)]">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={`w-full px-3.5 py-2.5 rounded-[8px] border text-sm font-sans text-[var(--text)] bg-[var(--surface)] placeholder:text-[var(--text-secondary)] transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link-and-focus)] focus:border-[var(--link-and-focus)] disabled:opacity-50 disabled:cursor-not-allowed ${
          error ? "border-[var(--status-error-text)]" : "border-[var(--border-input)]"
        } ${className}`}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-[var(--status-error-text)] mt-1">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={helperId} className="text-xs text-[var(--text-secondary)] mt-1">
          {helperText}
        </p>
      )}
    </div>
  );
}
