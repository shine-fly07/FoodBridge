import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ message, type = "info", duration = 4000 }) => {
      const id = Date.now() + Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, message, type }]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast]
  );

  const success = useCallback((msg, duration) => addToast({ message: msg, type: "success", duration }), [addToast]);
  const error = useCallback((msg, duration) => addToast({ message: msg, type: "error", duration }), [addToast]);
  const info = useCallback((msg, duration) => addToast({ message: msg, type: "info", duration }), [addToast]);

  return (
    <ToastContext.Provider value={{ addToast, removeToast, success, error, info }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            aria-live="polite"
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-[8px] border shadow-[var(--shadow-subtle)] ${
              toast.type === "success"
                ? "bg-[var(--status-success-bg)] border-[var(--status-success-border)] text-[var(--status-success-text)]"
                : toast.type === "error"
                ? "bg-[var(--status-error-bg)] border-[var(--status-error-border)] text-[var(--status-error-text)]"
                : "bg-[var(--surface)] border-[var(--border)] text-[var(--text)]"
            }`}
          >
            {toast.type === "success" && <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />}
            {toast.type === "error" && <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />}
            {toast.type === "info" && <Info className="w-5 h-5 text-[var(--link-and-focus)] shrink-0 mt-0.5" aria-hidden="true" />}
            <div className="flex-1 text-sm font-medium leading-snug">{toast.message}</div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="p-0.5 rounded-[8px] opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    return {
      success: (msg) => console.log("[Success Toast]", msg),
      error: (msg) => console.error("[Error Toast]", msg),
      info: (msg) => console.info("[Info Toast]", msg),
    };
  }
  return context;
}
