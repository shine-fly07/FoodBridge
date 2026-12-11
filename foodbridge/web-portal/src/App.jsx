import React, { useState, useEffect, useCallback } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AlertCircle, X } from "lucide-react";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { AuthModal } from "./components/AuthModal";
import { ToastProvider, useToast } from "./components/ui/Toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { useListings } from "./hooks/useListings";
import { subscribeDemoMode, checkBackendHealth } from "./services/api";
import { Loader } from "./components/ui/Loader";

import { LandingView } from "./views/LandingView";
const DonateView = React.lazy(() => import("./views/DonateView").then((m) => ({ default: m.DonateView })));
const CourierView = React.lazy(() => import("./views/CourierView").then((m) => ({ default: m.CourierView })));
const NgoView = React.lazy(() => import("./views/NgoView").then((m) => ({ default: m.NgoView })));
const ImpactView = React.lazy(() => import("./views/ImpactView").then((m) => ({ default: m.ImpactView })));
const RecognitionView = React.lazy(() => import("./views/RecognitionView").then((m) => ({ default: m.RecognitionView })));
const NotFoundView = React.lazy(() => import("./views/NotFoundView").then((m) => ({ default: m.NotFoundView })));

function ScrollHandler() {
  const location = useLocation();

  useEffect(() => {
    const titles = {
      "/": "FoodBridge — Surplus Food Rescue Platform",
      "/donate": "Donate Surplus Food — FoodBridge",
      "/courier": "Courier Dispatch Board — FoodBridge",
      "/ngo": "NGO Shelter Hub — FoodBridge",
      "/impact": "Quantified Impact & Audits — FoodBridge",
      "/recognition": "Community Recognition — FoodBridge",
    };
    document.title = titles[location.pathname] || "Page Not Found — FoodBridge";

    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth" });
        }, 80);
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  return null;
}

