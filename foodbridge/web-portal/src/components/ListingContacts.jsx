import React from "react";
import { Phone } from "lucide-react";

export function ListingContacts({ listing }) {
  const contacts = [
    listing?.donor?.phone ? { label: "Donor", phone: listing.donor.phone } : null,
    listing?.volunteer?.phone ? { label: "Courier", phone: listing.volunteer.phone } : null,
    listing?.ngo?.phone ? { label: "NGO", phone: listing.ngo.phone } : null,
  ].filter(Boolean);

  if (contacts.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5 pt-1">
      {contacts.map((c) => (
        <a
          key={c.label}
          href={`tel:${c.phone}`}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--color-bg-subtle)] border border-[var(--color-border)] text-[10px] font-semibold text-[var(--color-forest-text)] hover:border-[var(--color-leaf-green)]"
        >
          <Phone className="w-2.5 h-2.5 text-[var(--color-leaf-green)]" />
          <span>
            {c.label}: {c.phone}
          </span>
        </a>
      ))}
    </div>
  );
}
