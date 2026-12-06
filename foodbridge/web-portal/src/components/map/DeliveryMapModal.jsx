import React, { useEffect, useRef } from "react";
import L from "leaflet";
import { MapPin, Building2, X, Navigation } from "lucide-react";
import { Button } from "../ui/Button";

function markerIcon(color, label) {
  return L.divIcon({
    className: "fb-delivery-pin",
    html: `<div style="display:flex;flex-direction:column;align-items:center;">
      <span style="background:${color};color:#fff;font-size:10px;font-weight:700;padding:2px 6px;border-radius:999px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.25);">${label}</span>
      <span style="width:12px;height:12px;border-radius:999px;background:${color};border:2px solid #fff;margin-top:2px;"></span>
    </div>`,
    iconSize: [70, 34],
    iconAnchor: [35, 30],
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
      L.marker(p, { icon: markerIcon("#2F5D3A", "Pickup") }).addTo(map);
    }
    if (hasDropoff) {
      const d = [Number(dropoffLat), Number(dropoffLng)];
      points.push(d);
      L.marker(d, { icon: markerIcon("#7B1FA2", "Drop-off") }).addTo(map);
    }

    if (points.length === 2) {
      L.polyline(points, { color: "#2F5D3A", weight: 4, dashArray: "6 8" }).addTo(map);
      map.fitBounds(L.latLngBounds(points), { padding: [45, 45] });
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
    >
      <div className="w-full max-w-2xl rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border)] shadow-[var(--shadow-warm-lg)] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)]">
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-[var(--color-leaf-green)]" />
            <h3 id="delivery-map-title" className="font-['Fraunces'] text-lg font-bold text-[var(--color-forest-text)]">
              Live Rescue Route Map
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close map"
            className="p-1.5 rounded-full hover:bg-[var(--color-border)] text-[var(--color-text-muted)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div ref={containerRef} className="w-full h-80 sm:h-96" />

        <div className="p-4 border-t border-[var(--color-border)] space-y-2 text-xs text-[var(--color-text-muted)]">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[var(--color-leaf-green)] shrink-0" />
            <span>
              <strong className="text-[var(--color-forest-text)]">Pickup:</strong>{" "}
              {listing.pickupAddress || listing.pickup_address}
            </span>
          </div>
          {(listing.dropoffAddress || listing.dropoff_address) && (
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-purple-600 shrink-0" />
              <span>
                <strong className="text-[var(--color-forest-text)]">Drop-off:</strong>{" "}
                {listing.dropoffAddress || listing.dropoff_address}
              </span>
            </div>
          )}
          <div className="pt-1 flex items-center justify-between gap-3">
            <span className="text-[10px] text-[var(--color-text-light)]">
              Map tiles &copy; OpenStreetMap contributors
            </span>
            <Button variant="secondary" size="sm" onClick={onClose}>
              Close Map
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
