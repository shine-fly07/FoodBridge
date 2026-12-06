import React, { useState } from "react";
import { PlusCircle, Sparkles, CheckCircle2, Crosshair, MapPin, Building2 } from "lucide-react";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";
import { Input, Textarea } from "./ui/FormField";
import { useToast } from "./ui/Toast";
import { CoordinatePicker } from "./map/CoordinatePicker";
import { reverseGeocodeCoords } from "../services/api";

export function DonorForm({ onPostListing, currentUser }) {
  const [title, setTitle] = useState("");
  const [meals, setMeals] = useState(30);
  const [expiresInMinutes, setExpiresInMinutes] = useState(120);
  const [pickupAddress, setPickupAddress] = useState("");
  const [pickupLatitude, setPickupLatitude] = useState("");
  const [pickupLongitude, setPickupLongitude] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const expiryPresets = [
    { label: "45 Mins (Urgent)", val: 45 },
    { label: "1.5 Hours", val: 90 },
    { label: "2 Hours (Standard)", val: 120 },
    { label: "4 Hours", val: 240 },
    { label: "8 Hours", val: 480 },
  ];

  const hasPin = pickupLatitude !== "" && pickupLongitude !== "";

  const fillSample = () => {
    setTitle("75 Portions Fresh Veg Biryani & Curry");
    setMeals(75);
    setExpiresInMinutes(90);
    setPickupAddress("Campus Student Center, Gate 2 Loading Bay");
    setPickupLatitude("12.971600");
    setPickupLongitude("77.594600");
    setNotes("100% Pure Vegetarian. Packed in sanitized thermal boxes. Hot and ready for dispatch.");
    toast.info("Auto-filled sample donor pickup details.");
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("This browser does not support device location.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const lat = coords.latitude;
        const lng = coords.longitude;
        setPickupLatitude(lat.toFixed(6));
        setPickupLongitude(lng.toFixed(6));
        reverseGeocodeCoords(lat, lng)
          .then((addr) => {
            setPickupAddress(addr);
            toast.success("Current pickup location added.");
          })
          .catch(() => {
            if (!pickupAddress.trim()) {
              setPickupAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
            }
            toast.info("Pickup coordinates added.");
          });
      },
      (err) => {
        toast.error(err.message || "Could not read device location.");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleConfirmMapPoint = ({ latitude, longitude }) => {
    setPickupLatitude(latitude.toFixed(6));
    setPickupLongitude(longitude.toFixed(6));
    setPickerOpen(false);
    reverseGeocodeCoords(latitude, longitude)
      .then((addr) => {
        setPickupAddress(addr);
        toast.success("Pickup address updated from the map pin.");
      })
      .catch(() => {
        if (!pickupAddress.trim()) {
          setPickupAddress(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        }
      });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Please enter a surplus food description.");
      return;
    }
    const mealCount = Number(meals);
    if (!Number.isInteger(mealCount) || mealCount < 1) {
      toast.error("Number of meals must be a positive integer.");
      return;
    }
    if (!pickupAddress.trim()) {
      toast.error("Please specify a pickup location address.");
      return;
    }
    if (!hasPin) {
      toast.error("Please confirm your donor pickup map pin using GPS or the map picker.");
      return;
    }

    const safeUntilDate = new Date(Date.now() + Number(expiresInMinutes) * 60000);

    setIsSubmitting(true);
    try {
      await onPostListing({
        title: title.trim(),
        meals: mealCount,
        expiresInMinutes: Number(expiresInMinutes),
        safe_until: safeUntilDate.toISOString(),
        pickup_address: pickupAddress.trim(),
        pickupAddress: pickupAddress.trim(),
        pickupLatitude: Number(pickupLatitude),
        pickupLongitude: Number(pickupLongitude),
        notes: notes.trim(),
        donor_name: currentUser?.name || "Campus Dining Hall",
        donor_org: currentUser?.org || "Campus Canteen",
      });

      setTitle("");
      setMeals(30);
      setPickupAddress("");
      setPickupLatitude("");
      setPickupLongitude("");
      setNotes("");
    } catch (_err) {
      // Error handled in hook/App
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Card className="bg-[var(--color-bg-surface)] border-[var(--color-border)]">
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-[var(--color-border)]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-[var(--radius-md)] bg-[var(--color-leaf-green-alpha)] text-[var(--color-leaf-green)]">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-['Fraunces'] text-lg font-bold text-[var(--color-forest-text)]">
                Post Surplus Food Listing
              </h2>
              <p className="text-xs text-[var(--color-text-muted)]">
                Set your pickup location; accepting NGOs set the drop-off location.
              </p>
            </div>
          </div>

          <Button size="sm" variant="secondary" onClick={fillSample} title="Fill demo data">
            <Sparkles className="w-3.5 h-3.5 text-[var(--color-mustard-dark)]" />
            <span>Demo Data</span>
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Food Item Description"
            placeholder="e.g., 50 Servings Fresh Vegetarian Pasta & Salad Trays"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Estimated Portions / Meals"
              type="number"
              min="1"
              value={meals}
              onChange={(e) => setMeals(e.target.value)}
              required
            />

            <div>
              <label className="block text-xs font-bold font-['Quicksand'] text-[var(--color-forest-text)] uppercase tracking-wider mb-1.5">
                Safe Window Preset
              </label>
              <div className="flex flex-wrap gap-1.5">
                {expiryPresets.map((preset) => (
                  <button
                    key={preset.val}
                    type="button"
                    onClick={() => setExpiresInMinutes(preset.val)}
                    className={`px-2.5 py-1.5 text-xs font-bold font-['Quicksand'] rounded-[var(--radius-sm)] border transition-all cursor-pointer ${
                      expiresInMinutes === preset.val
                        ? "bg-[var(--color-leaf-green)] text-white border-[var(--color-leaf-green)] shadow-xs"
                        : "bg-[var(--color-bg-subtle)] text-[var(--color-forest-text)] border-[var(--color-border)] hover:opacity-90"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Input
            label="Pickup Address / Dock Location"
            placeholder="e.g., Dining Hall Gate 3, West Kitchen Loading Dock"
            value={pickupAddress}
            onChange={(e) => setPickupAddress(e.target.value)}
            required
          />

          {/* Donor Pickup Map Pin Box */}
          <div className="p-4 rounded-[var(--radius-md)] bg-[var(--color-bg-subtle)]/65 border border-[var(--color-border)] space-y-3">
            <div>
              <h3 className="text-xs font-bold font-['Quicksand'] text-[var(--color-forest-text)]">
                Confirm Donor Pickup Map Pin (required)
              </h3>
              <p className="text-[11px] text-[var(--color-text-muted)] mt-0.5">
                Pin the exact pickup spot using GPS or the interactive map. Once posted, any NGO can accept this donation and set their drop-off pin.
              </p>
            </div>

            <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--color-bg-surface)] border border-[var(--color-border)] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[var(--color-forest-text)]">Pickup pin</span>
                <span className={`font-mono text-[11px] ${hasPin ? "text-[var(--color-leaf-green)] font-bold" : "text-[var(--color-text-muted)]"}`}>
                  {hasPin ? `${Number(pickupLatitude).toFixed(4)}, ${Number(pickupLongitude).toFixed(4)}` : "Not set"}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="secondary" onClick={handleUseCurrentLocation}>
                  <Crosshair className="w-3.5 h-3.5 text-[var(--color-leaf-green)]" />
                  <span>Use My Current Location</span>
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => setPickerOpen(true)}>
                  <MapPin className="w-3.5 h-3.5 text-[var(--color-tomato-orange)]" />
                  <span>Choose on map</span>
                </Button>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--color-bg-subtle)]/50 border border-[var(--color-border)] flex items-center gap-2 text-[11px] text-[var(--color-text-muted)]">
            <Building2 className="w-4 h-4 text-[var(--color-leaf-green)] shrink-0" />
            <span>Drop-off location will be updated automatically once an NGO accepts this donation on the NGO Hub.</span>
          </div>

          <Textarea
            label="Food Safety & Packaging Notes"
            placeholder="e.g., Allergen info, thermal container requirements, contact phone"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
          />

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[var(--color-text-muted)] font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[var(--color-leaf-green)]" />
              <span>Pickup pin saved with donation</span>
            </span>
            <Button type="submit" variant="primary" loading={isSubmitting}>
              Publish Surplus Listing
            </Button>
          </div>
        </form>
      </Card>

      <CoordinatePicker
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onConfirm={handleConfirmMapPoint}
        initialLatitude={pickupLatitude ? Number(pickupLatitude) : null}
        initialLongitude={pickupLongitude ? Number(pickupLongitude) : null}
        title="Choose pickup on the map"
      />
    </>
  );
}
