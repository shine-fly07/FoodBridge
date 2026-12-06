import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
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
const NotFoundView = React.lazy(() => import("./views/NotFoundView").then((m) => ({ default: m.NotFoundView })));

function ScrollHandler() {
  const location = useLocation();

  useEffect(() => {
    const titles = {
      "/": "FoodBridge — Surplus Food Rescue Platform",
      "/donate": "Donate Surplus Food — FoodBridge",
      "/courier": "Delivery Partner Dispatch Board — FoodBridge",
      "/ngo": "NGO Shelter Hub — FoodBridge",
      "/impact": "Quantified Impact & Audits — FoodBridge",
    };
    document.title = titles[location.pathname] || "FoodBridge";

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
  const location = useLocation();
  const { currentUser, isAuthenticated, activeRole, setActiveRole, authModalOpen, authModalOptions, openAuthModal, closeAuthModal, logout } = useAuth();
  const {
    listings,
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

  const [isDemoMode, setIsDemoMode] = useState(false);
  const [healthInfo, setHealthInfo] = useState(null);

  useEffect(() => {
    checkBackendHealth().then((info) => {
      if (info) setHealthInfo(info);
    });
    return subscribeDemoMode((active) => {
      setIsDemoMode(active);
    });
  }, []);

  const executeProtectedAction = async (requiredRole, actionFn) => {
    if (!isAuthenticated || !currentUser || (requiredRole && currentUser.role !== requiredRole)) {
      const roleLabel = requiredRole === "volunteer" ? "Volunteer" : requiredRole === "ngo" ? "NGO" : "Donor";
      toast.info(`Please sign in as a ${roleLabel} to continue.`);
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
  };

  return (
    <div className="flex flex-col min-h-screen bg-[var(--color-bg-cream)] text-[var(--color-forest-text)]">
      <ScrollHandler />

      <Navbar
        currentUser={currentUser}
        activeRole={activeRole}
        onSelectRole={setActiveRole}
        onOpenAuth={openAuthModal}
        onLogout={logout}
        onRefresh={refresh}
        activeListingsCount={availableListings.length}
        isDemoMode={isDemoMode}
        healthInfo={healthInfo}
      />

      <main id="main-content" className="flex-1 pb-12">
        <div key={location.pathname} className="page-enter">
          <React.Suspense fallback={<Loader text="Loading FoodBridge view..." className="py-20" />}>
            <Routes>
              <Route
                path="/"
                element={
                  <LandingView
                    totalDivertedMeals={totalDivertedMeals}
                    activeListingsCount={availableListings.length}
                    listings={listings}
                    availableListings={availableListings}
                    onAction={handleAction}
                  />
                }
              />
              <Route
                path="/donate"
                element={
                  <DonateView
                    listings={listings}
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
                    onAction={handleAction}
                  />
                }
              />
              <Route
                path="/ngo"
                element={
                  <NgoView
                    listings={listings}
                    onAction={handleAction}
                  />
                }
              />
              <Route path="/impact" element={<ImpactView />} />

              {/* Redirects matching live site */}
              <Route path="/portal" element={<Navigate to="/#light-your-lantern" replace />} />
              <Route path="/portal/:role" element={<Navigate to="/#light-your-lantern" replace />} />
              <Route path="/game" element={<Navigate to="/#light-your-lantern" replace />} />
              <Route path="/login" element={<Navigate to="/#light-your-lantern" replace />} />
              <Route path="/signup" element={<Navigate to="/#light-your-lantern" replace />} />
              <Route path="/lantern-preview" element={<Navigate to="/#light-your-lantern" replace />} />
              <Route path="/portal.html" element={<Navigate to="/#light-your-lantern" replace />} />
              <Route path="/app.html" element={<Navigate to="/#light-your-lantern" replace />} />
              <Route path="/courier.html" element={<Navigate to="/courier" replace />} />
              <Route path="/donate.html" element={<Navigate to="/donate" replace />} />
              <Route path="/ngo-hub.html" element={<Navigate to="/ngo" replace />} />
              <Route path="/landing.html" element={<Navigate to="/" replace />} />
              <Route path="/index.html" element={<Navigate to="/" replace />} />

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
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <MainAppContent />
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
export default App;
