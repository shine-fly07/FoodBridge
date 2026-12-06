import React, { useState, useEffect } from "react";
import { Utensils, Scale, Building2, AlertCircle } from "lucide-react";
import {
  fetchImpactSummary,
  fetchPartners,
  checkBackendHealth,
  subscribeDemoMode,
} from "../../services/api";
import { toFiniteNumber } from "../../services/adapters";
import { calculateWasteKg } from "../../constants/impact";

export function LandingHeroStats() {
  const [stats, setStats] = useState(null);
  const [partnerCount, setPartnerCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeDemoMode((active) => {
      if (active) setIsDemo(true);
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
  }, []);

  if (loading) {
    return (
      <div className="w-full pt-4" aria-busy="true" aria-label="Loading impact statistics">
        <div className="h-4 w-40 rounded-[8px] bg-[var(--secondary-soft)] mb-3 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="p-4 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] min-h-[96px] space-y-2 animate-pulse"
            >
              <div className="h-6 w-16 bg-[var(--secondary-soft)] rounded-[8px]" />
              <div className="h-3 w-28 bg-[var(--secondary-soft)] rounded-[8px]" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (hasError || !stats) {
    return (
      <div className="w-full pt-4">
        <div className="p-4 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <AlertCircle className="w-4 h-4 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
          <span>Live platform statistics are temporarily unavailable. Visit the Impact ledger once connected.</span>
        </div>
      </div>
    );
  }

  const rawMeals = stats?.mealsDiverted ?? stats?.meals_diverted ?? stats?.meals;
  const meals = rawMeals != null ? toFiniteNumber(rawMeals, 0) : null;
  const wasteKg =
    stats?.wasteKg != null
      ? toFiniteNumber(stats.wasteKg, 0)
      : meals !== null
      ? calculateWasteKg(meals)
      : null;

  return (
    <div className="w-full pt-4">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
          Platform activity
        </span>
        {isDemo && (
          <span className="px-2 py-0.5 rounded-[8px] text-xs font-semibold bg-[var(--secondary-soft)] text-[var(--text-on-secondary)] border border-[var(--border)]">
            Demo data
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {meals !== null && (
          <div className="fb-card p-4 flex items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-baseline px-2.5 py-0.5 rounded-[8px] bg-[var(--accent)] text-[var(--accent-text)] font-display text-2xl font-bold">
                {meals.toLocaleString()}
              </div>
              <div className="text-xs text-[var(--text-secondary)] font-medium mt-1.5">
                Meals rescued
              </div>
            </div>
            <div className="p-2.5 rounded-[8px] bg-[var(--highlight-tint)] text-[var(--link-and-focus)] shrink-0">
              <Utensils className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>
        )}

        {wasteKg !== null && (
          <div className="fb-card p-4 flex items-center justify-between gap-3">
            <div>
              <div className="font-display text-2xl font-bold text-[var(--text)]">
                {wasteKg.toLocaleString()} <span className="text-sm font-sans font-semibold text-[var(--link-and-focus)]">kg</span>
              </div>
              <div className="text-xs text-[var(--text-secondary)] font-medium mt-1">
                Waste diverted
              </div>
            </div>
            <div className="p-2.5 rounded-[8px] bg-[var(--highlight-tint)] text-[var(--link-and-focus)] shrink-0">
              <Scale className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>
        )}

        {partnerCount !== null && (
          <div className="fb-card p-4 flex items-center justify-between gap-3">
            <div>
              <div className="font-display text-2xl font-bold text-[var(--text)]">
                {partnerCount.toLocaleString()}
              </div>
              <div className="text-xs text-[var(--text-secondary)] font-medium mt-1">
                Active partners
              </div>
            </div>
            <div className="p-2.5 rounded-[8px] bg-[var(--highlight-tint)] text-[var(--link-and-focus)] shrink-0">
              <Building2 className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
