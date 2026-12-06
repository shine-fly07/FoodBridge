import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Truck,
  Building2,
  Sparkles,
  ArrowRight,
  Utensils,
  Leaf,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Compass,
  MapPin,
  Award,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { ExpiryBadge } from "../components/ui/ExpiryBadge";
import { EmptyState } from "../components/ui/EmptyState";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";
import { ScribbleUnderline } from "../components/visuals/Doodles";
import { LandingHeroStats } from "./landing/LandingHeroStats";
import { LandingImpactCalculator } from "./landing/LandingImpactCalculator";
import { LandingFaqAccordion } from "./landing/LandingFaqAccordion";
import { LightYourLantern } from "./landing/LightYourLantern";

export function LandingView({
  totalDivertedMeals = 0,
  activeListingsCount = 0,
  listings = [],
  availableListings = [],
  onAction = () => {},
}) {
  const { currentUser, activeRole, setActiveRole, openAuthModal } = useAuth();
  const toast = useToast();

  // 3-Stage Hero Walkthrough ("HOW FOOD RESCUE WORKS" — Stage 1 of 3)
  const [simStep, setSimStep] = useState(1);
  const simSteps = [
    {
      num: 1,
      tabLabel: "1. Post",
      status: "Available for Rescue",
      badgeVariant: "leaf",
      desc: "Kitchen completes dining service with 50 safe, untouched meals. Donor creates a surplus listing with a verified safe-until window.",
      progress: 33,
      meta: "Campus Central Canteen • Safe for ~2h 15m",
      portalPath: "/donate",
      portalRole: "donor",
      portalLabel: "Go to Donor Hub",
      nextLabel: "Next: Courier Pickup",
    },
    {
      num: 2,
      tabLabel: "2. Claim",
      status: "Courier Claimed",
      badgeVariant: "warning",
      desc: "Nearby volunteer Alex claims pickup on bicycle and heads directly to the kitchen loading dock.",
      progress: 67,
      meta: "Courier Alex assigned • Pickup Gate 3",
      portalPath: "/courier",
      portalRole: "volunteer",
      portalLabel: "Open Courier Board",
      nextLabel: "Next: Shelter Delivery",
    },
    {
      num: 3,
      tabLabel: "3. Deliver",
      status: "Verified Delivered",
      badgeVariant: "success",
      desc: "Wholesome meal boxes arrive at Hope Community Shelter; 50 meals and 20kg food waste are logged to the impact ledger.",
      progress: 100,
      meta: "Confirmed by Hope Shelter Kitchen",
      portalPath: "/ngo",
      portalRole: "ngo",
      portalLabel: "Open Shelter Hub",
      nextLabel: "Restart Walkthrough",
    },
  ];

  const currentSim = simSteps[simStep - 1];

  function handleNextSimStep() {
    setSimStep((prev) => (prev === 3 ? 1 : prev + 1));
  }

  const handleTeaserClaim = async (listingId) => {
    if (!currentUser) {
      toast.info("Please sign in as a Volunteer to claim this rescue.");
      openAuthModal({
        role: "volunteer",
        tab: "quick",
        onLoginSuccess: async () => {
          try {
            await onAction(listingId, "claim");
            toast.success("Delivery claimed successfully! View under Courier deliveries.");
          } catch (err) {
            toast.error(err.message || "Could not claim listing.");
          }
        },
      });
      return;
    }

    if (currentUser.role !== "volunteer" && activeRole !== "volunteer") {
      toast.error("Only volunteer couriers can claim pickups. Please switch to a volunteer account.");
      openAuthModal({
        role: "volunteer",
        tab: "quick",
        onLoginSuccess: async () => {
          try {
            await onAction(listingId, "claim");
            toast.success("Delivery claimed successfully! View under Courier deliveries.");
          } catch (err) {
            toast.error(err.message || "Could not claim listing.");
          }
        },
      });
      return;
    }

    try {
      await onAction(listingId, "claim");
      toast.success("Delivery claimed successfully! View under Courier deliveries.");
    } catch (err) {
      toast.error(err.message || "Could not claim listing.");
    }
  };

  const teaserListings = availableListings.slice(0, 3);

  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* SECTION 1: HERO */}
      <section
        id="home"
        className="relative overflow-hidden pt-6 sm:pt-12 pb-14 border-b border-[var(--color-border)] bg-gradient-to-b from-[var(--color-bg-cream)] to-[var(--color-bg-subtle)]/40"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--color-leaf-green-alpha)] border border-[var(--color-leaf-green)]/25 text-xs font-semibold text-[var(--color-leaf-green)]">
                <Award className="w-3.5 h-3.5 shrink-0" />
                <span>Supporting UN SDG 2 (Zero Hunger) &amp; SDG 12 (Responsible Consumption)</span>
              </div>

              <h1 className="font-['Fraunces'] text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-[var(--color-forest-text)]">
                Turn Surplus Food into{" "}
                <span className="relative inline-block text-[var(--color-leaf-green)]">
                  Community Meals.
                  <ScribbleUnderline color="#F2B33D" className="mt-1" />
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[var(--color-text-muted)] leading-relaxed max-w-xl">
                FoodBridge connects canteens, restaurants, hostels, and caterers with local volunteer couriers to deliver fresh, untouched surplus food to community shelters before it spoils.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button to="/donate" variant="primary" size="lg" className="rounded-xl font-bold">
                  <span>Donate Surplus Food</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>

                <Button to="/courier" variant="secondary" size="lg" className="rounded-xl font-bold">
                  <Truck className="w-4 h-4 text-[var(--color-leaf-green)]" />
                  <span>Join as Volunteer</span>
                </Button>
              </div>

              <LandingHeroStats
                fallbackMeals={totalDivertedMeals}
                fallbackActive={activeListingsCount}
              />
            </div>

            {/* Right Column: 3-Stage Walkthrough Card */}
            <div className="lg:col-span-5">
              <div className="fb-card-3d rounded-[24px] bg-[var(--color-bg-surface)] border border-[var(--color-border)] p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border)]">
                  <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--color-leaf-green)] uppercase font-['Quicksand']">
                    <span className="w-2 h-2 rounded-full bg-[var(--color-leaf-green)]" />
                    <span>How Food Rescue Works</span>
                  </div>
                  <span className="text-[11px] font-mono text-[var(--color-text-muted)] px-2.5 py-0.5 rounded-full bg-[var(--color-bg-subtle)] border border-[var(--color-border)]">
                    Stage {simStep} of 3
                  </span>
                </div>

                {/* 3 Step Tabs */}
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-[var(--color-bg-subtle)] rounded-xl text-xs font-bold font-['Quicksand']">
                  {simSteps.map((s) => (
                    <button
                      key={s.num}
                      type="button"
                      onClick={() => setSimStep(s.num)}
                      className={`py-1.5 rounded-lg transition-all text-center cursor-pointer ${
                        simStep === s.num
                          ? "bg-[var(--color-bg-surface)] text-[var(--color-forest-text)] shadow-xs font-extrabold"
                          : "text-[var(--color-text-muted)] hover:text-[var(--color-forest-text)]"
                      }`}
                    >
                      {s.tabLabel}
                    </button>
                  ))}
                </div>

                <div className="p-4 rounded-2xl bg-[var(--color-bg-subtle)]/55 border border-[var(--color-border)] space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <Badge variant={currentSim.badgeVariant}>{currentSim.status}</Badge>
                    <span className="text-[11px] text-[var(--color-text-muted)] font-mono">
                      Stage {simStep}/3
                    </span>
                  </div>

                  <p className="font-['Fraunces'] text-base font-bold text-[var(--color-forest-text)]">
                    50 Servings Fresh Veg Curry &amp; Rice
                  </p>

                  <p className="text-xs text-[var(--color-text-muted)] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[var(--color-tomato-orange)] shrink-0" />
                    <span>{currentSim.meta}</span>
                  </p>

                  <div className="w-full bg-[var(--color-border)] h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-[var(--color-leaf-green)] h-full transition-all duration-300 rounded-full"
                      style={{ width: `${currentSim.progress}%` }}
                    />
                  </div>

                  <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
                    {currentSim.desc}
                  </p>
                </div>

                <div className="pt-1 flex flex-col sm:flex-row items-center gap-2.5">
                  <Button
                    to={currentSim.portalPath}
                    variant="primary"
                    size="sm"
                    className="w-full sm:flex-1 rounded-xl font-bold"
                    onClick={() => setActiveRole(currentSim.portalRole)}
                  >
                    <span>{currentSim.portalLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleNextSimStep}
                    className="w-full sm:flex-1 rounded-xl font-bold"
                  >
                    <span>{currentSim.nextLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: CHOOSE YOUR PATH */}
      <section id="roles" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[var(--color-leaf-green)] bg-[var(--color-leaf-green-alpha)] border border-[var(--color-leaf-green)]/25 font-['Quicksand']">
            Choose Your Path
          </span>
          <h2 className="font-['Fraunces'] text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-forest-text)]">
            How Do You Want to Participate?
          </h2>
          <p className="text-sm text-[var(--color-text-muted)]">
            Whether you manage a food facility, want to volunteer locally, or represent a shelter, FoodBridge makes coordination seamless.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="fb-card-3d fb-card-3d--interactive p-7 rounded-[24px] bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[var(--color-leaf-green-alpha)] text-[var(--color-leaf-green)] flex items-center justify-center">
                <Utensils className="w-6 h-6" />
              </div>
              <h3 className="font-['Fraunces'] text-xl font-bold text-[var(--color-forest-text)]">
                I Have Surplus Food
              </h3>
              <p className="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed">
                For university canteens, hostels, restaurants, and caterers. Post portion estimates and pickup location in under 60 seconds with safe-until timestamps.
              </p>
            </div>
            <Button to="/donate" variant="primary" size="md" className="w-full rounded-xl font-bold">
              <span>List Surplus Food</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>

          <div className="fb-card-3d fb-card-3d--interactive p-7 rounded-[24px] bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[var(--color-mustard-alpha)] text-[var(--color-mustard-dark)] flex items-center justify-center">
                <Truck className="w-6 h-6" />
              </div>
              <h3 className="font-['Fraunces'] text-xl font-bold text-[var(--color-forest-text)]">
                I Can Deliver Locally
              </h3>
              <p className="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed">
                Have 30 minutes to spare? Pick up fresh meal boxes on foot or bicycle and deliver directly to nearby shelters (typically 1 to 3 km away).
              </p>
            </div>
            <Button to="/courier" variant="mango" size="md" className="w-full rounded-xl font-bold">
              <span>View Delivery Board</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>

          <div className="fb-card-3d fb-card-3d--interactive p-7 rounded-[24px] bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="font-['Fraunces'] text-xl font-bold text-[var(--color-forest-text)]">
                We Need Food for Shelters
              </h3>
              <p className="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed">
                For registered NGOs, community kitchens, and homeless shelters. Receive fresh, unserved meals delivered to your door at zero cost.
              </p>
            </div>
            <Button to="/ngo" variant="secondary" size="md" className="w-full rounded-xl font-bold">
              <span>Access Shelter Hub</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* SECTION 3: LIGHT YOUR LANTERN (SOCIAL SERVICE RECOGNITION) */}
      <LightYourLantern listings={listings} />

      {/* SECTION 4: OPERATIONAL WORKFLOW & TIMER LEGEND */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[var(--color-leaf-green)] bg-[var(--color-leaf-green-alpha)] border border-[var(--color-leaf-green)]/25 font-['Quicksand']">
            Operational Workflow
          </span>
          <h2 className="font-['Fraunces'] text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-forest-text)]">
            Four Steps to Zero Food Waste
          </h2>
          <p className="text-sm text-[var(--color-text-muted)]">
            A fast, accountable rescue pipeline that prioritizes food freshness and food safety.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="fb-card-3d p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] space-y-3">
            <div className="w-9 h-9 rounded-full bg-[var(--color-leaf-green)] text-white font-bold flex items-center justify-center text-sm">
              1
            </div>
            <h3 className="font-['Fraunces'] text-lg font-bold text-[var(--color-forest-text)]">
              1. Post Surplus
            </h3>
            <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
              Donors specify portion count, pickup location, and safe-until window right after meal preparation or dining service.
            </p>
          </div>

          <div className="fb-card-3d p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] space-y-3">
            <div className="w-9 h-9 rounded-full bg-[var(--color-mustard-dark)] text-white font-bold flex items-center justify-center text-sm">
              2
            </div>
            <h3 className="font-['Fraunces'] text-lg font-bold text-[var(--color-forest-text)]">
              2. Courier Claims
            </h3>
            <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
              Nearby volunteer couriers browse available listings and claim the delivery route on the live board.
            </p>
          </div>

          <div className="fb-card-3d p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] space-y-3">
            <div className="w-9 h-9 rounded-full bg-purple-700 text-white font-bold flex items-center justify-center text-sm">
              3
            </div>
            <h3 className="font-['Fraunces'] text-lg font-bold text-[var(--color-forest-text)]">
              3. Transport Food
            </h3>
            <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
              Meals are collected and transported directly to verified community shelters (typically within 1 to 3 km).
            </p>
          </div>

          <div className="fb-card-3d p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] space-y-3">
            <div className="w-9 h-9 rounded-full bg-[var(--color-leaf-green-dark)] text-white font-bold flex items-center justify-center text-sm">
              4
            </div>
            <h3 className="font-['Fraunces'] text-lg font-bold text-[var(--color-forest-text)]">
              4. Confirm &amp; Audit
            </h3>
            <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
              The receiving shelter confirms meal arrival; saved food and greenhouse gas offsets are logged to the public impact ledger.
            </p>
          </div>
        </div>

        <div className="fb-card-3d p-5 rounded-2xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--color-forest-text)] uppercase tracking-wider font-['Quicksand']">
            <Clock className="w-4 h-4 text-[var(--color-leaf-green)]" />
            <span>Shelf-Life &amp; Safety Timer Legend:</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[var(--color-forest-text)]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span><strong>Green</strong>: &gt;2 Hours Remaining (Safe Window)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span><strong>Yellow</strong>: 1 to 2 Hours (Urgent Window)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span><strong>Red</strong>: &lt;1 Hour (Critical Window)</span>
            </span>
          </div>
          <p className="text-[11px] text-[var(--color-text-muted)] pt-1 border-t border-[var(--color-border)]">
            ✓ Verified Auto-Expiry: Listings that pass their donor-specified safe-until window without being claimed are automatically hidden from the active board.
          </p>
        </div>
      </section>

      {/* SECTION 5: LIVE SURPLUS TEASER */}
      <section id="live-surplus" className="py-14 bg-[var(--color-bg-surface)] border-y border-[var(--color-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-[var(--color-mustard-alpha)] text-[var(--color-mustard-dark)] border border-[var(--color-mustard)]/40 uppercase tracking-wider inline-flex items-center gap-1.5 font-['Quicksand']">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Live Surplus Board</span>
              </span>
              <h2 className="font-['Fraunces'] text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--color-forest-text)] mt-2">
                Active Listings Ready for Rescue
              </h2>
              <p className="text-xs sm:text-sm text-[var(--color-text-muted)] mt-1">
                Batches currently posted by kitchens awaiting volunteer courier pickup.
              </p>
            </div>

            <Button to="/courier" variant="secondary" size="sm" className="rounded-xl font-bold">
              <span>View Full Courier Board</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>

          {teaserListings.length === 0 ? (
            <EmptyState
              title="No active surplus batches right now"
              message="Dining facilities and caterers typically post batches after meal preparation or dining service. Check back soon or visit the volunteer courier board!"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {teaserListings.map((listing) => {
                const expiresAt = listing.expiresAt || listing.expires_at || listing.safe_until;
                const pickupAddr = listing.pickupAddress || listing.pickup_address || "Pickup address provided";
                const donorName = listing.donor?.name || listing.donor_name || listing.donor?.org || listing.donor_org;
                return (
                  <div
                    key={listing.id}
                    className="fb-card-3d fb-card-3d--interactive p-6 rounded-2xl flex flex-col justify-between border border-[var(--color-border)] bg-[var(--color-bg-cream)] space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-['Fraunces'] text-base font-bold text-[var(--color-forest-text)] leading-snug">
                          {listing.title}
                        </h3>
                        <Badge variant="leaf">Available</Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--color-bg-surface)] text-xs font-bold text-[var(--color-forest-text)] border border-[var(--color-border)]">
                          <Utensils className="w-3 h-3 text-[var(--color-leaf-green)]" />
                          <span>{listing.meals} Portions</span>
                        </span>

                        {expiresAt && <ExpiryBadge expiresAt={expiresAt} />}
                      </div>

                      <div className="text-xs text-[var(--color-text-muted)] space-y-1">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[var(--color-tomato-orange)] shrink-0" />
                          <span className="truncate">{pickupAddr}</span>
                        </div>
                        {donorName && (
                          <div className="text-[11px] text-[var(--color-text-muted)] pl-5">
                            From: {donorName}
                          </div>
                        )}
                      </div>
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full rounded-xl font-bold"
                      onClick={() => handleTeaserClaim(listing.id)}
                    >
                      <span>Claim as Volunteer</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 6: WHY IT MATTERS & CALCULATOR */}
      <section id="problem" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[var(--color-leaf-green)] bg-[var(--color-leaf-green-alpha)] border border-[var(--color-leaf-green)]/25 font-['Quicksand']">
            Why It Matters
          </span>
          <h2 className="font-['Fraunces'] text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-forest-text)]">
            Transforming Waste into Sustenance
          </h2>
          <p className="text-sm text-[var(--color-text-muted)]">
            A small shift in logistics prevents edible food from generating landfill methane while feeding local families.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="fb-card-3d p-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[var(--color-tomato-alpha)] text-[var(--color-tomato-orange)]">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <h3 className="font-['Fraunces'] text-base font-bold text-[var(--color-forest-text)]">
                  Preventing Food Spoilage
                </h3>
              </div>
              <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
                Large dining kitchens and catering halls regularly prepare buffer quantities that go untouched. Without rapid coordination, safe food gets discarded.
              </p>
            </div>

            <div className="fb-card-3d p-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[var(--color-leaf-green-alpha)] text-[var(--color-leaf-green)]">
                  <Compass className="w-4 h-4" />
                </div>
                <h3 className="font-['Fraunces'] text-base font-bold text-[var(--color-forest-text)]">
                  Short-Distance Deliveries
                </h3>
              </div>
              <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
                Keeping food deliveries hyperlocal (1 to 3 km) enables student and neighborhood couriers on foot and bicycle to deliver warm meals without motor vehicle expenses.
              </p>
            </div>

            <div className="fb-card-3d p-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[var(--color-leaf-green-alpha)] text-[var(--color-leaf-green)]">
                  <Leaf className="w-4 h-4" />
                </div>
                <h3 className="font-['Fraunces'] text-base font-bold text-[var(--color-forest-text)]">
                  Direct Carbon Avoidance
                </h3>
              </div>
              <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
                Food decomposing in landfills generates potent methane. Diverting 1 kg of food waste avoids an estimated 2.50 kg of CO₂e lifecycle emissions (UN FAO standard).
              </p>
            </div>
          </div>

          <div id="impact" className="lg:col-span-7">
            <LandingImpactCalculator />
          </div>
        </div>
      </section>

      {/* SECTION 7: TRUST & TRANSPARENCY */}
      <section id="trust" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[var(--color-leaf-green)] bg-[var(--color-leaf-green-alpha)] border border-[var(--color-leaf-green)]/25 font-['Quicksand']">
            Trust &amp; Transparency
          </span>
          <h2 className="font-['Fraunces'] text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-forest-text)]">
            Built for Safe &amp; Accountable Rescues
          </h2>
          <p className="text-sm text-[var(--color-text-muted)]">
            FoodBridge combines donor timestamps, role verification, and public audit summaries to maintain safety.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="fb-card-3d p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--color-leaf-green-alpha)] text-[var(--color-leaf-green)] flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="font-['Fraunces'] text-base font-bold text-[var(--color-forest-text)]">
              Donor Safe-Until Timers
            </h3>
            <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
              Every listing specifies when the food was prepared and its maximum safe holding window. Listings that expire without a courier claim are automatically hidden.
            </p>
          </div>

          <div className="fb-card-3d p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--color-tomato-alpha)] text-[var(--color-tomato-orange)] flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <h3 className="font-['Fraunces'] text-base font-bold text-[var(--color-forest-text)]">
              Registered Shelter Hubs
            </h3>
            <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
              Surplus food is delivered exclusively to verified community shelters, NGOs, and food distribution centers with established meal distribution facilities.
            </p>
          </div>

          <div className="fb-card-3d p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="font-['Fraunces'] text-base font-bold text-[var(--color-forest-text)]">
              Public Impact &amp; Audit Log
            </h3>
            <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
              Every completed distribution is recorded to our platform impact summary. Explore our monthly diverted meal records and audit log.
            </p>
            <Link to="/impact" className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-leaf-green)] hover:underline pt-1">
              <span>View Quantified Impact Page</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 8: FIVE PROJECT AIMS & UN SDG 2 & 12 */}
      <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="p-8 rounded-[28px] bg-[var(--color-bg-subtle)] border border-[var(--color-border)] space-y-6">
          <div className="border-b border-[var(--color-border)] pb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-leaf-green)] font-['Quicksand']">
              About the FoodBridge Initiative
            </span>
            <h2 className="font-['Fraunces'] text-2xl sm:text-3xl font-extrabold text-[var(--color-forest-text)] mt-1">
              Five Project Aims &amp; UN Sustainable Development Goals (SDG 2 &amp; SDG 12)
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed max-w-3xl">
            FoodBridge addresses the dual challenges of food waste and urban food insecurity by engineering a lightweight coordination system built on five foundational aims:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 pt-2">
            {[
              {
                num: "01",
                title: "Rapid Surplus Notification",
                desc: "Allowing dining facilities and caterers to post available portions within 60 seconds with safe-until timestamps.",
              },
              {
                num: "02",
                title: "Direct Volunteer Dispatch",
                desc: "Enabling local couriers on foot and bicycle to claim and execute hyperlocal pickups within 1 to 3 km.",
              },
              {
                num: "03",
                title: "Shelf-Life Prioritization",
                desc: "Color-coded countdown timers (green, yellow, red) that ensure urgent food is dispatched and expired food is hidden.",
              },
              {
                num: "04",
                title: "Transparent Accounting",
                desc: "Measuring verified meal numbers, food waste averted in kilograms, and calculated carbon emissions avoided.",
              },
              {
                num: "05",
                title: "Community Recognition",
                desc: "Recognizing contributing dining kitchens, couriers, and shelters driving community impact.",
              },
            ].map((aim) => (
              <div
                key={aim.num}
                className="fb-card-3d p-4 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] space-y-1.5"
              >
                <div className="text-sm font-bold text-[var(--color-leaf-green)] font-mono">{aim.num}</div>
                <h3 className="font-['Fraunces'] text-sm font-bold text-[var(--color-forest-text)]">{aim.title}</h3>
                <p className="text-[11px] text-[var(--color-text-muted)] leading-relaxed">{aim.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9: FAQ ACCORDION */}
      <section id="faq" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[var(--color-leaf-green)] bg-[var(--color-leaf-green-alpha)] border border-[var(--color-leaf-green)]/25 font-['Quicksand']">
            Common Questions
          </span>
          <h2 className="font-['Fraunces'] text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-forest-text)]">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-[var(--color-text-muted)]">
            Everything you need to know about food safety, volunteering, and receiving food.
          </p>
        </div>

        <LandingFaqAccordion />
      </section>

      {/* SECTION 10: FINAL CTA BANNER */}
      <section id="get-involved" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[28px] bg-[#2F5D3A] text-white p-8 sm:p-14 text-center shadow-[var(--shadow-warm-lg)] space-y-6">
          <div className="max-w-2xl mx-auto space-y-3">
            <h2 className="font-['Fraunces'] text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready to Bridge the Food Waste Gap?
            </h2>
            <p className="text-sm sm:text-base text-emerald-100 leading-relaxed">
              Whether you run a kitchen, cycle between daily stops, or feed the community, join the FoodBridge network today.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Button
              to="/donate"
              variant="secondary"
              size="lg"
              className="bg-white text-[#1F3326] hover:bg-emerald-50 border-transparent font-bold rounded-xl px-6"
            >
              <span>Post Surplus Food</span>
              <ArrowRight className="w-4 h-4" />
            </Button>

            <Button
              variant="primary"
              size="lg"
              className="bg-[#1E3D26] text-white hover:bg-[#162D1C] border border-emerald-400/30 font-bold rounded-xl px-6"
              onClick={() => openAuthModal({ role: "volunteer", tab: "quick" })}
            >
              <Truck className="w-4 h-4" />
              <span>Join as Volunteer</span>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingView;
