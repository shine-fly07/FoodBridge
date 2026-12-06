import React from "react";
import { Phone } from "lucide-react";

export function ListingContacts({ listing }) {
  const contacts = [
    listing?.donor?.phone ? { label: "Donor", phone: listing.donor.phone } : null,
    listing?.volunteer?.phone ? { label: "Courier", phone: listing.volunteer.phone } : null,
    listing?.ngo?.phone ? { label: "Shelter", phone: listing.ngo.phone } : null,
  ].filter(Boolean);

  if (contacts.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5 pt-1">
      {contacts.map((c) => (
        <a
          key={c.label}
          href={`tel:${c.phone}`}
          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[8px] bg-[var(--secondary-soft)] border border-[var(--border)] text-xs font-medium text-[var(--text-on-secondary)] hover:bg-[var(--secondary-soft-hover)] transition-colors"
        >
          <Phone className="w-3 h-3 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
          <span>
            {c.label}: {c.phone}
          </span>
        </a>
      ))}
    </div>
  );
}
