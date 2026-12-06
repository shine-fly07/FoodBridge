import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

export function LandingFaqAccordion() {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: "What types of food can dining facilities and restaurants post?",
      a: "Donors can list fresh, unserved prepared dishes (cooked grains, curries, vegetable preparations), sealed meal boxes, sandwiches, and bakery items held under hygienic temperature conditions with an accurate safe-until window.",
    },
    {
      q: "Who transports the food, and how far are routes?",
      a: "Registered student and local volunteer couriers handle pickups primarily on foot or by bicycle. Because listings match nearby community shelters, routes typically span 1 to 3 km.",
    },
    {
      q: "How do safety timers work when food is not claimed in time?",
      a: "Every active batch displays a live countdown badge: Safe (more than 2 hours remaining), Urgent (1 to 2 hours), and Critical (under 1 hour). Batches that pass their safe-until window are automatically expired and hidden from active dispatch.",
    },
    {
      q: "Is there any fee for registered shelters or community kitchens?",
      a: "No. FoodBridge charges no platform fee, and all surplus meals received by verified shelters and community kitchens are distributed free of charge.",
    },
    {
      q: "How are rescues verified in the public impact ledger?",
      a: "Each completed delivery is timestamped across collection and shelter confirmation before adding meal counts and waste-diversion totals to the public impact ledger.",
    },
  ];

  const toggle = (idx) => {
    setOpenIndex(openIndex === idx ? -1 : idx);
  };

  return (
    <div className="space-y-3 max-w-3xl mx-auto" role="region" aria-label="Frequently asked questions">
      {faqs.map((faq, idx) => {
        const isOpen = openIndex === idx;
        const headingId = `faq-heading-${idx}`;
        const panelId = `faq-panel-${idx}`;

        return (
          <div
            key={idx}
            className="rounded-[12px] border border-[var(--border)] bg-[var(--surface)] overflow-hidden shadow-[var(--shadow-subtle)]"
          >
            <h3>
              <button
                type="button"
                id={headingId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(idx)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " " || e.code === "Space") {
                    e.preventDefault();
                    toggle(idx);
                  }
                }}
                className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 font-display text-base sm:text-lg font-semibold text-[var(--text)] hover:bg-[var(--highlight-tint)] transition-colors cursor-pointer"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[var(--link-and-focus)] shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
            </h3>

            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={headingId}
                className="px-6 pb-5 pt-3 text-sm text-[var(--text-secondary)] leading-relaxed border-t border-[var(--border)]"
              >
                <p className="max-w-[70ch]">{faq.a}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
