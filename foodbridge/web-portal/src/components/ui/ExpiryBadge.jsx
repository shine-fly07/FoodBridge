import React, { useState, useEffect } from "react";
import { Clock, AlertTriangle, CheckCircle2 } from "lucide-react";

function calculateTimeLeft(target) {
  if (!target) return { totalMs: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  const diff = new Date(target).getTime() - Date.now();
  if (diff <= 0) {
    return { totalMs: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { totalMs: diff, hours, minutes, seconds, isExpired: false };
}

export function ExpiryBadge({ expiresAt, className = "" }) {
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(expiresAt));

  useEffect(() => {
    setTimeLeft(calculateTimeLeft(expiresAt));
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(expiresAt));
    }, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  if (timeLeft.isExpired) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold font-sans bg-[var(--status-error-bg)] text-[var(--status-error-text)] border border-[var(--status-error-border)] ${className}`}
      >
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Expired</span>
      </span>
    );
  }

  const hoursRemaining = timeLeft.totalMs / 3600000;

  if (hoursRemaining >= 2) {
    return (
      <span
        title="Safe window: more than 2 hours remaining"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold font-sans bg-[var(--status-success-bg)] text-[var(--status-success-text)] border border-[var(--status-success-border)] ${className}`}
      >
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Safe: {timeLeft.hours}h {timeLeft.minutes}m left</span>
      </span>
    );
  }

  if (hoursRemaining >= 1) {
    return (
      <span
        title="Urgent window: 1 to 2 hours remaining"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold font-sans bg-[var(--accent)] text-[var(--accent-text)] ${className}`}
      >
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Urgent: {timeLeft.hours}h {timeLeft.minutes}m left</span>
      </span>
    );
  }

  return (
    <span
      title="Critical window: less than 1 hour remaining"
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold font-sans bg-[var(--status-error-bg)] text-[var(--status-error-text)] border border-[var(--status-error-border)] ${className}`}
    >
      <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Critical: {timeLeft.minutes}m {timeLeft.seconds}s left</span>
    </span>
  );
}
