import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Flame,
  MapPin,
  ShieldCheck,
  Truck,
  Utensils,
} from "lucide-react";
import { HeroScene } from "../components/hero/HeroScene";
import {
  HERO_TEXT_COLORS,
  computeScrollProgress,
  dampProgress,
} from "../components/hero/heroSceneMath";
import { RevealSection } from "../components/motion/RevealSection";
import { Button } from "../components/ui/Button";
import { ExpiryBadge } from "../components/ui/ExpiryBadge";
import { LandingHeroStats } from "./landing/LandingHeroStats";
import { LandingImpactCalculator } from "./landing/LandingImpactCalculator";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";

const LANTERN_TEASER_VARS = [
  { name: "Hope", cssVar: "--lantern-hope" },
  { name: "Kindness", cssVar: "--lantern-kindness" },
  { name: "Community", cssVar: "--lantern-community" },
  { name: "Gratitude", cssVar: "--lantern-gratitude" },
  { name: "Courage", cssVar: "--lantern-courage" },
  { name: "Care", cssVar: "--lantern-care" },
];

function MiniLantern({ cssVar }) {
  const color = `var(${cssVar})`;
  return (
    <svg width="28" height="28" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill={color} fillOpacity="0.14" />
      <path d="M18 5V8" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <rect x="12" y="8" width="12" height="3" rx="1.5" fill={color} />
      <rect x="10" y="11" width="16" height="15" rx="4" fill={color} fillOpacity="0.2" stroke={color} strokeWidth="2" />
      <path
        d="M18 14C19.8 16.2 20.5 18 20.5 19.5C20.5 21 19.4 22.2 18 22.2C16.6 22.2 15.5 21 15.5 19.5C15.5 18 16.2 16.2 18 14Z"
        fill={color}
      />
      <rect x="13" y="26" width="10" height="3" rx="1.5" fill={color} />
    </svg>
  );
}

