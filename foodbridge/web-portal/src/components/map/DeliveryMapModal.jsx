import React, { useEffect, useRef } from "react";
import L from "leaflet";
import { MapPin, Building2, X, Navigation } from "lucide-react";
import { Button } from "../ui/Button";

function readCssVar(name, fallback) {
  if (typeof window === "undefined") return fallback;
  const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || fallback;
}

function markerIcon(bgColor, textColor, borderColor, label) {
  return L.divIcon({
    className: "fb-delivery-pin",
    html: `<div style="display:flex;flex-direction:column;align-items:center;">
      <span style="background:${bgColor};color:${textColor};font-size:11px;font-weight:600;padding:2px 8px;border-radius:8px;white-space:nowrap;border:1px solid ${borderColor};">${label}</span>
      <span style="width:12px;height:12px;border-radius:999px;background:${bgColor};border:2px solid ${borderColor};margin-top:2px;"></span>
    </div>`,
    iconSize: [80, 36],
    iconAnchor: [40, 32],
  });
}

export function DeliveryMapModal({ isOpen, onClose, listing }) {
  const containerRef = useRef(null);

  const pickupLat = listing?.pickupLatitude ?? listing?.pickup_latitude;
  const pickupLng = listing?.pickupLongitude ?? listing?.pickup_longitude;
  const dropoffLat = listing?.dropoffLatitude ?? listing?.dropoff_latitude;
  const dropoffLng = listing?.dropoffLongitude ?? listing?.dropoff_longitude;

  useEffect(() => {
    if (!isOpen || !containerRef.current || !listing) return;

    const pickupBg = readCssVar("--primary-button", "#7b1935");
    const pickupText = readCssVar("--text-on-primary", "#fbf4ef");
    const dropoffBg = readCssVar("--accent", "#b57e26");
    const dropoffText = readCssVar("--accent-text", "#22070f");
    const borderColor = readCssVar("--surface", "#ffffff");
    const lineColor = readCssVar("--link-and-focus", "#7b1935");

    const hasPickup = pickupLat != null && pickupLng != null;
    const hasDropoff = dropoffLat != null && dropoffLng != null;
    const center = hasPickup
      ? [Number(pickupLat), Number(pickupLng)]
      : hasDropoff
      ? [Number(dropoffLat), Number(dropoffLng)]
      : [12.9716, 77.5946];

    const map = L.map(containerRef.current, { center, zoom: 14 });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const points = [];
    if (hasPickup) {
      const p = [Number(pickupLat), Number(pickupLng)];
      points.push(p);
      L.marker(p, { icon: markerIcon(pickupBg, pickupText, borderColor, "Pickup") })
        .bindPopup(`<strong>Pickup</strong><br/>${listing.pickupAddress || listing.pickup_address || ""}`)
        .addTo(map);
    }
    if (hasDropoff) {
      const d = [Number(dropoffLat), Number(dropoffLng)];
      points.push(d);
      L.marker(d, { icon: markerIcon(dropoffBg, dropoffText, borderColor, "Drop-off") })
        .bindPopup(`<strong>Drop-off</strong><br/>${listing.dropoffAddress || listing.dropoff_address || ""}`)
        .addTo(map);
    }

    if (points.length === 2) {
      L.polyline(points, { color: lineColor, weight: 3.5, dashArray: "6 8" }).addTo(map);
      map.fitBounds(L.latLngBounds(points), { padding: [48, 48] });
    }

    setTimeout(() => map.invalidateSize(), 100);
    return () => map.remove();
  }, [isOpen, listing, pickupLat, pickupLng, dropoffLat, dropoffLng]);

  if (!isOpen || !listing) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delivery-map-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--overlay)] backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl rounded-[12px] bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-subtle)] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] bg-[var(--background)]">
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-[var(--link-and-focus)]" aria-hidden="true" />
            <h3 id="delivery-map-title" className="font-display text-xl font-semibold text-[var(--text)]">
              Rescue route map
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close map"
            className="p-1.5 rounded-[8px] hover:bg-[var(--highlight-tint)] text-[var(--text-secondary)] hover:text-[var(--text)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div ref={containerRef} className="w-full h-80 sm:h-96" />

        <div className="p-5 border-t border-[var(--border)] space-y-2 text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
            <span>
              <strong className="text-[var(--text)]">Pickup:</strong>{" "}
              {listing.pickupAddress || listing.pickup_address}
            </span>
          </div>
          {(listing.dropoffAddress || listing.dropoff_address) && (
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[var(--text)]">Drop-off:</strong>{" "}
                {listing.dropoffAddress || listing.dropoff_address}
              </span>
            </div>
          )}
          <div className="pt-2 flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-secondary)]">
              Map tiles &copy; OpenStreetMap contributors
            </span>
            <Button variant="secondary" size="sm" onClick={onClose}>
              Close map
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
