import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  User,
  LogOut,
  LogIn,
  RefreshCw,
  HeartHandshake,
  Truck,
  Building2,
  BarChart3,
  ChevronDown,
  Sparkles,
  Home,
  MapPin,
  Compass,
  Layers,
  Flame,
  Moon,
  Sun,
} from "lucide-react";
import { Logo } from "./Logo";
import { useTheme } from "../context/ThemeContext";

export function Navbar({
  currentUser,
  activeRole,
  onSelectRole,
  onOpenAuth,
  onLogout,
  onRefresh,
  activeListingsCount = 0,
  isDemoMode = false,
  healthInfo = null,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    function handleOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    function handleEsc(e) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    if (menuOpen) {
      document.addEventListener("mousedown", handleOutside);
      window.addEventListener("keydown", handleEsc);
    }
    const badgeText = healthInfo?.version
    ? `v${healthInfo.version} ${isDemoMode ? "Demo" : healthInfo.mode === "demo" ? "Demo" : "Live"}`
    : isDemoMode
    ? "Offline Demo"
    : null;

  return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [menuOpen]);

  const handleNavClick = (target) => {
    setMenuOpen(false);
    if (target.startsWith("/#")) {
      const hash = target.slice(1);
      if (location.pathname !== "/") {
        navigate(`/${hash}`);
      } else {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }
    navigate(target);
  };

  const navItems = [
    { label: "Home", target: "/", icon: Home },
    { label: "Live Rescues", target: "/#live-surplus", icon: MapPin },
    { label: "How It Works", target: "/#how-it-works", icon: Compass },
    { label: "Portals", target: "/#roles", icon: Layers },
    { label: "Donate Food", target: "/donate", icon: HeartHandshake },
    { label: "Delivery Partner", target: "/courier", icon: Truck },
    { label: "NGO Shelter Hub", target: "/ngo", icon: Building2 },
    { label: "Impact & Audits", target: "/impact", icon: BarChart3 },
    { label: "Light Your Lantern", target: "/#light-your-lantern", icon: Flame },
  ];

  const roles = [
    { key: "donor", label: "Donor / Canteen", desc: "List surplus food" },
    { key: "volunteer", label: "Volunteer", desc: "Rescue and deliver meals" },
    { key: "ngo", label: "NGO / Shelter", desc: "Confirm meal distribution" },
  ];

  const badgeText = healthInfo?.version
    ? `v${healthInfo.version} ${isDemoMode ? "Demo" : healthInfo.mode === "demo" ? "Demo" : "Live"}`
    : isDemoMode
    ? "Offline Demo"
    : null;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#1F3326] focus:text-white focus:rounded-lg focus:shadow-xl focus:font-bold focus:outline-none"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 px-3 sm:px-6 lg:px-8 pt-3 pb-2 pointer-events-none">
        <div className="max-w-7xl mx-auto rounded-full bg-[var(--color-bg-surface)]/95 backdrop-blur-md border border-[var(--color-border)] shadow-[var(--shadow-warm-md)] px-3 sm:px-5 h-16 flex items-center justify-between gap-2 sm:gap-3 pointer-events-auto">
          {/* Left: Brand Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="FoodBridge Homepage">
            <Logo className="w-9 h-9 sm:w-10 sm:h-10" showText={true} badgeText={badgeText} />
          </Link>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {/* Active Rescues Status Pill */}
            <Link
              to="/#live-surplus"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("/#live-surplus");
              }}
              className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-bg-subtle)] border border-[var(--color-border)] text-xs font-bold font-['Quicksand'] text-[var(--color-forest-text)] hover:border-[var(--color-leaf-green)] transition-colors"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  activeListingsCount > 0 ? "bg-emerald-500 animate-pulse" : "bg-[var(--color-tomato-orange)]"
                }`}
              />
              <span>{activeListingsCount} Active Rescues Near You</span>
            </Link>

            {isDemoMode && (
              <span
                title="Operating with offline local cache"
                className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300"
              >
                <Sparkles className="w-3 h-3 text-amber-600" />
                <span>Offline Demo</span>
              </span>
            )}

            {/* Refresh Action */}
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                title="Refresh listings"
                aria-label="Refresh listings"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-forest-text)] hover:bg-[var(--color-bg-subtle)] border border-[var(--color-border)] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}

            {/* Dark / Light Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="fb-button-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--color-bg-subtle)] hover:bg-[var(--color-border)]/50 border border-[var(--color-border)] text-xs font-bold font-['Quicksand'] text-[var(--color-forest-text)] cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-[var(--color-mustard)]" /> : <Moon className="w-3.5 h-3.5 text-[var(--color-leaf-green)]" />}
              <span>{isDark ? "Light" : "Dark"}</span>
            </button>

            {/* Profile & Navigation Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Open profile and navigation"
                className="fb-button-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-subtle)] border border-[var(--color-border)] text-xs font-bold font-['Quicksand'] text-[var(--color-forest-text)] cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-[var(--color-leaf-green)]" />
                <span className="hidden sm:inline max-w-[110px] truncate">
                  {currentUser ? currentUser.name : "Profile"}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 opacity-70 transition-transform ${menuOpen ? "rotate-180" : ""}`} />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2.5 w-64 rounded-[var(--radius-lg)] bg-[var(--color-bg-surface)] border border-[var(--color-border)] shadow-[var(--shadow-warm-lg)] py-2 z-50"
                >
                  {/* Navigation Links */}
                  <div className="px-2 space-y-0.5">
                    {navItems.map((item) => {
                      const isActive =
                        item.target === "/"
                          ? location.pathname === "/" && !location.hash
                          : location.pathname === item.target;
                      const badgeText = healthInfo?.version
    ? `v${healthInfo.version} ${isDemoMode ? "Demo" : healthInfo.mode === "demo" ? "Demo" : "Live"}`
    : isDemoMode
    ? "Offline Demo"
    : null;

  return (
                        <button
                          key={item.label}
                          type="button"
                          role="menuitem"
                          onClick={() => handleNavClick(item.target)}
                          className={`w-full text-left px-3 py-2 rounded-[var(--radius-sm)] text-xs font-semibold font-['Inter'] flex items-center gap-2.5 transition-colors cursor-pointer ${
                            isActive
                              ? "bg-[var(--color-leaf-green-alpha)] text-[var(--color-leaf-green)] font-bold"
                              : "text-[var(--color-forest-text)] hover:bg-[var(--color-bg-subtle)]"
                          }`}
                        >
                          <item.icon className="w-4 h-4 opacity-80 shrink-0" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Role Switcher */}
                  <div className="mt-2 pt-2 border-t border-[var(--color-border)] px-2">
                    <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-light)] font-['Quicksand']">
                      Active Role
                    </div>
                    <div className="space-y-0.5">
                      {roles.map((r) => (
                        <button
                          key={r.key}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onSelectRole(r.key);
                            setMenuOpen(false);
                          }}
                          className={`w-full text-left px-3 py-1.5 rounded-[var(--radius-sm)] text-xs flex flex-col transition-colors cursor-pointer ${
                            activeRole === r.key
                              ? "bg-[var(--color-leaf-green-alpha)] text-[var(--color-leaf-green)] font-bold"
                              : "text-[var(--color-forest-text)] hover:bg-[var(--color-bg-subtle)]"
                          }`}
                        >
                          <span>{r.label}</span>
                          <span className="text-[10px] text-[var(--color-text-muted)] font-normal">{r.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Auth Section */}
                  <div className="mt-2 pt-2 border-t border-[var(--color-border)] px-2">
                    {currentUser ? (
                      <div className="space-y-1">
                        <div className="px-3 py-1 text-[11px] text-[var(--color-text-muted)] truncate">
                          Signed in as <strong className="text-[var(--color-forest-text)]">{currentUser.name}</strong> ({currentUser.role})
                        </div>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            onLogout();
                          }}
                          className="w-full text-left px-3 py-2 rounded-[var(--radius-sm)] text-xs font-bold text-rose-600 hover:bg-rose-500/10 flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign out</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          onOpenAuth();
                        }}
                        className="w-full text-left px-3 py-2 rounded-[var(--radius-sm)] text-xs font-bold text-[var(--color-leaf-green)] hover:bg-[var(--color-leaf-green-alpha)] flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>Sign in</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
