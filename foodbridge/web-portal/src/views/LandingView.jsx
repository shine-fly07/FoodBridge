import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Truck,
  Building2,
  ArrowRight,
  Utensils,
  Leaf,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Compass,
  MapPin,
  Award,
  ShieldCheck,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { ExpiryBadge } from "../components/ui/ExpiryBadge";
import { EmptyState } from "../components/ui/EmptyState";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";
import { LandingHeroStats } from "./landing/LandingHeroStats";
import { LandingImpactCalculator } from "./landing/LandingImpactCalculator";
import { LandingFaqAccordion } from "./landing/LandingFaqAccordion";
import { LightYourLantern } from "./landing/LightYourLantern";

export function LandingView({
  listings = [],
  availableListings = [],
  loading = false,
  onAction = () => {},
}) {
  const { currentUser, activeRole, setActiveRole, openAuthModal } = useAuth();
  const toast = useToast();

  const [simStep, setSimStep] = useState(1);
  const simSteps = [
    {
      num: 1,
      tabLabel: "1. Post",
      status: "Available",
      badgeVariant: "success",
      desc: "Kitchen closes dinner service with untouched meals and posts portion estimates plus a verified holding window.",
      progress: 33,
      meta: "Dining dock • Safe holding window active",
      portalPath: "/donate",
      portalRole: "donor",
      portalLabel: "Open donor hub",
      nextLabel: "Next: courier claim",
    },
    {
      num: 2,
      tabLabel: "2. Claim",
      status: "Claimed",
      badgeVariant: "info",
      desc: "A nearby volunteer courier claims the pickup route and navigates directly to the kitchen loading dock.",
      progress: 67,
      meta: "Courier assigned • Route locked",
      portalPath: "/courier",
      portalRole: "volunteer",
      portalLabel: "Open courier board",
      nextLabel: "Next: shelter confirmation",
    },
    {
      num: 3,
      tabLabel: "3. Deliver",
      status: "Confirmed",
      badgeVariant: "success",
      desc: "Meals arrive at the partner shelter and portion counts are recorded to the public diversion ledger.",
      progress: 100,
      meta: "Receipt confirmed by shelter staff",
      portalPath: "/ngo",
      portalRole: "ngo",
      portalLabel: "Open shelter hub",
      nextLabel: "Restart sample",
    },
  ];

  const currentSim = simSteps[simStep - 1];

  function handleNextSimStep() {
    setSimStep((prev) => (prev === 3 ? 1 : prev + 1));
  }

  const handleTeaserClaim = async (listingId) => {
    if (!currentUser) {
      toast.info("Sign in as a volunteer courier to claim this pickup.");
      openAuthModal({
        role: "volunteer",
        tab: "quick",
        onLoginSuccess: async () => {
          try {
            await onAction(listingId, "claim");
            toast.success("Pickup claimed. View active deliveries on the Courier board.");
          } catch (err) {
            toast.error(err.message || "Could not claim this batch. Refresh and try another listing.");
          }
        },
      });
      return;
    }

    if (currentUser.role !== "volunteer" && activeRole !== "volunteer") {
      toast.error("Switch to a volunteer courier account to claim pickups.");
      openAuthModal({
        role: "volunteer",
        tab: "quick",
        onLoginSuccess: async () => {
          try {
            await onAction(listingId, "claim");
            toast.success("Pickup claimed. View active deliveries on the Courier board.");
          } catch (err) {
            toast.error(err.message || "Could not claim this batch. Refresh and try another listing.");
          }
        },
      });
      return;
    }

    try {
      await onAction(listingId, "claim");
      toast.success("Pickup claimed. View active deliveries on the Courier board.");
    } catch (err) {
      toast.error(err.message || "Could not claim this batch. Refresh and try another listing.");
    }
  };

  const teaserListings = availableListings.slice(0, 3);

  return (
    <div className="space-y-12 sm:space-y-16 pb-16">
      {/* SECTION 1: HERO */}
      <section id="home" className="pt-8 sm:pt-12 pb-12 border-b border-[var(--border)] bg-[var(--background)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[8px] bg-[var(--secondary-soft)] border border-[var(--border)] text-xs font-semibold text-[var(--text-on-secondary)]">
                  <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>UN SDG 2: Zero Hunger</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[8px] bg-[var(--highlight-tint)] border border-[var(--border)] text-xs font-semibold text-[var(--text)]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
                  <span>UN SDG 12: Responsible Consumption</span>
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-[40px] font-bold tracking-tight leading-[1.15] text-[var(--text)]">
                Turn surplus kitchen meals into verified community deliveries.
              </h1>

              <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-[70ch]">
                FoodBridge connects campus dining halls, canteens, and restaurants with volunteer couriers and local shelters before food-safety windows expire.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button to="/donate" variant="primary" size="lg">
                  <span>Donate surplus food</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>

                <Button to="/courier" variant="secondary" size="lg">
                  <Truck className="w-4 h-4" aria-hidden="true" />
                  <span>View volunteer board</span>
                </Button>
              </div>

              <LandingHeroStats />
            </div>

            {/* 3-Stage Walkthrough Card */}
            <div className="lg:col-span-5">
              <div className="fb-card p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--text)] uppercase">
                    <span className="w-2 h-2 rounded-full bg-[var(--link-and-focus)]" aria-hidden="true" />
                    <span>Sample workflow</span>
                  </div>
                  <span className="text-xs font-mono text-[var(--text-secondary)] px-2.5 py-0.5 rounded-[8px] bg-[var(--background)] border border-[var(--border)]">
                    Stage {simStep} of 3
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 p-1 bg-[var(--secondary-soft)] rounded-[8px] border border-[var(--border)] text-xs font-semibold">
                  {simSteps.map((s) => (
                    <button
                      key={s.num}
                      type="button"
                      onClick={() => setSimStep(s.num)}
                      className={`py-1.5 rounded-[6px] transition-colors text-center cursor-pointer ${
                        simStep === s.num
                          ? "bg-[var(--surface)] text-[var(--link-and-focus)] shadow-[var(--shadow-subtle)]"
                          : "text-[var(--text-on-secondary)] hover:bg-[var(--surface)]/50"
                      }`}
                    >
                      {s.tabLabel}
                    </button>
                  ))}
                </div>

                <div className="p-4 rounded-[8px] bg-[var(--background)] border border-[var(--border)] space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <Badge variant={currentSim.badgeVariant}>{currentSim.status}</Badge>
                    <span className="text-xs text-[var(--text-secondary)] font-mono">
                      Step {simStep}/3
                    </span>
                  </div>

                  <p className="font-display text-base font-semibold text-[var(--text)]">
                    Prepared surplus meal batch
                  </p>

                  <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
                    <span>{currentSim.meta}</span>
                  </p>

                  <div className="w-full bg-[var(--secondary-soft)] h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-[var(--link-and-focus)] h-full transition-all duration-300 rounded-full"
                      style={{ width: `${currentSim.progress}%` }}
                    />
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-[70ch]">
                    {currentSim.desc}
                  </p>
                </div>

                <div className="pt-1 flex flex-col sm:flex-row items-center gap-2.5">
                  <Button
                    to={currentSim.portalPath}
                    variant="primary"
                    size="sm"
                    className="w-full sm:flex-1"
                    onClick={() => setActiveRole(currentSim.portalRole)}
                  >
                    <span>{currentSim.portalLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleNextSimStep}
                    className="w-full sm:flex-1"
                  >
                    <span>{currentSim.nextLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: PARTICIPATION PATHS */}
      <section id="roles" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-[60ch] mx-auto space-y-2">
          <span className="inline-flex px-3 py-1 rounded-[8px] text-xs font-semibold text-[var(--text-on-secondary)] bg-[var(--secondary-soft)] border border-[var(--border)]">
            Participation paths
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
            Choose how your organization participates
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mx-auto max-w-[60ch]">
            Separate operational hubs give kitchens, volunteer couriers, and community shelters focused tools without clutter.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="fb-card fb-card--interactive p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-[8px] bg-[var(--highlight-tint)] text-[var(--link-and-focus)] flex items-center justify-center">
                <Utensils className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[var(--text)]">
                Post surplus food
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[70ch]">
                For campus dining halls, hostels, and restaurants. Publish portion counts, pickup dock coordinates, and a verified holding window.
              </p>
            </div>
            <Button to="/donate" variant="primary" size="md" className="w-full">
              <span>Open donor hub</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="fb-card fb-card--interactive p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-[8px] bg-[var(--secondary-soft)] text-[var(--text-on-secondary)] flex items-center justify-center">
                <Truck className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[var(--text)]">
                Deliver locally
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[70ch]">
                For student and community couriers. Claim open batches within walking or cycling distance and log handoff milestones.
              </p>
            </div>
            <Button to="/courier" variant="secondary" size="md" className="w-full">
              <span>View courier board</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="fb-card fb-card--interactive p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-[8px] bg-[var(--highlight-tint)] text-[var(--link-and-focus)] flex items-center justify-center">
                <Building2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[var(--text)]">
                Receive for shelters
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[70ch]">
                For NGOs and community kitchens. Accept available donations, lock shelter drop-off locations, and confirm final receipt.
              </p>
            </div>
            <Button to="/ngo" variant="outline" size="md" className="w-full">
              <span>Access shelter hub</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>

      {/* SECTION 3: HOW IT WORKS (SHORT 3-STEP FLOW + TIMER LEGEND) */}
      <section id="how-it-works" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-[60ch] mx-auto space-y-2">
          <span className="inline-flex px-3 py-1 rounded-[8px] text-xs font-semibold text-[var(--text-on-secondary)] bg-[var(--secondary-soft)] border border-[var(--border)]">
            How it works
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
            Three steps from kitchen dock to shelter table
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mx-auto max-w-[60ch]">
            Every rescue batch follows an auditable handoff sequence governed by food-safety timers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="fb-card p-6 space-y-3">
            <div className="w-8 h-8 rounded-[8px] bg-[var(--primary-button)] text-[var(--text-on-primary)] font-semibold flex items-center justify-center text-sm">
              1
            </div>
            <h3 className="font-display text-xl font-semibold text-[var(--text)]">
              Post surplus batch
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[70ch]">
              Dining staff log prepared dish descriptions, portion count, dock coordinates, and a safe-until deadline.
            </p>
          </div>

          <div className="fb-card p-6 space-y-3">
            <div className="w-8 h-8 rounded-[8px] bg-[var(--accent)] text-[var(--accent-text)] font-semibold flex items-center justify-center text-sm">
              2
            </div>
            <h3 className="font-display text-xl font-semibold text-[var(--text)]">
              Claim and transport
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[70ch]">
              An NGO locks drop-off coordinates and a volunteer courier claims and delivers the batch while updating live pickup status.
            </p>
          </div>

          <div className="fb-card p-6 space-y-3">
            <div className="w-8 h-8 rounded-[8px] bg-[var(--secondary-soft)] text-[var(--text-on-secondary)] border border-[var(--border)] font-semibold flex items-center justify-center text-sm">
              3
            </div>
            <h3 className="font-display text-xl font-semibold text-[var(--text)]">
              Confirm and record
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[70ch]">
              Shelter staff verify meal arrival; verified portions and waste-diversion metrics update the public ledger automatically.
            </p>
          </div>
        </div>

        <div className="fb-card p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text)] uppercase tracking-wider">
            <Clock className="w-4 h-4 text-[var(--link-and-focus)]" aria-hidden="true" />
            <span>Safety countdown states</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold bg-[var(--status-success-bg)] text-[var(--status-success-text)] border border-[var(--status-success-border)]">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Safe window: over 2 hours left</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold bg-[var(--accent)] text-[var(--accent-text)]">
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Urgent window: 1 to 2 hours left</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold bg-[var(--status-error-bg)] text-[var(--status-error-text)] border border-[var(--status-error-border)]">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Critical window: under 1 hour left</span>
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] pt-2 border-t border-[var(--border)] max-w-[70ch]">
            Listings whose holding window expires before pickup are automatically hidden from active dispatch to uphold food safety.
          </p>
        </div>
      </section>

      {/* SECTION 4: LIVE SURPLUS TEASER */}
      <section id="live-surplus" className="py-12 bg-[var(--surface)] border-y border-[var(--border)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex px-3 py-1 rounded-[8px] text-xs font-semibold bg-[var(--secondary-soft)] text-[var(--text-on-secondary)] border border-[var(--border)]">
                Live board
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
                Active listings awaiting pickup
              </h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-[70ch]">
                Current batches posted by dining partners with active safety countdowns.
              </p>
            </div>

            <Button to="/courier" variant="secondary" size="sm">
              <span>View full courier board</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6" aria-busy="true">
              {[1, 2, 3].map((idx) => (
                <div key={idx} className="fb-card p-6 space-y-3 animate-pulse">
                  <div className="h-5 w-2/3 bg-[var(--secondary-soft)] rounded-[8px]" />
                  <div className="h-4 w-24 bg-[var(--secondary-soft)] rounded-[8px]" />
                  <div className="h-3 w-full bg-[var(--secondary-soft)] rounded-[8px]" />
                  <div className="h-9 w-full bg-[var(--secondary-soft)] rounded-[8px] mt-4" />
                </div>
              ))}
            </div>
          ) : teaserListings.length === 0 ? (
            <EmptyState
              title="No active surplus batches right now"
              message="Partner kitchens publish surplus food at the end of dining service. Check back shortly or open the courier board for updates."
              action={
                <Button to="/donate" variant="secondary" size="sm">
                  Post a surplus batch
                </Button>
              }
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
                    className="fb-card fb-card--interactive p-6 flex flex-col justify-between bg-[var(--background)] space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-lg font-semibold text-[var(--text)] leading-snug">
                          {listing.title}
                        </h3>
                        <Badge variant="success">Available</Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-[var(--surface)] text-xs font-semibold text-[var(--text)] border border-[var(--border)]">
                          <Utensils className="w-3.5 h-3.5 text-[var(--link-and-focus)]" aria-hidden="true" />
                          <span>{listing.meals} servings</span>
                        </span>

                        {expiresAt && <ExpiryBadge expiresAt={expiresAt} />}
                      </div>

                      <div className="text-xs text-[var(--text-secondary)] space-y-1">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
                          <span className="truncate">{pickupAddr}</span>
                        </div>
                        {donorName && (
                          <div className="text-xs text-[var(--text-secondary)] pl-5">
                            Donor: {donorName}
                          </div>
                        )}
                      </div>
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full"
                      onClick={() => handleTeaserClaim(listing.id)}
                    >
                      <span>Claim as volunteer</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 5: LIGHT YOUR LANTERN */}
      <LightYourLantern listings={listings} />

      {/* SECTION 6: RATIONALE & CALCULATOR */}
      <section id="problem" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-[60ch] mx-auto space-y-2">
          <span className="inline-flex px-3 py-1 rounded-[8px] text-xs font-semibold text-[var(--text-on-secondary)] bg-[var(--secondary-soft)] border border-[var(--border)]">
            Environmental rationale
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
            Converting kitchen surplus into measurable diversion
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mx-auto max-w-[60ch]">
            Coordinating short-distance pickups prevents edible meals from generating landfill methane.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="fb-card p-5 space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-[8px] bg-[var(--highlight-tint)] text-[var(--link-and-focus)]">
                  <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-semibold text-[var(--text)]">
                  Preventing spoilage
                </h3>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[70ch]">
                Institutional kitchens prepare buffer portions that spoil when handoff depends on manual calls or ad-hoc chat groups.
              </p>
            </div>

            <div className="fb-card p-5 space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-[8px] bg-[var(--highlight-tint)] text-[var(--link-and-focus)]">
                  <Compass className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-semibold text-[var(--text)]">
                  Hyperlocal routes
                </h3>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[70ch]">
                Short 1 to 3 km routes let student volunteers transport warm, sealed containers on foot or by bicycle without vehicle emissions.
              </p>
            </div>

            <div className="fb-card p-5 space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-[8px] bg-[var(--highlight-tint)] text-[var(--link-and-focus)]">
                  <Leaf className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-semibold text-[var(--text)]">
                  Carbon accounting
                </h3>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[70ch]">
                Every rescued kilogram is tracked using UN FAO lifecycle estimates of 0.40 kg per meal and 2.50 kg CO2e avoided per kilogram diverted.
              </p>
            </div>
          </div>

          <div id="impact" className="lg:col-span-7">
            <LandingImpactCalculator />
          </div>
        </div>
      </section>

      {/* SECTION 7: TRUST & AUDITABILITY */}
      <section id="trust" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-[60ch] mx-auto space-y-2">
          <span className="inline-flex px-3 py-1 rounded-[8px] text-xs font-semibold text-[var(--text-on-secondary)] bg-[var(--secondary-soft)] border border-[var(--border)]">
            Governance and safety
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
            Built for accountable food handoffs
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mx-auto max-w-[60ch]">
            Donor timestamps, role-gated transitions, and physical canteen weigh-in audits keep every rescue verifiable.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="fb-card p-6 space-y-3">
            <div className="w-10 h-10 rounded-[8px] bg-[var(--highlight-tint)] text-[var(--link-and-focus)] flex items-center justify-center">
              <Clock className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-display text-lg font-semibold text-[var(--text)]">
              Safe-until enforcement
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[70ch]">
              Donors define exact expiry windows at listing time. Overdue batches expire automatically on both client timers and backend sweeps.
            </p>
          </div>

          <div className="fb-card p-6 space-y-3">
            <div className="w-10 h-10 rounded-[8px] bg-[var(--highlight-tint)] text-[var(--link-and-focus)] flex items-center justify-center">
              <Building2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-display text-lg font-semibold text-[var(--text)]">
              Verified shelter handoffs
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[70ch]">
              Registered shelter partners verify drop-off addresses and confirm physical receipt before deliveries count toward public totals.
            </p>
          </div>

          <div className="fb-card p-6 space-y-3">
            <div className="w-10 h-10 rounded-[8px] bg-[var(--highlight-tint)] text-[var(--link-and-focus)] flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-display text-lg font-semibold text-[var(--text)]">
              Public audit ledger
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[70ch]">
              Review monthly diversion summaries and physical dining-hall weigh-in audits on the public impact page.
            </p>
            <Link to="/impact" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--link-and-focus)] hover:underline pt-1">
              <span>Inspect impact ledger</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 8: FAQ */}
      <section id="faq" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-[60ch] mx-auto space-y-2">
          <span className="inline-flex px-3 py-1 rounded-[8px] text-xs font-semibold text-[var(--text-on-secondary)] bg-[var(--secondary-soft)] border border-[var(--border)]">
            Questions
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
            Frequently asked questions
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mx-auto max-w-[60ch]">
            Policies covering food safety, volunteer delivery distances, and shelter onboarding.
          </p>
        </div>

        <LandingFaqAccordion />
      </section>

      {/* SECTION 9: CALM CALL TO ACTION */}
      <section id="get-involved" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="fb-card p-8 sm:p-12 text-center space-y-6 bg-[var(--surface)]">
          <div className="max-w-[58ch] mx-auto space-y-3">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
              Ready to coordinate local food rescue?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mx-auto max-w-[58ch]">
              Post an upcoming dining surplus batch, claim a short-distance volunteer pickup, or register a community shelter hub.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Button to="/donate" variant="primary" size="lg">
              <span>Post surplus food</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>

            <Button
              variant="secondary"
              size="lg"
              onClick={() => openAuthModal({ role: "volunteer", tab: "quick" })}
            >
              <Truck className="w-4 h-4" aria-hidden="true" />
              <span>Sign in as volunteer</span>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingView;
