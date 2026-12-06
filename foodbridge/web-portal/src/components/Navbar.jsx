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
import { HERO_TEXT_COLORS } from "./hero/heroSceneMath";

export function Navbar({
  currentUser,
  activeRole,
  onSelectRole,
  onOpenAuth,
  onLogout,
  onRefresh,
  activeListingsCount = 0,
  heroInView = false,
  heroIsNight = false,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  const isLanding = location.pathname === "/";
  const overHero = isLanding && heroInView;
  const heroFg = heroIsNight ? HERO_TEXT_COLORS.night : HERO_TEXT_COLORS.day;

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
    { label: "Live rescues", target: "/#live-surplus", icon: MapPin },
    { label: "How it works", target: "/#how-it-works", icon: Compass },
    { label: "Who it's for", target: "/#roles", icon: Layers },
    { label: "Donate food", target: "/donate", icon: HeartHandshake },
    { label: "Delivery partner", target: "/courier", icon: Truck },
    { label: "Shelter hub", target: "/ngo", icon: Building2 },
    { label: "Impact and audits", target: "/impact", icon: BarChart3 },
    { label: "Recognition", target: "/recognition", icon: Flame },
  ];

  const roles = [
    { key: "donor", label: "Donor or canteen", desc: "Post surplus batches" },
    { key: "volunteer", label: "Volunteer courier", desc: "Claim and deliver meals" },
    { key: "ngo", label: "NGO or shelter", desc: "Confirm meal receipt" },
  ];

  const controlStyle = overHero
    ? {
        backgroundColor: heroIsNight ? "rgba(28, 10, 16, 0.58)" : "rgba(255, 255, 255, 0.78)",
        borderColor: heroIsNight ? "rgba(246, 235, 238, 0.34)" : "rgba(58, 18, 32, 0.28)",
        color: heroFg,
      }
    : undefined;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--primary-button)] focus:text-[var(--text-on-primary)] focus:rounded-[8px] focus:font-semibold focus:outline-none"
      >
        Skip to main content
      </a>

      <header
        className={`sticky top-0 z-40 transition-colors duration-400 ${
          overHero
            ? "bg-transparent border-b border-transparent"
            : "bg-[var(--surface)]/95 backdrop-blur-md border-b border-[var(--border)]"
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center shrink-0 rounded-[8px]" aria-label="FoodBridge homepage">
            <Logo
              className="w-9 h-9"
              showText={true}
              heroTextColor={overHero ? heroFg : null}
              heroSubtextColor={overHero ? heroFg : null}
            />
          </Link>

          <div className="flex items-center gap-2">
            {activeListingsCount > 0 && (
              <Link
                to="/#live-surplus"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick("/#live-surplus");
                }}
                style={controlStyle}
                className={`hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-[8px] border text-xs font-medium transition-colors duration-400 ${
                  overHero
                    ? "backdrop-blur-xs hover:opacity-90"
                    : "bg-[var(--secondary-soft)] border-[var(--border)] text-[var(--text-on-secondary)] hover:bg-[var(--secondary-soft-hover)]"
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: overHero ? heroFg : "var(--link-and-focus)" }}
                  aria-hidden="true"
                />
                <span>{activeListingsCount} active listings</span>
              </Link>
            )}

            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                title="Refresh listings"
                aria-label="Refresh listings"
                style={controlStyle}
                className={`w-9 h-9 rounded-[8px] flex items-center justify-center border transition-colors duration-400 cursor-pointer ${
                  overHero
                    ? "backdrop-blur-xs hover:opacity-90"
                    : "text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--highlight-tint)] border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              style={controlStyle}
              className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-[8px] border text-xs font-medium transition-colors duration-400 cursor-pointer ${
                overHero
                  ? "backdrop-blur-xs hover:opacity-90"
                  : "bg-[var(--surface)] hover:bg-[var(--highlight-tint)] border-[var(--border)] text-[var(--text)]"
              }`}
            >
              {isDark ? (
                <Sun
                  className="w-3.5 h-3.5"
                  style={{ color: overHero ? heroFg : "var(--link-and-focus)" }}
                  aria-hidden="true"
                />
              ) : (
                <Moon
                  className="w-3.5 h-3.5"
                  style={{ color: overHero ? heroFg : "var(--link-and-focus)" }}
                  aria-hidden="true"
                />
              )}
              <span>{isDark ? "Light" : "Dark"}</span>
            </button>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Open profile and navigation"
                style={controlStyle}
                className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-[8px] border text-xs font-semibold transition-colors duration-400 cursor-pointer ${
                  overHero
                    ? "backdrop-blur-xs hover:opacity-90"
                    : "bg-[var(--surface)] hover:bg-[var(--highlight-tint)] border-[var(--border)] text-[var(--text)]"
                }`}
              >
                <User
                  className="w-3.5 h-3.5"
                  style={{ color: overHero ? heroFg : "var(--link-and-focus)" }}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline max-w-[120px] truncate">
                  {currentUser ? currentUser.name : "Menu"}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${menuOpen ? "rotate-180" : ""}`}
                  style={{ color: overHero ? heroFg : "var(--text-secondary)" }}
                  aria-hidden="true"
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-subtle)] py-2 z-50"
                >
                  <div className="px-2 space-y-0.5">
                    {navItems.map((item) => {
                      const isActive =
                        item.target === "/"
                          ? location.pathname === "/" && !location.hash
                          : location.pathname === item.target;

                      return (
                        <button
                          key={item.label}
                          type="button"
                          role="menuitem"
                          onClick={() => handleNavClick(item.target)}
                          className={`w-full text-left px-3 py-2 rounded-[8px] text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                            isActive
                              ? "bg-[var(--highlight-tint)] text-[var(--link-and-focus)] font-semibold"
                              : "text-[var(--text)] hover:bg-[var(--highlight-tint)]"
                          }`}
                        >
                          <item.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {!isLanding && (
                    <div className="mt-2 pt-2 border-t border-[var(--border)] px-2">
                      <div className="px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]">
                        Active role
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
                            className={`w-full text-left px-3 py-1.5 rounded-[8px] text-xs flex flex-col transition-colors cursor-pointer ${
                              activeRole === r.key
                                ? "bg-[var(--highlight-tint)] text-[var(--link-and-focus)] font-semibold"
                                : "text-[var(--text)] hover:bg-[var(--highlight-tint)]"
                            }`}
                          >
                            <span>{r.label}</span>
                            <span className="text-[11px] text-[var(--text-secondary)] font-normal">{r.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-2 pt-2 border-t border-[var(--border)] px-2">
                    {currentUser ? (
                      <div className="space-y-1">
                        <div className="px-3 py-1 text-xs text-[var(--text-secondary)] truncate">
                          Signed in as <strong className="text-[var(--text)]">{currentUser.name}</strong> ({currentUser.role})
                        </div>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            onLogout();
                          }}
                          className="w-full text-left px-3 py-2 rounded-[8px] text-xs font-semibold text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)] flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" aria-hidden="true" />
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
                        className="w-full text-left px-3 py-2 rounded-[8px] text-xs font-semibold text-[var(--link-and-focus)] hover:bg-[var(--highlight-tint)] flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <LogIn className="w-4 h-4" aria-hidden="true" />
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
