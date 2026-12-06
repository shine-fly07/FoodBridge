import React, { useState } from "react";
import { PlusCircle, CheckCircle2, Crosshair, MapPin, Building2, AlertCircle } from "lucide-react";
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
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const expiryPresets = [
    { label: "45 min (urgent)", val: 45 },
    { label: "1.5 hours", val: 90 },
    { label: "2 hours (standard)", val: 120 },
    { label: "4 hours", val: 240 },
    { label: "8 hours", val: 480 },
  ];

  const hasPin = pickupLatitude !== "" && pickupLongitude !== "";

  const fillSample = () => {
    setTitle("75 portions fresh vegetable curry and rice");
    setMeals(75);
    setExpiresInMinutes(90);
    setPickupAddress("Campus Student Center, Gate 2 loading bay");
    setPickupLatitude("12.971600");
    setPickupLongitude("77.594600");
    setNotes("Vegetarian, packed in sealed thermal containers.");
    setErrors({});
    toast.info("Sample batch values filled.");
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Location services are unavailable in this browser. Choose your pickup point on the map instead.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const lat = coords.latitude;
        const lng = coords.longitude;
        setPickupLatitude(lat.toFixed(6));
        setPickupLongitude(lng.toFixed(6));
        setErrors((prev) => ({ ...prev, pin: undefined, pickupAddress: undefined }));
        reverseGeocodeCoords(lat, lng)
          .then((addr) => {
            setPickupAddress(addr);
            toast.success("Current pickup location pinned.");
          })
          .catch(() => {
            if (!pickupAddress.trim()) {
              setPickupAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
            }
            toast.info("Pickup coordinates saved.");
          });
      },
      (err) => {
        toast.error(err.message || "Could not access device location. Use 'Choose on map' to place the pickup pin.");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleConfirmMapPoint = ({ latitude, longitude }) => {
    setPickupLatitude(latitude.toFixed(6));
    setPickupLongitude(longitude.toFixed(6));
    setErrors((prev) => ({ ...prev, pin: undefined, pickupAddress: undefined }));
    setPickerOpen(false);
    reverseGeocodeCoords(latitude, longitude)
      .then((addr) => {
        setPickupAddress(addr);
        toast.success("Pickup address updated from the selected map point.");
      })
      .catch(() => {
        if (!pickupAddress.trim()) {
          setPickupAddress(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        }
      });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!title.trim() || title.trim().length < 3) {
      nextErrors.title = "Describe the food batch in at least 3 characters (for example, '50 servings rice and lentils').";
    }
    const mealCount = Number(meals);
    if (!Number.isInteger(mealCount) || mealCount < 1) {
      nextErrors.meals = "Enter a whole number of portions greater than zero.";
    }
    if (!pickupAddress.trim() || pickupAddress.trim().length < 5) {
      nextErrors.pickupAddress = "Enter a full pickup dock or street address (at least 5 characters).";
    }
    if (!hasPin) {
      nextErrors.pin = "Set a pickup map pin using GPS or 'Choose on map' before publishing.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Check the highlighted fields and try publishing again.");
      return;
    }

    setErrors({});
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
        donor_name: currentUser?.name || "Partner Kitchen",
        donor_org: currentUser?.org || "Campus Dining",
      });

      setTitle("");
      setMeals(30);
      setPickupAddress("");
      setPickupLatitude("");
      setPickupLongitude("");
      setNotes("");
    } catch (_err) {
      // Handled in hook/App
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Card className="bg-[var(--surface)] border-[var(--border)]">
        <div className="flex items-start justify-between gap-3 pb-4 mb-5 border-b border-[var(--border)]">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-[8px] bg-[var(--highlight-tint)] text-[var(--link-and-focus)] shrink-0">
              <PlusCircle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--text)]">
                Post surplus food batch
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Provide pickup details and safe-until window. Accepting shelters assign drop-off coordinates.
              </p>
            </div>
          </div>

          <Button size="sm" variant="secondary" onClick={fillSample} title="Fill sample batch">
            <span>Fill sample</span>
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Food batch description"
            placeholder="e.g. 50 servings fresh vegetable pasta and salad"
            value={title}
            error={errors.title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
            }}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Estimated portions"
              type="number"
              min="1"
              value={meals}
              error={errors.meals}
              onChange={(e) => {
                setMeals(e.target.value);
                if (errors.meals) setErrors((p) => ({ ...p, meals: undefined }));
              }}
              required
            />

            <div>
              <label className="block text-xs font-semibold text-[var(--text)] mb-1.5">
                Safe holding window
              </label>
              <div className="flex flex-wrap gap-1.5">
                {expiryPresets.map((preset) => (
                  <button
                    key={preset.val}
                    type="button"
                    onClick={() => setExpiresInMinutes(preset.val)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-[8px] border transition-colors cursor-pointer ${
                      expiresInMinutes === preset.val
                        ? "bg-[var(--primary-button)] text-[var(--text-on-primary)] border-transparent"
                        : "bg-[var(--secondary-soft)] text-[var(--text-on-secondary)] border-[var(--border)] hover:bg-[var(--secondary-soft-hover)]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Input
            label="Pickup address or loading dock"
            placeholder="e.g. Dining Hall Gate 3, West Kitchen Dock"
            value={pickupAddress}
            error={errors.pickupAddress}
            onChange={(e) => {
              setPickupAddress(e.target.value);
              if (errors.pickupAddress) setErrors((p) => ({ ...p, pickupAddress: undefined }));
            }}
            required
          />

          <div className="p-4 rounded-[12px] bg-[var(--background)] border border-[var(--border)] space-y-3">
            <div>
              <h3 className="text-xs font-semibold text-[var(--text)]">
                Pickup map pin (required)
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Confirm the pickup location via GPS or map selection so couriers can navigate directly.
              </p>
            </div>

            <div className="p-3 rounded-[8px] bg-[var(--surface)] border border-[var(--border-input)] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text)]">Coordinates</span>
                <span className={`font-mono text-xs ${hasPin ? "text-[var(--link-and-focus)] font-semibold" : "text-[var(--text-secondary)]"}`}>
                  {hasPin ? `${Number(pickupLatitude).toFixed(4)}, ${Number(pickupLongitude).toFixed(4)}` : "Not set"}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="secondary" onClick={handleUseCurrentLocation}>
                  <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Use current location</span>
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => setPickerOpen(true)}>
                  <MapPin className="w-3.5 h-3.5 text-[var(--link-and-focus)]" aria-hidden="true" />
                  <span>Choose on map</span>
                </Button>
              </div>
            </div>

            {errors.pin && (
              <p role="alert" className="text-xs font-medium text-[var(--status-error-text)] flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.pin}</span>
              </p>
            )}
          </div>

          <div className="p-3 rounded-[8px] bg-[var(--highlight-tint)] border border-[var(--border)] flex items-center gap-2 text-xs text-[var(--text)]">
            <Building2 className="w-4 h-4 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
            <span>Drop-off coordinates attach automatically when a shelter accepts this batch.</span>
          </div>

          <Textarea
            label="Packaging and allergen notes (optional)"
            placeholder="e.g. Vegetarian trays, allergen details, dock phone extension"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
          />

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-secondary)] font-medium flex items-center gap-1.5">
              <CheckCircle2 className={`w-4 h-4 ${hasPin ? "text-[var(--status-success-text)]" : "text-[var(--text-secondary)]"}`} aria-hidden="true" />
              <span>{hasPin ? "Pickup pin ready" : "Select pickup pin before publishing"}</span>
            </span>
            <Button type="submit" variant="primary" loading={isSubmitting}>
              Publish surplus batch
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
        title="Choose pickup point on map"
      />
    </>
  );
}
