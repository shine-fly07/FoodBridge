import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { Crosshair, MapPin, X } from "lucide-react";
import { Button } from "../components/ui/Button";

function readCssVar(name, fallback) {
  if (typeof window === "undefined") return fallback;
  const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || fallback;
}

function createPinIcon(pinColor, borderColor) {
  return L.divIcon({
    className: "fb-custom-map-pin",
    html: `<svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 2C8.82 2 3 7.82 3 15C3 24.5 16 38 16 38C16 38 29 24.5 29 15C29 7.82 23.18 2 16 2Z" fill="${pinColor}" stroke="${borderColor}" stroke-width="2.5"/>
      <circle cx="16" cy="15" r="5" fill="${borderColor}"/>
    </svg>`,
    iconSize: [32, 40],
    iconAnchor: [16, 38],
  });
}

const DEFAULT_CENTER = [12.9716, 77.5946];

export function CoordinatePicker({
  isOpen,
  onClose,
  onConfirm,
  initialLatitude = null,
  initialLongitude = null,
  title = "Choose pickup on the map",
  pinVar = "--primary-button",
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  const [selectedCoords, setSelectedCoords] = useState(() =>
    initialLatitude != null && initialLongitude != null
      ? { latitude: Number(initialLatitude), longitude: Number(initialLongitude) }
      : null
  );
  const [geoStatus, setGeoStatus] = useState("");

  useEffect(() => {
    if (initialLatitude != null && initialLongitude != null) {
      setSelectedCoords({ latitude: Number(initialLatitude), longitude: Number(initialLongitude) });
    }
  }, [initialLatitude, initialLongitude, isOpen]);

  useEffect(() => {
    if (!isOpen || !mapContainerRef.current) return;

    const pinColor = readCssVar(pinVar, readCssVar("--primary", "#7b1935"));
    const borderColor = readCssVar("--surface", "#ffffff");
    const startLat = selectedCoords?.latitude ?? DEFAULT_CENTER[0];
    const startLng = selectedCoords?.longitude ?? DEFAULT_CENTER[1];

    const map = L.map(mapContainerRef.current, {
      center: [startLat, startLng],
      zoom: selectedCoords ? 15 : 12,
    });
    mapInstanceRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    if (selectedCoords) {
      markerRef.current = L.marker([startLat, startLng], { icon: createPinIcon(pinColor, borderColor) }).addTo(map);
    }

    map.on("click", (e) => {
      const { lat, lng } = e.latlng;
      setSelectedCoords({ latitude: lat, longitude: lng });
      const activePin = createPinIcon(readCssVar(pinVar, "#7b1935"), readCssVar("--surface", "#ffffff"));
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        markerRef.current = L.marker([lat, lng], { icon: activePin }).addTo(map);
      }
    });

    setTimeout(() => {
      map.invalidateSize();
    }, 100);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
  }, [isOpen, pinVar]);

  const handleRecenter = () => {
    if (!navigator.geolocation) {
      setGeoStatus("Location services are unavailable in this browser.");
      return;
    }
    setGeoStatus("Locating device...");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setGeoStatus("");
        const lat = coords.latitude;
        const lng = coords.longitude;
        setSelectedCoords({ latitude: lat, longitude: lng });
        const map = mapInstanceRef.current;
        if (map) {
          map.setView([lat, lng], 16);
          const activePin = createPinIcon(readCssVar(pinVar, "#7b1935"), readCssVar("--surface", "#ffffff"));
          if (markerRef.current) {
            markerRef.current.setLatLng([lat, lng]);
          } else {
            markerRef.current = L.marker([lat, lng], { icon: activePin }).addTo(map);
          }
        }
      },
      (err) => {
        setGeoStatus(err.message || "Location access denied. Click directly on the map to set a pin.");
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="coord-picker-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--overlay)] backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl rounded-[12px] bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-subtle)] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] bg-[var(--background)]">
          <div>
            <h3 id="coord-picker-title" className="font-display text-xl font-semibold text-[var(--text)]">
              {title}
            </h3>
            {geoStatus && <p className="text-xs text-[var(--status-warning-text)] mt-0.5">{geoStatus}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-[8px] hover:bg-[var(--highlight-tint)] text-[var(--text-secondary)] hover:text-[var(--text)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative">
          <div ref={mapContainerRef} className="w-full h-80 sm:h-96 z-10" />
          <button
            type="button"
            onClick={handleRecenter}
            className="absolute top-3 right-3 z-[400] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[var(--surface)] hover:bg-[var(--highlight-tint)] border border-[var(--border-input)] text-xs font-semibold text-[var(--text)] shadow-[var(--shadow-subtle)] cursor-pointer"
          >
            <Crosshair className="w-3.5 h-3.5 text-[var(--link-and-focus)]" aria-hidden="true" />
            <span>Recenter on me</span>
          </button>
        </div>

        <div className="px-6 py-4 border-t border-[var(--border)] bg-[var(--surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
              <span>
                {selectedCoords
                  ? `Selected pin: ${selectedCoords.latitude.toFixed(5)}, ${selectedCoords.longitude.toFixed(5)}`
                  : "Click anywhere on the map to set your location pin"}
              </span>
            </div>
            <div className="text-xs text-[var(--text-secondary)] pl-5">
              Map tiles &copy; OpenStreetMap contributors
            </div>
          </div>

          <div className="flex items-center gap-2 justify-end">
            <Button type="button" variant="secondary" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={!selectedCoords}
              onClick={() => selectedCoords && onConfirm(selectedCoords)}
            >
              Confirm pin
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
