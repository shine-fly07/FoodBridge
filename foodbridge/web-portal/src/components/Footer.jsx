import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail, ArrowUpRight, Award, ShieldCheck, Users } from "lucide-react";
import { Logo } from "./Logo";

export function Footer() {
  const location = useLocation();
  const navigate = useNavigate();

  function handleAnchorClick(e, anchor) {
    e.preventDefault();
    if (location.pathname !== "/") {
      navigate(`/${anchor}`);
    } else {
      const el = document.querySelector(anchor);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  }

  return (
    <footer className="bg-[var(--surface)] border-t border-[var(--border)] pt-12 pb-8 mt-auto">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-[var(--border)]">
          {/* Brand Info & SDG Alignment */}
          <div className="space-y-4">
            <Link to="/" className="inline-block rounded-[8px]" aria-label="FoodBridge home">
              <Logo className="w-9 h-9" showText={true} />
            </Link>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed max-w-[34ch]">
              Connecting campus kitchens, restaurants, volunteer couriers, and community shelters to redirect edible surplus meals before spoilage.
            </p>
            <div className="flex flex-col gap-2 items-start">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] text-xs font-medium bg-[var(--secondary-soft)] text-[var(--text-on-secondary)] border border-[var(--border)]">
                <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>UN SDG 2: Zero Hunger</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] text-xs font-medium bg-[var(--highlight-tint)] text-[var(--text)] border border-[var(--border)]">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
                <span>UN SDG 12: Responsible Consumption</span>
              </span>
            </div>
          </div>

          {/* Rescue Network */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
              Rescue network
            </h4>
            <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
              <li>
                <Link to="/donate" className="hover:text-[var(--link-and-focus)] transition-colors inline-flex items-center gap-1">
                  <span>Donor canteen hub</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </li>
              <li>
                <Link to="/courier" className="hover:text-[var(--link-and-focus)] transition-colors inline-flex items-center gap-1">
                  <span>Delivery partner board</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </li>
              <li>
                <Link to="/ngo" className="hover:text-[var(--link-and-focus)] transition-colors inline-flex items-center gap-1">
                  <span>NGO shelter hub</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </li>
              <li>
                <a
                  href="/#light-your-lantern"
                  onClick={(e) => handleAnchorClick(e, "#light-your-lantern")}
                  className="hover:text-[var(--link-and-focus)] transition-colors inline-flex items-center gap-1"
                >
                  <span>Light your lantern</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          {/* Platform & Governance */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
              Program details
            </h4>
            <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
              <li>
                <a
                  href="#problem"
                  onClick={(e) => handleAnchorClick(e, "#problem")}
                  className="hover:text-[var(--link-and-focus)] transition-colors"
                >
                  Environmental rationale
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  onClick={(e) => handleAnchorClick(e, "#how-it-works")}
                  className="hover:text-[var(--link-and-focus)] transition-colors"
                >
                  How it works
                </a>
              </li>
              <li>
                <Link to="/impact" className="hover:text-[var(--link-and-focus)] transition-colors">
                  Impact and audit ledger
                </Link>
              </li>
              <li>
                <a
                  href="#faq"
                  onClick={(e) => handleAnchorClick(e, "#faq")}
                  className="hover:text-[var(--link-and-focus)] transition-colors"
                >
                  Safety standards and FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Team */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
              Contact and team
            </h4>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Questions regarding university dining integration, shelter onboarding, or API access:
            </p>
            <a
              href="mailto:hello@foodbridge.org"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-[8px] bg-[var(--secondary-soft)] hover:bg-[var(--secondary-soft-hover)] text-xs font-semibold text-[var(--text-on-secondary)] border border-[var(--border)] transition-colors"
            >
              <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>hello@foodbridge.org</span>
            </a>
            <div className="pt-2 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                <Users className="w-3.5 h-3.5 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
                <span>Contributors</span>
              </div>
              <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                <li>mjgangothri: Backend (Express API, PostgreSQL, authentication)</li>
                <li>Saanvi Gupta: [role to confirm]</li>
                <li>Ishika Kalawatiya: [role to confirm]</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
          <p>&copy; {new Date().getFullYear()} FoodBridge Surplus Food Rescue Initiative.</p>
          <div className="flex items-center gap-4">
            <Link to="/" className="hover:text-[var(--link-and-focus)] transition-colors">Home</Link>
            <Link to="/donate" className="hover:text-[var(--link-and-focus)] transition-colors">Donate</Link>
            <Link to="/courier" className="hover:text-[var(--link-and-focus)] transition-colors">Courier</Link>
            <Link to="/ngo" className="hover:text-[var(--link-and-focus)] transition-colors">Shelters</Link>
            <Link to="/impact" className="hover:text-[var(--link-and-focus)] transition-colors">Impact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