function MainAppContent() {
<<<<<<< HEAD
  const { currentUser, activeRole, setActiveRole, authModalOpen, authModalOptions, openAuthModal, closeAuthModal, logout } = useAuth();
  const { listings, loading, refresh, addListing, accept, claim, collect, deliver, confirmDelivery, cancel, totalDivertedMeals, availableListings } = useListings();
=======
  const location = useLocation();
  const { currentUser, isAuthenticated, activeRole, setActiveRole, authModalOpen, authModalOptions, openAuthModal, closeAuthModal, logout } = useAuth();
  const {
    listings,
    loading: listingsLoading,
    refresh,
    addListing,
    acceptNgo,
    claim,
    arrive,
    collect,
    startDelivery,
    arriveDropoff,
    deliver,
    distribute,
    cancel,
    totalDivertedMeals,
    availableListings,
  } = useListings();
  const toast = useToast();
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff

  const [apiUnreachable, setApiUnreachable] = useState(false);
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const [heroState, setHeroState] = useState({ inView: location.pathname === "/", isNight: false });

  const handleHeroStateChange = useCallback((next) => {
    setHeroState((prev) =>
      prev.inView === next.inView && prev.isNight === next.isNight ? prev : next
    );
  }, []);

  const dataRoutes = new Set(["/", "/donate", "/courier", "/ngo", "/impact", "/recognition"]);
  const needsData = dataRoutes.has(location.pathname);

  useEffect(() => {
    checkBackendHealth().then((info) => {
      setApiUnreachable(!info);
    });
    return subscribeDemoMode((active) => {
      if (active) setApiUnreachable(true);
    });
  }, []);

  const executeProtectedAction = async (requiredRole, actionFn) => {
    if (!isAuthenticated || !currentUser || (requiredRole && currentUser.role !== requiredRole)) {
      const roleLabel = requiredRole === "volunteer" ? "Volunteer" : requiredRole === "ngo" ? "NGO" : "Donor";
      toast.info(`Sign in with a ${roleLabel} account to continue.`);
      return new Promise((resolve, reject) => {
        openAuthModal({
          role: requiredRole || activeRole || "donor",
          tab: "quick",
          onLoginSuccess: async (loggedInUser) => {
            if (requiredRole && loggedInUser?.role !== requiredRole) {
              toast.error(`This action requires a ${roleLabel} account.`);
              reject(new Error(`Requires ${requiredRole} role`));
              return;
            }
            try {
              const res = await actionFn();
              resolve(res);
            } catch (err) {
              reject(err);
            }
          },
          onCancel: () => reject(new Error("Authentication cancelled")),
        });
      });
    }
    return actionFn();
  };

<<<<<<< HEAD
  const handleAction = async (id, actionType, details) => {
    if (actionType === "accept") return accept(id, details?.dropoffAddress);
    if (actionType === "claim") return claim(id);
    if (actionType === "collect") return collect(id);
    if (actionType === "deliver") return deliver(id);
    if (actionType === "confirm-delivery") return confirmDelivery(id);
    if (actionType === "cancel") return cancel(id);
=======
  const handlePostListing = async (formData) => {
    return executeProtectedAction("donor", () => addListing(formData));
  };

  const handleAction = async (id, actionType, payload) => {
    if (actionType === "accept-ngo") return executeProtectedAction("ngo", () => acceptNgo(id, payload));
    if (actionType === "claim") return executeProtectedAction("volunteer", () => claim(id));
    if (actionType === "arrive") return executeProtectedAction("volunteer", () => arrive(id));
    if (actionType === "collect") return executeProtectedAction("volunteer", () => collect(id));
    if (actionType === "start-delivery") return executeProtectedAction("volunteer", () => startDelivery(id));
    if (actionType === "arrive-dropoff") return executeProtectedAction("volunteer", () => arriveDropoff(id));
    if (actionType === "deliver") return executeProtectedAction("volunteer", () => deliver(id));
    if (actionType === "distribute") return executeProtectedAction("ngo", () => distribute(id));
    if (actionType === "cancel") return executeProtectedAction("donor", () => cancel(id));
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
  };

  return (
    <div className="flex flex-col min-h-screen bg-[var(--background)] text-[var(--text)]">
      <ScrollHandler />

      <Navbar
        currentUser={currentUser}
        activeRole={activeRole}
        onSelectRole={setActiveRole}
        onOpenAuth={openAuthModal}
        onLogout={logout}
        onRefresh={refresh}
        activeListingsCount={availableListings.length}
        heroInView={heroState.inView}
        heroIsNight={heroState.isNight}
      />

      {apiUnreachable && !noticeDismissed && needsData && (
        <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 relative z-20">
          <div
            role="status"
            className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-[8px] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] text-xs text-[var(--status-warning-text)]"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>API server is unreachable. Live listings and database updates may be unavailable until reconnected.</span>
            </div>
            <button
              type="button"
              onClick={() => setNoticeDismissed(true)}
              aria-label="Dismiss API status notice"
              className="p-1 rounded-[6px] hover:bg-[var(--surface)]/40 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <main id="main-content" className="flex-1">
        <div key={location.pathname} className="page-enter">
          <React.Suspense fallback={<Loader text="Loading view..." className="py-16" />}>
            <Routes>
              <Route
                path="/"
                element={
                  <LandingView
                    totalDivertedMeals={totalDivertedMeals}
                    availableListings={availableListings}
                    loading={listingsLoading}
                    onAction={handleAction}
                    onHeroStateChange={handleHeroStateChange}
                  />
                }
              />
              <Route
                path="/donate"
                element={
                  <DonateView
                    listings={listings}
                    loading={listingsLoading}
                    onPostListing={handlePostListing}
                    onAction={handleAction}
                  />
                }
              />
              <Route
                path="/courier"
                element={
                  <CourierView
                    listings={listings}
                    loading={listingsLoading}
                    onAction={handleAction}
                  />
                }
              />
              <Route
                path="/ngo"
                element={
                  <NgoView
                    listings={listings}
                    loading={listingsLoading}
                    onAction={handleAction}
                  />
                }
              />
              <Route path="/impact" element={<ImpactView />} />
              <Route path="/recognition" element={<RecognitionView listings={listings} />} />

              {/* Redirect legacy routes to Recognition */}
              <Route path="/portal" element={<Navigate to="/recognition" replace />} />
              <Route path="/portal/:role" element={<Navigate to="/recognition" replace />} />
              <Route path="/game" element={<Navigate to="/recognition" replace />} />

              <Route path="*" element={<NotFoundView />} />
            </Routes>
          </React.Suspense>
        </div>
      </main>

      <Footer />

      <AuthModal isOpen={authModalOpen} onClose={closeAuthModal} options={authModalOptions} />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <MainAppContent />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
