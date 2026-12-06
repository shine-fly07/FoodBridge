import React, { useState, useEffect } from "react";
import { Utensils, Scale, Sparkles, AlertCircle } from "lucide-react";
import { fetchImpactSummary } from "../../services/api";
import { toFiniteNumber } from "../../services/adapters";
import { calculateWasteKg } from "../../constants/impact";

export function LandingHeroStats({ fallbackMeals = 0, fallbackActive = 0 }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadStats() {
      try {
        const data = await fetchImpactSummary();
        if (isMounted && data) {
          setStats(data);
          setIsError(false);
        } else if (isMounted) {
          setIsError(true);
        }
      } catch (_e) {
        if (isMounted) setIsError(true);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadStats();
    return () => {
      isMounted = false;
    };
  }, []);

  const hasData = stats !== null || fallbackMeals > 0;
  const rawMeals = stats?.mealsDiverted ?? stats?.meals_diverted ?? stats?.meals;
  const meals = rawMeals != null ? toFiniteNumber(rawMeals, 0) : fallbackMeals > 0 ? fallbackMeals : null;
  const wasteKg = meals !== null ? calculateWasteKg(meals) : null;
  const rawActive = stats?.available;
  const activeCount = rawActive != null ? toFiniteNumber(rawActive, 0) : fallbackActive > 0 ? fallbackActive : null;

  if (loading) {
    return (
      <div className="w-full pt-4" aria-busy="true" aria-label="Loading live impact metrics">
        <div className="flex items-center gap-1.5 text-xs font-bold font-['Quicksand'] text-[var(--color-leaf-green)] uppercase tracking-wider mb-3">
          <span className="w-2 h-2 rounded-full bg-[var(--color-leaf-green)] animate-pulse" />
          <span>Live Platform Activity</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="fb-card-3d p-4 rounded-2xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center justify-between min-h-[92px] animate-pulse"
            >
              <div className="space-y-2">
                <div className="h-7 w-16 bg-[var(--color-bg-subtle)] rounded" />
                <div className="h-3 w-28 bg-[var(--color-bg-subtle)] rounded" />
              </div>
              <div className="w-10 h-10 rounded-xl bg-[var(--color-bg-subtle)] shrink-0" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full pt-4">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5 text-xs font-bold font-['Quicksand'] text-[var(--color-leaf-green)] uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-[var(--color-leaf-green)] animate-pulse" />
          <span>Live Platform Activity</span>
        </div>
        {(!hasData || isError) && (
          <span className="text-[11px] text-[var(--color-text-muted)] font-medium flex items-center gap-1">
            <AlertCircle className="w-3 h-3 text-[var(--color-mustard-dark)]" />
            <span>Live data temporarily unavailable</span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="fb-card-3d p-4 rounded-2xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center justify-between min-h-[92px]">
          <div>
            <div className="font-['Fraunces'] text-2xl sm:text-3xl font-extrabold text-[var(--color-leaf-green)]">
              {meals !== null ? meals.toLocaleString() : "-"}
            </div>
            <div className="text-xs text-[var(--color-text-muted)] font-medium mt-0.5">
              Meals Diverted from Waste
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-[var(--color-leaf-green-alpha)] text-[var(--color-leaf-green)]">
            <Utensils className="w-5 h-5" />
          </div>
        </div>

        <div className="fb-card-3d p-4 rounded-2xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center justify-between min-h-[92px]">
          <div>
            <div className="font-['Fraunces'] text-2xl sm:text-3xl font-extrabold text-[var(--color-tomato-orange)]">
              {wasteKg !== null ? `${wasteKg.toLocaleString()} kg` : "-"}
            </div>
            <div className="text-xs text-[var(--color-text-muted)] font-medium mt-0.5">
              Landfill Waste Avoided
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-[var(--color-tomato-alpha)] text-[var(--color-tomato-orange)]">
            <Scale className="w-5 h-5" />
          </div>
        </div>

        <div className="fb-card-3d p-4 rounded-2xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center justify-between min-h-[92px]">
          <div>
            <div className="font-['Fraunces'] text-2xl sm:text-3xl font-extrabold text-[var(--color-mustard-dark)]">
              {activeCount !== null ? activeCount : "-"}
            </div>
            <div className="text-xs text-[var(--color-text-muted)] font-medium mt-0.5">
              Active Surplus Batches Ready
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-[var(--color-mustard-alpha)] text-[var(--color-mustard-dark)]">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>
    </div>
  );
}
