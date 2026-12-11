import React, { useState, useEffect, useRef } from "react";
import { Utensils, Scale, Building2 } from "lucide-react";
import {
  fetchImpactSummary,
  fetchPartners,
  checkBackendHealth,
  subscribeApiStatus,
} from "../../services/api";
import { toFiniteNumber } from "../../services/adapters";
import { calculateWasteKg } from "../../constants/impact";

function useCountUpOnce(targetValue, active) {
  const [display, setDisplay] = useState(0);
  const animatedRef = useRef(false);

  useEffect(() => {
    if (targetValue == null) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (reduced || !active || animatedRef.current) {
      setDisplay(targetValue);
      if (active) animatedRef.current = true;
      return;
    }

    animatedRef.current = true;
    const duration = 650;
    const start = performance.now();
    let rafId = null;

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(targetValue * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(targetValue);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [targetValue, active]);

  return display;
}

export function LandingHeroStats({ totalDivertedMeals = 0 }) {
  const [stats, setStats] = useState(null);
  const [partnerCount, setPartnerCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const [inView, setInView] = useState(false);
  const rowRef = useRef(null);

  useEffect(() => {
    const el = rowRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeApiStatus(({ reachable, mode }) => {
      setIsDemo(reachable === true && mode === "demo");
    });

    let isMounted = true;
    async function loadStats() {
      try {
        const [summaryData, partnersData, healthData] = await Promise.all([
          fetchImpactSummary(),
          fetchPartners(),
          checkBackendHealth(),
        ]);

        if (!isMounted) return;
        setStats(summaryData || null);
        setPartnerCount(Array.isArray(partnersData) ? partnersData.length : null);
        if (healthData?.mode === "demo") {
          setIsDemo(true);
        }
        setHasError(!summaryData);
      } catch (_e) {
        if (isMounted) setHasError(true);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadStats();
    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [totalDivertedMeals]);

  const rawMeals = stats?.mealsDiverted ?? stats?.meals_diverted ?? stats?.meals;
  const meals = rawMeals != null ? toFiniteNumber(rawMeals, 0) : toFiniteNumber(totalDivertedMeals, 0);
  const wasteKg =
    stats?.wasteKg != null ? toFiniteNumber(stats.wasteKg, 0) : calculateWasteKg(meals);
  const partners = partnerCount != null ? partnerCount : 0;

  const animatedMeals = useCountUpOnce(loading || hasError ? null : meals, inView);
  const animatedWaste = useCountUpOnce(loading || hasError ? null : Math.round(wasteKg), inView);
  const animatedPartners = useCountUpOnce(loading || hasError ? null : partners, inView);

  if (loading) {
    return (
      <div ref={rowRef} className="grid grid-cols-1 sm:grid-cols-3 gap-6" aria-busy="true">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="p-6 rounded-[12px] bg-[var(--background)] border border-[var(--border)] min-h-[104px] space-y-2 animate-pulse"
          >
            <div className="h-7 w-16 bg-[var(--secondary-soft)] rounded-[8px]" />
            <div className="h-4 w-28 bg-[var(--secondary-soft)] rounded-[8px]" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div ref={rowRef} className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Platform activity
        </span>
        {isDemo && (
          <span className="text-xs text-[var(--text-secondary)]">
            Demo data
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="fb-card p-6 flex items-center justify-between gap-4 bg-[var(--background)]">
          <div>
            <div className="inline-flex items-baseline px-2.5 py-0.5 rounded-[8px] bg-[var(--accent)] text-[var(--accent-text)] font-display text-3xl font-bold">
              {hasError ? "0" : animatedMeals.toLocaleString()}
            </div>
            <div className="text-xs text-[var(--text-secondary)] font-medium mt-2">
              Meals rescued
            </div>
          </div>
          <div className="p-2.5 rounded-[8px] bg-[var(--highlight-tint)] text-[var(--link-and-focus)] shrink-0">
            <Utensils className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="fb-card p-6 flex items-center justify-between gap-4 bg-[var(--background)]">
          <div>
            <div className="font-display text-3xl font-bold text-[var(--text)]">
              {hasError ? "0" : animatedWaste.toLocaleString()}{" "}
              <span className="text-sm font-sans font-semibold text-[var(--link-and-focus)]">kg</span>
            </div>
            <div className="text-xs text-[var(--text-secondary)] font-medium mt-2">
              Waste diverted
            </div>
          </div>
          <div className="p-2.5 rounded-[8px] bg-[var(--highlight-tint)] text-[var(--link-and-focus)] shrink-0">
            <Scale className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="fb-card p-6 flex items-center justify-between gap-4 bg-[var(--background)]">
          <div>
            <div className="font-display text-3xl font-bold text-[var(--text)]">
              {hasError ? "0" : animatedPartners.toLocaleString()}
            </div>
            <div className="text-xs text-[var(--text-secondary)] font-medium mt-2">
              Active partners
            </div>
          </div>
          <div className="p-2.5 rounded-[8px] bg-[var(--highlight-tint)] text-[var(--link-and-focus)] shrink-0">
            <Building2 className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
