import React, { useId } from "react";

function FieldLabelRow({ id, label, maxLength, currentLength, showCounter }) {
  if (!label && !showCounter) return null;
  const shouldCount = showCounter && typeof maxLength === "number";
  const count = typeof currentLength === "number" ? currentLength : 0;

  return (
    <div className="flex items-center justify-between gap-2">
      {label ? (
        <label htmlFor={id} className="block text-xs font-semibold font-sans text-[var(--text)]">
          {label}
        </label>
      ) : (
        <span />
      )}
      {shouldCount && (
        <span className="text-[11px] font-mono tabular-nums text-[var(--text-secondary)]">
          {count}/{maxLength}
        </span>
      )}
    </div>
  );
}

export function Input({
  label,
  error,
  helperText,
  id,
  maxLength,
  showCounter = false,
  className = "",
  value,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || props.name || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;
  const currentLength = typeof value === "string" ? value.length : 0;

  return (
    <div className="w-full space-y-1.5">
      <FieldLabelRow
        id={inputId}
        label={label}
        maxLength={maxLength}
        currentLength={currentLength}
        showCounter={showCounter}
      />
      <input
        id={inputId}
        value={value}
        maxLength={maxLength}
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

export function Textarea({
  label,
  error,
  helperText,
  id,
  rows = 3,
  maxLength,
  showCounter = false,
  className = "",
  value,
  ...props
}) {
  const generatedId = useId();
  const textareaId = id || props.name || generatedId;
  const errorId = `${textareaId}-error`;
  const helperId = `${textareaId}-helper`;
  const currentLength = typeof value === "string" ? value.length : 0;

  return (
    <div className="w-full space-y-1.5">
      <FieldLabelRow
        id={textareaId}
        label={label}
        maxLength={maxLength}
        currentLength={currentLength}
        showCounter={showCounter}
      />
      <textarea
        id={textareaId}
        rows={rows}
        value={value}
        maxLength={maxLength}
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
