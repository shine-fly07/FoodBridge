import React, { useState } from "react";
import { Card } from "../../components/ui/Card";
import { calculateWasteKg, calculateCo2eKg, IMPACT_FOOTNOTE } from "../../constants/impact";

export function LandingImpactCalculator() {
  const [dailyMeals, setDailyMeals] = useState(250);

  const monthlyMeals = dailyMeals * 30;
  const monthlyWasteKg = calculateWasteKg(monthlyMeals);
  const monthlyCo2eKg = calculateCo2eKg(monthlyMeals);

  return (
    <Card className="p-6 sm:p-8 bg-[var(--surface)] border border-[var(--border)] space-y-6">
      <div className="text-center max-w-[54ch] mx-auto space-y-1.5">
        <h3 className="font-display text-xl font-semibold text-[var(--text)]">
          Monthly diversion estimator
        </h3>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
          Adjust daily recoverable portions to estimate 30-day meal rescue, landfill diversion, and CO2e avoided.
        </p>
      </div>

      <div className="max-w-xl mx-auto space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold">
          <label htmlFor="daily-meals-slider" className="text-[var(--text)]">
            Estimated daily surplus
          </label>
          <span className="px-2.5 py-0.5 rounded-[8px] bg-[var(--accent)] text-[var(--accent-text)] text-xs font-bold font-mono">
            {dailyMeals} meals/day
          </span>
        </div>

        <input
          id="daily-meals-slider"
          type="range"
          min="20"
          max="1000"
          step="10"
          value={dailyMeals}
          onChange={(e) => setDailyMeals(Number(e.target.value))}
          className="w-full accent-[var(--link-and-focus)] cursor-pointer h-2 bg-[var(--secondary-soft)] rounded-[8px]"
          aria-valuemin={20}
          aria-valuemax={1000}
          aria-valuenow={dailyMeals}
          aria-label="Daily surplus meals slider"
        />

        <div className="flex justify-between text-xs text-[var(--text-secondary)] font-medium">
          <span>20 meals/day</span>
          <span>500 meals/day</span>
          <span>1,000 meals/day</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <div className="p-4 rounded-[8px] bg-[var(--background)] text-center border border-[var(--border)]">
          <div className="font-display text-2xl font-bold text-[var(--text)]">
            {monthlyMeals.toLocaleString()}
          </div>
          <div className="text-xs font-medium text-[var(--text-secondary)] mt-1">
            Monthly meals diverted
          </div>
        </div>

        <div className="p-4 rounded-[8px] bg-[var(--background)] text-center border border-[var(--border)]">
          <div className="font-display text-2xl font-bold text-[var(--text)]">
            {monthlyWasteKg.toLocaleString()} <span className="text-sm font-sans font-semibold text-[var(--link-and-focus)]">kg</span>
          </div>
          <div className="text-xs font-medium text-[var(--text-secondary)] mt-1">
            Food waste avoided
          </div>
        </div>

        <div className="p-4 rounded-[8px] bg-[var(--background)] text-center border border-[var(--border)]">
          <div className="font-display text-2xl font-bold text-[var(--text)]">
            {monthlyCo2eKg.toLocaleString()} <span className="text-sm font-sans font-semibold text-[var(--link-and-focus)]">kg</span>
          </div>
          <div className="text-xs font-medium text-[var(--text-secondary)] mt-1">
            CO2e emissions avoided
          </div>
        </div>
      </div>

      <p className="text-xs text-center text-[var(--text-secondary)] leading-relaxed mx-auto max-w-[64ch]">
        {IMPACT_FOOTNOTE}
      </p>
    </Card>
  );
}
