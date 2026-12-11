import React from "react";
import { Link } from "react-router-dom";
import { Home, Truck } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Logo } from "../components/Logo";

export function NotFoundView() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-6">
      <div className="flex justify-center">
        <Logo className="w-16 h-16" showText={false} />
      </div>

      <div className="space-y-3">
        <span className="inline-flex px-3 py-1 rounded-[8px] text-xs font-semibold bg-[var(--status-error-bg)] text-[var(--status-error-text)] border border-[var(--status-error-border)]">
          404 • Page not found
        </span>
        <h1 className="font-display text-3xl sm:text-[38px] font-bold text-[var(--text)] leading-tight">
          That route does not exist
        </h1>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[52ch] mx-auto">
          The page you requested may have moved or the URL may be misspelled. Return to the main dashboard or open the live courier dispatch board.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link to="/">
          <Button variant="primary">
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Return home</span>
          </Button>
        </Link>
        <Link to="/courier">
          <Button variant="secondary">
            <Truck className="w-4 h-4" aria-hidden="true" />
            <span>View courier board</span>
          </Button>
        </Link>
      </div>

      <p className="text-xs text-[var(--text-secondary)]">
        Zero Hunger | Responsible Consumption
      </p>
    </div>
  );
}
