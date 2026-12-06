import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { Crosshair, MapPin, X } from "lucide-react";
import { Button } from "../ui/Button";

function createPinIcon(color = "#2F5D3A") {
  return L.divIcon({
    className: "fb-custom-map-pin",
    html: `<svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 2C8.82 2 3 7.82 3 15C3 24.5 16 38 16 38C16 38 29 24.5 29 15C29 7.82 23.18 2 16 2Z" fill="${color}" stroke="#FFFFFF" stroke-width="2.5"/>
      <circle cx="16" cy="15" r="5" fill="#FFFFFF"/>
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
  pinColor = "#2F5D3A",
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
      markerRef.current = L.marker([startLat, startLng], { icon: createPinIcon(pinColor) }).addTo(map);
    }

    map.on("click", (e) => {
      const { lat, lng } = e.latlng;
      setSelectedCoords({ latitude: lat, longitude: lng });
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        markerRef.current = L.marker([lat, lng], { icon: createPinIcon(pinColor) }).addTo(map);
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
  }, [isOpen, pinColor]);

  const handleRecenter = () => {
    if (!navigator.geolocation) {
      setGeoStatus("Browser location not supported.");
      return;
    }
    setGeoStatus("Locating...");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setGeoStatus("");
        const lat = coords.latitude;
        const lng = coords.longitude;
        setSelectedCoords({ latitude: lat, longitude: lng });
        const map = mapInstanceRef.current;
        if (map) {
          map.setView([lat, lng], 16);
          if (markerRef.current) {
            markerRef.current.setLatLng([lat, lng]);
          } else {
            markerRef.current = L.marker([lat, lng], { icon: createPinIcon(pinColor) }).addTo(map);
          }
        }
      },
      (err) => {
        setGeoStatus(err.message || "User denied Geolocation");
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
    >
      <div className="w-full max-w-2xl rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border)] shadow-[var(--shadow-warm-lg)] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)]">
          <div>
            <h3 id="coord-picker-title" className="font-['Fraunces'] text-lg font-bold text-[var(--color-forest-text)]">
              {title}
            </h3>
            {geoStatus && <p className="text-[11px] text-[var(--color-tomato-dark)] font-medium">{geoStatus}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-full hover:bg-[var(--color-border)] text-[var(--color-text-muted)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative">
          <div ref={mapContainerRef} className="w-full h-80 sm:h-96 z-10" />
          <button
            type="button"
            onClick={handleRecenter}
            className="fb-button-3d absolute top-3 right-3 z-[400] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border)] text-xs font-bold text-[var(--color-forest-text)] shadow-md cursor-pointer"
          >
            <Crosshair className="w-3.5 h-3.5 text-[var(--color-leaf-green)]" />
            <span>Recenter on Me</span>
          </button>
        </div>

        <div className="px-5 py-3.5 border-t border-[var(--color-border)] bg-[var(--color-bg-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs text-[var(--color-text-muted)] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[var(--color-leaf-green)] shrink-0" />
              <span>
                {selectedCoords
                  ? `${selectedCoords.latitude.toFixed(5)}, ${selectedCoords.longitude.toFixed(5)}`
                  : "Click the map to place a pin"}
              </span>
            </div>
            <div className="text-[10px] text-[var(--color-text-light)]">
              Map tiles &amp; geocoding &copy; OpenStreetMap contributors
            </div>
          </div>

          <div className="flex items-center gap-2 justify-end">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!selectedCoords}
              onClick={() => selectedCoords && onConfirm(selectedCoords)}
            >
              Use this point
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
