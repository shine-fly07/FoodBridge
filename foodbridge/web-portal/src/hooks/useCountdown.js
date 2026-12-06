import { useState, useEffect } from "react";

/**
 * Computes real-time countdown and safety urgency tier from an expiry timestamp.
 * Uses pure text labels without emojis.
 */
export function useCountdown(expiresAt) {
  const calculate = () => {
    if (!expiresAt) {
      return {
        minutesLeft: 0,
        secondsLeft: 0,
        totalSeconds: 0,
        urgency: "expired",
        isExpired: true,
        label: "Expired",
      };
    }

    const diffMs = new Date(expiresAt).getTime() - Date.now();
    const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));
    const minutesLeft = Math.floor(totalSeconds / 60);
    const secondsLeft = totalSeconds % 60;

    if (totalSeconds <= 0) {
      return {
        minutesLeft: 0,
        secondsLeft: 0,
        totalSeconds: 0,
        urgency: "expired",
        isExpired: true,
        label: "Expired",
      };
    }

    const hours = Math.floor(minutesLeft / 60);
    const mins = minutesLeft % 60;
    const timeString = hours > 0 ? `${hours}h ${mins}m` : `${mins}m ${secondsLeft}s`;

    if (minutesLeft < 60) {
      return {
        minutesLeft,
        secondsLeft,
        totalSeconds,
        urgency: "red",
        isExpired: false,
        label: `Critical: ${timeString} left`,
      };
    }

    if (minutesLeft < 120) {
      return {
        minutesLeft,
        secondsLeft,
        totalSeconds,
        urgency: "yellow",
        isExpired: false,
        label: `Urgent: ${timeString} left`,
      };
    }

    return {
      minutesLeft,
      secondsLeft,
      totalSeconds,
      urgency: "green",
      isExpired: false,
      label: `Safe: ${timeString} left`,
    };
  };

  const [state, setState] = useState(calculate);

  useEffect(() => {
    setState(calculate());
    const interval = setInterval(() => {
      setState(calculate());
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  return state;
}
