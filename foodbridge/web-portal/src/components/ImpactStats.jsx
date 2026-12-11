import React, { useState } from "react";
import { Utensils, Scale, Leaf, Globe, Building } from "lucide-react";
import { Card } from "./ui/Card";
import { calculateWasteKg, calculateCo2eKg } from "../constants/impact";
import { toFiniteNumber } from "../services/adapters";

export function ImpactStats({ impactData, myOrgImpactData }) {
  const [filterMode, setFilterMode] = useState("platform");

  const activeStats = filterMode === "org" && myOrgImpactData ? myOrgImpactData : impactData;
  const totalMeals = toFiniteNumber(
    activeStats?.mealsDiverted ?? activeStats?.totalMeals ?? activeStats?.meals_diverted ?? activeStats?.meals,
    0
  );
  const wasteKg = toFiniteNumber(
    activeStats?.wasteKg ?? activeStats?.totalWasteKg ?? activeStats?.waste_kg,
    calculateWasteKg(totalMeals)
  );
  const co2eKg = toFiniteNumber(
    activeStats?.co2eKg ?? activeStats?.totalCo2eKg ?? activeStats?.co2e_kg,
    calculateCo2eKg(totalMeals)
  );

  return (
    <Card className="mb-8 border-[var(--border)] bg-[var(--surface)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[var(--border)]">
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--text)] flex items-center gap-2">
            <Leaf className="w-5 h-5 text-[var(--link-and-focus)]" aria-hidden="true" />
            <span>Environmental impact and diversion</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Verified resource diversion metrics computed from completed rescue records.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-[8px] bg-[var(--secondary-soft)] border border-[var(--border)] text-xs font-semibold">
          <button
            type="button"
            onClick={() => setFilterMode("platform")}
            className={`px-3 py-1.5 rounded-[6px] transition-colors flex items-center gap-1.5 cursor-pointer ${
              filterMode === "platform"
                ? "bg-[var(--primary-button)] text-[var(--text-on-primary)]"
                : "text-[var(--text-on-secondary)] hover:bg-[var(--surface)]/50"
            }`}
          >
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Platform-wide</span>
          </button>
          <button
            type="button"
            onClick={() => setFilterMode("org")}
            className={`px-3 py-1.5 rounded-[6px] transition-colors flex items-center gap-1.5 cursor-pointer ${
              filterMode === "org"
                ? "bg-[var(--primary-button)] text-[var(--text-on-primary)]"
                : "text-[var(--text-on-secondary)] hover:bg-[var(--surface)]/50"
            }`}
          >
            <Building className="w-3.5 h-3.5" aria-hidden="true" />
            <span>My organization</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-[8px] bg-[var(--background)] border border-[var(--border)]">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] mb-2">
            <span>Meals diverted</span>
            <Utensils className="w-4 h-4 text-[var(--link-and-focus)]" aria-hidden="true" />
          </div>
          <div className="inline-flex items-baseline gap-1.5 px-2.5 py-1 rounded-[8px] bg-[var(--accent)] text-[var(--accent-text)] font-display text-2xl font-bold">
            <span>{totalMeals.toLocaleString()}</span>
            <span className="text-xs font-sans font-semibold">meals</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-2">
            Sum of collected and shelter-confirmed batches
          </p>
        </div>

        <div className="p-4 rounded-[8px] bg-[var(--background)] border border-[var(--border)]">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] mb-2">
            <span>Landfill waste averted</span>
            <Scale className="w-4 h-4 text-[var(--link-and-focus)]" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl font-bold text-[var(--text)]">
            {wasteKg.toLocaleString()} <span className="text-sm font-sans font-semibold text-[var(--link-and-focus)]">kg</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-2">
            Estimated at 0.40 kg edible portion weight per meal
          </p>
        </div>

        <div className="p-4 rounded-[8px] bg-[var(--background)] border border-[var(--border)]">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] mb-2">
            <span>CO2e offset</span>
            <Leaf className="w-4 h-4 text-[var(--link-and-focus)]" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl font-bold text-[var(--text)]">
            {co2eKg.toLocaleString()} <span className="text-sm font-sans font-semibold text-[var(--link-and-focus)]">kg CO2e</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-2">
            Avoided methane emissions from organic landfill waste
          </p>
        </div>
      </div>
    </Card>
  );
}
