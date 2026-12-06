import React, { useState, useEffect } from "react";
import { Leaf, Utensils, Scale, FileText, CheckCircle2, TrendingUp, AlertCircle } from "lucide-react";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Loader } from "../components/ui/Loader";
import { EmptyState } from "../components/ui/EmptyState";
import {
  fetchImpactSummary,
  fetchMonthlyImpact,
  fetchAuditSummary,
  checkBackendHealth,
  subscribeDemoMode,
} from "../services/api";
import { adaptMonthlyRow, toFiniteNumber } from "../services/adapters";
import { calculateWasteKg, calculateCo2eKg, IMPACT_FOOTNOTE } from "../constants/impact";

export function ImpactView() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [audits, setAudits] = useState(null);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeDemoMode((active) => {
      if (active) setIsDemo(true);
    });

    async function loadImpact() {
      setLoading(true);
      setError("");
      try {
        const [sumData, monthData, auditData, healthData] = await Promise.all([
          fetchImpactSummary(),
          fetchMonthlyImpact(),
          fetchAuditSummary(),
          checkBackendHealth(),
        ]);
        setSummary(sumData);
        const rawMonthly = Array.isArray(monthData?.monthly) ? monthData.monthly : [];
        setMonthly(rawMonthly.map(adaptMonthlyRow));
        setAudits(auditData);
        if (healthData?.mode === "demo") {
          setIsDemo(true);
        }
      } catch (_err) {
        setError("Could not load verified impact totals right now. Refresh the page or try again shortly.");
      } finally {
        setLoading(false);
      }
    }

    loadImpact();
    return () => unsubscribe();
  }, []);

  if (loading) {
    return <Loader text="Retrieving impact metrics and audits..." />;
  }

  const totalMeals = toFiniteNumber(summary?.mealsDiverted ?? summary?.meals_diverted ?? summary?.meals, 0);
  const wasteKg = toFiniteNumber(summary?.wasteKg ?? summary?.waste_kg, calculateWasteKg(totalMeals));
  const co2eKg = toFiniteNumber(summary?.co2eKg ?? summary?.co2e_kg, calculateCo2eKg(totalMeals));

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="pb-6 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex px-2.5 py-0.5 rounded-[8px] text-xs font-semibold bg-[var(--secondary-soft)] text-[var(--text-on-secondary)] border border-[var(--border)]">
            UN Sustainable Development Goals 2 and 12
          </span>
          <h1 className="font-display text-3xl sm:text-[36px] font-bold text-[var(--text)] leading-tight">
            Quantified impact and community audits
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-[70ch]">
            Every confirmed rescue updates meal totals, edible food waste averted, and carbon offset logs.
          </p>
        </div>

        {isDemo && (
          <span className="inline-flex self-start sm:self-auto px-3 py-1 rounded-[8px] text-xs font-semibold bg-[var(--accent)] text-[var(--accent-text)]">
            Demo data active
          </span>
        )}
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-[8px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] text-sm text-[var(--status-error-text)] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="p-6 bg-[var(--surface)] border-[var(--border)]">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] mb-2">
            <span>Verified meals diverted</span>
            <Utensils className="w-4 h-4 text-[var(--link-and-focus)]" aria-hidden="true" />
          </div>
          <div className="inline-flex px-3 py-1 rounded-[8px] bg-[var(--accent)] text-[var(--accent-text)] font-display text-3xl font-bold">
            {totalMeals.toLocaleString()}
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-2.5">
            Delivered portions confirmed across participating shelters
          </p>
        </Card>

        <Card className="p-6 bg-[var(--surface)] border-[var(--border)]">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] mb-2">
            <span>Landfill waste prevented</span>
            <Scale className="w-4 h-4 text-[var(--link-and-focus)]" aria-hidden="true" />
          </div>
          <div className="font-display text-3xl font-bold text-[var(--text)]">
            {wasteKg.toLocaleString()} <span className="text-base font-sans font-semibold text-[var(--link-and-focus)]">kg</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-2.5">
            Calculated at 0.40 kg average edible portion weight per meal
          </p>
        </Card>

        <Card className="p-6 bg-[var(--surface)] border-[var(--border)]">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] mb-2">
            <span>Greenhouse gas offset</span>
            <Leaf className="w-4 h-4 text-[var(--link-and-focus)]" aria-hidden="true" />
          </div>
          <div className="font-display text-3xl font-bold text-[var(--text)]">
            {co2eKg.toLocaleString()} <span className="text-base font-sans font-semibold text-[var(--link-and-focus)]">kg CO2e</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-2.5">
            Estimated methane generation avoided via direct consumption
          </p>
        </Card>
      </div>

      <p className="text-xs text-center text-[var(--text-secondary)] mx-auto max-w-[70ch]">
        {IMPACT_FOOTNOTE}
      </p>

      <Card className="p-6 bg-[var(--surface)] border-[var(--border)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text)] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[var(--link-and-focus)]" aria-hidden="true" />
              <span>Monthly recovery trajectory</span>
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Aggregated monthly totals from completed rescue records
            </p>
          </div>
          <Badge variant="neutral">Verified ledger</Badge>
        </div>

        {monthly.length === 0 ? (
          <EmptyState
            title="No monthly totals recorded yet"
            message="Monthly diversion summaries appear automatically as shelters confirm completed food deliveries."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--background)] text-[var(--text)] font-semibold">
                  <th className="py-3 px-4">Month</th>
                  <th className="py-3 px-4">Diverted meals</th>
                  <th className="py-3 px-4">Waste avoided (kg)</th>
                  <th className="py-3 px-4">CO2e offset (kg)</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {monthly.map((row, idx) => {
                  const mealsVal = toFiniteNumber(row.meals, 0);
                  const wasteVal = toFiniteNumber(row.wasteKg ?? row.waste_kg, calculateWasteKg(mealsVal));
                  const co2eVal = toFiniteNumber(row.co2eKg ?? row.co2e_kg, calculateCo2eKg(mealsVal));
                  return (
                    <tr key={idx} className="hover:bg-[var(--highlight-tint)]/40 transition-colors">
                      <td className="py-3 px-4 font-semibold text-[var(--text)]">{row.month}</td>
                      <td className="py-3 px-4 font-semibold text-[var(--link-and-focus)]">{mealsVal.toLocaleString()} portions</td>
                      <td className="py-3 px-4 text-[var(--text)]">{wasteVal.toLocaleString()} kg</td>
                      <td className="py-3 px-4 text-[var(--text)]">{co2eVal.toLocaleString()} kg</td>
                      <td className="py-3 px-4">
                        <Badge variant="success">
                          <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>Verified</span>
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {audits && audits.recent && (
        <Card className="p-6 bg-[var(--surface)] border-[var(--border)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--text)] flex items-center gap-2">
                <FileText className="w-5 h-5 text-[var(--link-and-focus)]" aria-hidden="true" />
                <span>Verified canteen waste audits</span>
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Physical weigh-in inspections logged across participating kitchens
              </p>
            </div>
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {audits.audits} field inspections
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--background)] text-[var(--text)] font-semibold">
                  <th className="py-3 px-4">Audit date</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Food category</th>
                  <th className="py-3 px-4">Net weight</th>
                  <th className="py-3 px-4">Meals served</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {audits.recent.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 px-4 text-center text-xs text-[var(--text-secondary)]">
                      No physical field audit inspections synced yet.
                    </td>
                  </tr>
                ) : (
                  audits.recent.map((a, idx) => (
                    <tr key={idx} className="hover:bg-[var(--highlight-tint)]/40 transition-colors">
                      <td className="py-3 px-4 font-mono text-[var(--text-secondary)]">
                        {a.auditDate ? new Date(a.auditDate).toLocaleDateString() : "-"}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[var(--text)]">{a.location}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{a.foodType}</td>
                      <td className="py-3 px-4 font-semibold text-[var(--text)]">{a.weightKg} kg</td>
                      <td className="py-3 px-4 font-semibold text-[var(--link-and-focus)]">{a.mealsServed} servings</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