export function LandingView({
  totalDivertedMeals = 0,
  availableListings = [],
  loading = false,
  onAction = () => {},
  onHeroStateChange = () => {},
}) {
  const { currentUser, activeRole, openAuthModal } = useAuth();
  const toast = useToast();

  const wrapperRef = useRef(null);
  const sceneRef = useRef(null);
  const targetPRef = useRef(0);
  const currentPRef = useRef(0);
  const rafRef = useRef(null);
  const heroInViewRef = useRef(true);
  const lastIsNightRef = useRef(false);

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)
      : false
  );
  const [isCoarsePointer, setIsCoarsePointer] = useState(() =>
    typeof window !== "undefined"
      ? Boolean(window.matchMedia?.("(pointer: coarse)")?.matches)
      : false
  );
  const [heroIsNight, setHeroIsNight] = useState(false);
  const [manualNight, setManualNight] = useState(false);

  // Dynamic example timestamps for the live-ticking timeline pills
  const exampleDeadlines = useMemo(() => {
    const now = Date.now();
    return {
      safe: new Date(now + 150 * 60000).toISOString(),
      urgent: new Date(now + 80 * 60000).toISOString(),
      critical: new Date(now + 25 * 60000).toISOString(),
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cp = window.matchMedia("(pointer: coarse)");
    const onRm = () => setReducedMotion(rm.matches);
    const onCp = () => setIsCoarsePointer(cp.matches);
    rm.addEventListener?.("change", onRm);
    cp.addEventListener?.("change", onCp);
    return () => {
      rm.removeEventListener?.("change", onRm);
      cp.removeEventListener?.("change", onCp);
    };
  }, []);

  const syncDiscreteState = (p, inViewOverride) => {
    const nextNight = p >= 0.5;
    const nextInView = typeof inViewOverride === "boolean" ? inViewOverride : heroInViewRef.current;
    if (nextNight !== lastIsNightRef.current || nextInView !== heroInViewRef.current) {
      lastIsNightRef.current = nextNight;
      heroInViewRef.current = nextInView;
      setHeroIsNight(nextNight);
      onHeroStateChange({ inView: nextInView, isNight: nextNight });
    }
  };

  // Scroll-linked hero animation (disabled under prefers-reduced-motion)
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const initialP = reducedMotion ? 0.35 : 0;
    targetPRef.current = initialP;
    currentPRef.current = initialP;
    sceneRef.current?.applyProgress(initialP);

    const computeNavInView = () => {
      if (!wrapperRef.current) return false;
      const rect = wrapperRef.current.getBoundingClientRect();
      return rect.bottom > window.innerHeight - 20 && rect.top <= 64;
    };

    const initialInView = computeNavInView();
    heroInViewRef.current = initialInView;
    lastIsNightRef.current = initialP >= 0.5;
    setHeroIsNight(initialP >= 0.5);
    onHeroStateChange({ inView: initialInView, isNight: initialP >= 0.5 });

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        if (!visible && rafRef.current) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        const navInView = visible && computeNavInView();
        syncDiscreteState(currentPRef.current, navInView);
        if (visible && !reducedMotion) {
          scheduleFrame();
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(wrapper);

    function step() {
      rafRef.current = null;
      if (!wrapperRef.current) return;
      const rect = wrapperRef.current.getBoundingClientRect();
      if (rect.bottom <= 0) return;
      const { next, settled } = dampProgress(currentPRef.current, targetPRef.current, 0.12, 0.001);
      currentPRef.current = next;
      sceneRef.current?.applyProgress(next);
      syncDiscreteState(next, computeNavInView());
      if (!settled) {
        rafRef.current = requestAnimationFrame(step);
      }
    }

    function scheduleFrame() {
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(step);
      }
    }

    if (reducedMotion) {
      const handleReducedScroll = () => {
        syncDiscreteState(currentPRef.current, computeNavInView());
      };
      window.addEventListener("scroll", handleReducedScroll, { passive: true });
      window.addEventListener("resize", handleReducedScroll, { passive: true });
      return () => {
        observer.disconnect();
        window.removeEventListener("scroll", handleReducedScroll);
        window.removeEventListener("resize", handleReducedScroll);
        if (rafRef.current) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        onHeroStateChange({ inView: false, isNight: false });
      };
    }

    const handleScroll = () => {
      if (!wrapperRef.current) return;
      const rect = wrapperRef.current.getBoundingClientRect();
      const scrolled = Math.max(0, -rect.top);
      targetPRef.current = computeScrollProgress(scrolled, rect.height, window.innerHeight);
      syncDiscreteState(currentPRef.current, computeNavInView());
      scheduleFrame();
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      onHeroStateChange({ inView: false, isNight: false });
    };
  }, [reducedMotion]);

  // Cross-fade between p = 0.1 and p = 1 over 400ms for reduced-motion / touch toggle
  const handleSceneToggle = () => {
    const nextNight = !manualNight;
    setManualNight(nextNight);
    const startP = currentPRef.current;
    const endP = nextNight ? 1 : 0.1;
    targetPRef.current = endP;

    const startTime = performance.now();
    const duration = 400;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const animateToggle = (now) => {
      const elapsed = Math.min((now - startTime) / duration, 1);
      const nextP = startP + (endP - startP) * elapsed;
      currentPRef.current = nextP;
      sceneRef.current?.applyProgress(nextP);
      syncDiscreteState(nextP);
      if (elapsed < 1) {
        rafRef.current = requestAnimationFrame(animateToggle);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(animateToggle);
  };

  const handleTeaserClaim = async (listingId) => {
    if (!currentUser) {
      toast.info("Sign in with a volunteer courier account to claim this pickup.");
      openAuthModal({
        role: "volunteer",
        tab: "quick",
        onLoginSuccess: async () => {
          try {
            await onAction(listingId, "claim");
            toast.success("Pickup claimed. Open the courier board to track progress.");
          } catch (err) {
            toast.error(err.message || "Could not claim this batch.");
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
            toast.success("Pickup claimed. Open the courier board to track progress.");
          } catch (err) {
            toast.error(err.message || "Could not claim this batch.");
          }
        },
      });
      return;
    }

    try {
      await onAction(listingId, "claim");
      toast.success("Pickup claimed. Open the courier board to track progress.");
    } catch (err) {
      toast.error(err.message || "Could not claim this batch.");
    }
  };

  const heroFg = heroIsNight ? HERO_TEXT_COLORS.night : HERO_TEXT_COLORS.day;
  const primaryBtnStyle = heroIsNight
    ? { backgroundColor: "#f9e1e7", color: "#22070f", borderColor: "transparent" }
    : { backgroundColor: "#3a1220", color: "#fbf4ef", borderColor: "transparent" };
  const secondaryBtnStyle = heroIsNight
    ? {
        backgroundColor: "rgba(28, 10, 16, 0.56)",
        color: "#f6ebee",
        borderColor: "rgba(246, 235, 238, 0.42)",
      }
    : {
        backgroundColor: "rgba(255, 255, 255, 0.80)",
        color: "#3a1220",
        borderColor: "rgba(58, 18, 32, 0.28)",
      };

  const teaserListings = availableListings.slice(0, 3);
  const initialSceneP = reducedMotion ? 0.35 : 0;

  return (
    <div>
      {/* PART 1 & 2: SCROLL-DRIVEN SUNRISE-TO-NIGHT HERO */}
      <section
        ref={wrapperRef}
        id="home"
        aria-label="FoodBridge introduction"
        className={`-mt-16 relative ${reducedMotion ? "h-[100svh] min-h-[580px]" : "fb-hero-wrapper"}`}
      >
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
          <HeroScene ref={sceneRef} initialP={initialSceneP} />

          {/* Centered hero copy (~7% below navbar) */}
          <div className="absolute inset-x-0 top-[calc(64px+5%)] sm:top-[calc(64px+7%)] z-10 px-4 sm:px-6">
            <div className="max-w-2xl mx-auto text-center space-y-4">
              <h1
                className="font-display text-[28px] sm:text-[40px] font-bold tracking-tight leading-[1.14] transition-colors duration-400"
                style={{ color: heroFg }}
              >
                Turn surplus kitchen meals into verified community deliveries
              </h1>

              <p
                className="text-sm sm:text-base leading-relaxed max-w-[60ch] mx-auto transition-colors duration-400"
                style={{ color: heroFg }}
              >
                Campus dining halls, canteens, and restaurants matched with volunteer couriers and shelters before food-safety windows expire.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Link
                  to="/donate"
                  style={primaryBtnStyle}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-[8px] border text-sm font-semibold transition-colors duration-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link-and-focus)]"
                >
                  <span>Donate surplus food</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <Link
                  to="/courier"
                  style={secondaryBtnStyle}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-[8px] border text-sm font-semibold backdrop-blur-xs transition-colors duration-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link-and-focus)]"
                >
                  <Truck className="w-4 h-4" aria-hidden="true" />
                  <span>View volunteer board</span>
                </Link>
              </div>

              <p
                className="text-xs font-medium tracking-wide pt-1 transition-colors duration-400"
                style={{ color: heroFg }}
              >
                Zero Hunger | Responsible Consumption
              </p>

              {(reducedMotion || isCoarsePointer) && (
                <div className="pt-1">
                  <button
                    type="button"
                    aria-pressed={manualNight}
                    onClick={handleSceneToggle}
                    style={secondaryBtnStyle}
                    className="inline-flex items-center px-3 py-1.5 rounded-[8px] border text-xs font-semibold backdrop-blur-xs cursor-pointer transition-colors duration-400"
                  >
                    {manualNight ? "Switch to day" : "Switch to night"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bottom fade into active section surface */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 sm:h-32 z-10"
            style={{ background: "linear-gradient(to bottom, transparent, var(--surface))" }}
          />
        </div>
      </section>

      {/* a. IMPACT STRIP */}
      <section className="bg-[var(--surface)] border-y border-[var(--border)] py-16 md:py-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <LandingHeroStats totalDivertedMeals={totalDivertedMeals} />
          </RevealSection>
        </div>
      </section>

      {/* b. HOW IT WORKS (HORIZONTAL 3-STEP TIMELINE + EXAMPLE PILLS) */}
      <section id="how-it-works" className="bg-[var(--highlight-tint)] border-b border-[var(--border)] py-16 md:py-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <RevealSection className="space-y-2 max-w-[62ch]">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
              How it works
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Three verified stages move edible surplus food from closing kitchens to community shelters within safe holding windows.
            </p>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "1",
                title: "Post surplus batch",
                desc: "Dining staff enter food descriptions, portion count, dock coordinates, and holding deadline.",
              },
              {
                step: "2",
                title: "Claim and transport",
                desc: "A shelter confirms drop-off and a volunteer courier claims and delivers the batch.",
              },
              {
                step: "3",
                title: "Confirm and record",
                desc: "Shelter receipt logs verified meals and waste diversion to the public ledger.",
              },
            ].map((item, idx) => (
              <RevealSection key={item.step} delayMs={idx * 70}>
                <div className="fb-card p-6 h-full space-y-3 bg-[var(--surface)]">
                  <div className="w-8 h-8 rounded-[8px] bg-[var(--primary-button)] text-[var(--text-on-primary)] font-semibold text-sm flex items-center justify-center">
                    {item.step}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[var(--text)]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </RevealSection>
            ))}
          </div>

          <RevealSection delayMs={150}>
            <div className="fb-card p-5 bg-[var(--surface)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text)]">
                <Clock className="w-4 h-4 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
                <span>Example timers shown on active batches:</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <ExpiryBadge expiresAt={exampleDeadlines.safe} />
                <ExpiryBadge expiresAt={exampleDeadlines.urgent} />
                <ExpiryBadge expiresAt={exampleDeadlines.critical} />
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* c. WHO IT'S FOR */}
      <section id="roles" className="bg-[var(--background)] border-b border-[var(--border)] py-16 md:py-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <RevealSection className="space-y-2 max-w-[60ch]">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
              Who it&apos;s for
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Dedicated boards keep posting, dispatch, and shelter receipt clear for every participant.
            </p>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Utensils,
                title: "Kitchens",
                desc: "Campus dining halls, canteens, and restaurants post portion estimates and pickup pins in under a minute.",
                to: "/donate",
                cta: "Open donor hub",
              },
              {
                icon: Truck,
                title: "Couriers",
                desc: "Student and local volunteers claim short-distance routes and update pickup and drop-off milestones.",
                to: "/courier",
                cta: "View courier board",
              },
              {
                icon: Building2,
                title: "Shelters",
                desc: "Community shelters accept open batches, assign drop-off pins, and confirm incoming meal counts.",
                to: "/ngo",
                cta: "Access shelter hub",
              },
            ].map((card, idx) => (
              <RevealSection key={card.title} delayMs={idx * 70}>
                <div className="fb-card fb-card--interactive p-6 h-full flex flex-col justify-between space-y-6 bg-[var(--surface)]">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-[8px] bg-[var(--highlight-tint)] text-[var(--link-and-focus)] flex items-center justify-center">
                      <card.icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[var(--text)]">
                      {card.title}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                  <Link
                    to={card.to}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--link-and-focus)] hover:underline"
                  >
                    <span>{card.cta}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* d. LIVE BOARD */}
      <section id="live-surplus" className="bg-[var(--surface)] border-b border-[var(--border)] py-16 md:py-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <RevealSection className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
                Live board
              </h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-[65ch]">
                Active surplus listings currently awaiting volunteer pickup.
              </p>
            </div>
            <Button to="/courier" variant="secondary" size="sm">
              <span>Full courier board</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Button>
          </RevealSection>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6" aria-busy="true">
              {[1, 2, 3].map((idx) => (
                <div key={idx} className="fb-card p-6 space-y-3 animate-pulse bg-[var(--background)]">
                  <div className="h-5 w-2/3 bg-[var(--secondary-soft)] rounded-[8px]" />
                  <div className="h-4 w-24 bg-[var(--secondary-soft)] rounded-[8px]" />
                  <div className="h-3 w-full bg-[var(--secondary-soft)] rounded-[8px]" />
                </div>
              ))}
            </div>
          ) : teaserListings.length === 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 rounded-[12px] bg-[var(--background)] border border-[var(--border)] text-sm">
              <span className="text-[var(--text-secondary)]">
                No active surplus listings right now.
              </span>
              <Link
                to="/donate"
                className="font-semibold text-[var(--link-and-focus)] hover:underline inline-flex items-center gap-1"
              >
                <span>Post a surplus batch</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {teaserListings.map((listing, idx) => {
                const expiresAt = listing.expiresAt || listing.expires_at || listing.safe_until;
                const pickupDisplay =
                  listing.pickupShortLabel || listing.pickupAddress || listing.pickup_address || "Pickup dock";
                return (
                  <RevealSection key={listing.id} delayMs={idx * 70}>
                    <div className="fb-card fb-card--interactive p-5 h-full flex flex-col justify-between bg-[var(--background)] space-y-4">
                      <div className="space-y-3">
                        <h3 className="font-display text-lg font-semibold text-[var(--text)] leading-snug">
                          {listing.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-[var(--surface)] text-xs font-semibold text-[var(--text)] border border-[var(--border)]">
                            <Utensils className="w-3.5 h-3.5 text-[var(--link-and-focus)]" aria-hidden="true" />
                            <span>{listing.meals} servings</span>
                          </span>
                          {expiresAt && <ExpiryBadge expiresAt={expiresAt} />}
                        </div>
                        <div className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
                          <span className="truncate">{pickupDisplay}</span>
                        </div>
                      </div>

                      <Button
                        variant="primary"
                        size="sm"
                        className="w-full"
                        onClick={() => handleTeaserClaim(listing.id)}
                      >
                        <span>Claim pickup</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </RevealSection>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* e. IMPACT CALCULATOR */}
      <section id="impact" className="bg-[var(--highlight-tint)] border-b border-[var(--border)] py-16 md:py-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <LandingImpactCalculator />
          </RevealSection>
        </div>
      </section>

      {/* f. TRUST & GOVERNANCE */}
      <section id="trust" className="bg-[var(--background)] border-b border-[var(--border)] py-16 md:py-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <RevealSection className="space-y-2 max-w-[60ch]">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
              Accountable food handoffs
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Safety windows, verified handoffs, and field weigh-ins keep the ledger trustworthy.
            </p>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Clock,
                title: "Safe-until enforcement",
                desc: "Donors set holding windows at post time; overdue batches expire automatically before dispatch.",
              },
              {
                icon: ShieldCheck,
                title: "Verified handoffs",
                desc: "Each pickup requires courier milestone updates and final shelter confirmation.",
              },
              {
                icon: CheckCircle2,
                title: "Public audit ledger",
                desc: "Completed deliveries and canteen weigh-in audits are published on the impact ledger.",
                linkTo: "/impact",
                linkLabel: "Inspect impact ledger",
              },
            ].map((item, idx) => (
              <RevealSection key={item.title} delayMs={idx * 70}>
                <div className="fb-card p-6 h-full space-y-3 bg-[var(--surface)]">
                  <div className="w-10 h-10 rounded-[8px] bg-[var(--highlight-tint)] text-[var(--link-and-focus)] flex items-center justify-center">
                    <item.icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[var(--text)]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.desc}
                  </p>
                  {item.linkTo && (
                    <Link
                      to={item.linkTo}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--link-and-focus)] hover:underline pt-1"
                    >
                      <span>{item.linkLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* g. LIGHT YOUR LANTERN TEASER */}
      <section className="bg-[var(--surface)] border-b border-[var(--border)] py-16 md:py-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection className="fb-card p-6 sm:p-8 bg-[var(--background)] flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-[60ch]">
              <div className="flex flex-wrap items-center gap-2">
                {LANTERN_TEASER_VARS.map((l) => (
                  <MiniLantern key={l.name} cssVar={l.cssVar} />
                ))}
              </div>
              <h2 className="font-display text-2xl font-bold text-[var(--text)]">
                Light your lantern
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Verified donors, volunteer couriers, and shelters can claim a downloadable recognition certificate and badge.
              </p>
            </div>
            <Button to="/recognition" variant="primary" size="md" className="shrink-0">
              <Flame className="w-4 h-4" aria-hidden="true" />
              <span>Claim recognition</span>
            </Button>
          </RevealSection>
        </div>
      </section>

      {/* h. CLOSING CTA BAND */}
      <section className="bg-[var(--highlight-tint)] py-16 md:py-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection className="text-center max-w-[58ch] mx-auto space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
              Ready to coordinate local food rescue?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Post a surplus kitchen batch or check open courier pickups nearby.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Button to="/donate" variant="primary" size="lg">
                <span>Donate surplus food</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
              <Button to="/courier" variant="secondary" size="lg">
                <Truck className="w-4 h-4" aria-hidden="true" />
                <span>View volunteer board</span>
              </Button>
            </div>
          </RevealSection>
        </div>
      </section>
    </div>
  );
}

export default LandingView;
