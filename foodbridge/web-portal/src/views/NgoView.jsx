import React, { useState } from "react";
import { Building2, CheckCircle2, PackageCheck, Utensils, MapPin, Crosshair, X, AlertCircle } from "lucide-react";
import { ListingCard } from "../components/ListingCard";
import { EmptyState } from "../components/ui/EmptyState";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/FormField";
import { CoordinatePicker } from "../components/map/CoordinatePicker";
import { DeliveryMapModal } from "../components/map/DeliveryMapModal";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";
import { notifyVolunteersForListing, reverseGeocodeCoords } from "../services/api";
import { extractFieldErrors } from "../services/adapters";
import { FIELD_LIMITS } from "../../../shared/fieldLimits";

export function NgoView({ listings, loading = false, onAction }) {
  const { currentUser, isAuthenticated, openAuthModal } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState("available");
  const [acceptingListing, setAcceptingListing] = useState(null);
  const [dropoffAddress, setDropoffAddress] = useState("");
  const [dropoffError, setDropoffError] = useState("");
  const [dropoffLatitude, setDropoffLatitude] = useState("");
  const [dropoffLongitude, setDropoffLongitude] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [submittingAccept, setSubmittingAccept] = useState(false);
  const [mapListing, setMapListing] = useState(null);

  const isRoleMismatch = Boolean(currentUser && currentUser.role !== "ngo");

  const availableDonations = listings.filter((l) => l.status === "available");
  const incomingBatches = listings.filter((l) =>
    ["accepted", "claimed", "arrived_at_pickup", "collected", "picked_up", "out_for_delivery", "arrived_at_dropoff", "delivered"].includes(
      l.status
    )
  );
  const distributedBatches = listings.filter((l) => l.status === "distributed");
  const deliveredBatches = listings.filter((l) => ["delivered", "distributed"].includes(l.status));
  const totalDeliveredMeals = deliveredBatches.reduce((sum, l) => sum + (Number(l.meals) || 0), 0);

  const startNgoAccept = (listing) => {
    setDropoffError("");
    if (!isAuthenticated || !currentUser) {
      toast.info("Sign in with an NGO or shelter account to accept this order and assign drop-off.");
      openAuthModal({
        role: "ngo",
        message: "Sign in with an NGO or shelter account to accept batches and set a drop-off location.",
        onLoginSuccess: (loggedInUser) => {
          if (loggedInUser?.role !== "ngo") {
            toast.error("Accepting shelter deliveries requires an NGO or shelter account.");
            return;
          }
          setAcceptingListing(listing);
          setDropoffAddress(loggedInUser?.org || "");
          setDropoffLatitude("");
          setDropoffLongitude("");
        },
      });
      return;
    }

    if (currentUser.role !== "ngo") {
      toast.error("Your account is signed in with another role. Accepting shelter batches requires an NGO or shelter account.");
      return;
    }

    setAcceptingListing(listing);
    setDropoffAddress(currentUser?.org || "");
    setDropoffLatitude("");
    setDropoffLongitude("");
  };

  const handleUseCurrentDropoff = () => {
    if (!navigator.geolocation) {
      toast.error("Location services are unavailable in this browser. Pin your drop-off location on the map instead.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setDropoffLatitude(coords.latitude.toFixed(6));
        setDropoffLongitude(coords.longitude.toFixed(6));
        setDropoffError("");
        reverseGeocodeCoords(coords.latitude, coords.longitude).then((addr) => {
          setDropoffAddress(addr);
          toast.success("Shelter drop-off coordinates updated.");
        });
      },
      (err) => toast.error(err.message || "Could not access device location. Use 'Pin on map' instead.")
    );
  };

  const handleConfirmAccept = async (e) => {
    e.preventDefault();
    if (!acceptingListing) return;
    const trimmed = dropoffAddress.trim();
    if (!trimmed || trimmed.length < FIELD_LIMITS.dropoffAddressMin) {
      setDropoffError(`Enter a shelter drop-off address of at least ${FIELD_LIMITS.dropoffAddressMin} characters.`);
      return;
    }
    if (trimmed.length > FIELD_LIMITS.dropoffAddressMax) {
      setDropoffError(`Keep the drop-off address under ${FIELD_LIMITS.dropoffAddressMax} characters.`);
      return;
    }
    setDropoffError("");
    setSubmittingAccept(true);
    try {
      await onAction(acceptingListing.id, "accept-ngo", {
        dropoffAddress: trimmed,
        dropoffLatitude: dropoffLatitude ? Number(dropoffLatitude) : null,
        dropoffLongitude: dropoffLongitude ? Number(dropoffLongitude) : null,
        ngoOrg: currentUser?.org || currentUser?.name || "Community Shelter",
      });
      setAcceptingListing(null);
      setTab("incoming");
    } catch (err) {
      const apiFields = extractFieldErrors(err);
      if (apiFields.dropoffAddress) {
        setDropoffError(apiFields.dropoffAddress);
      }
    } finally {
      setSubmittingAccept(false);
    }
  };

  const handleNotifyVolunteers = async (listing) => {
    try {
      await notifyVolunteersForListing(listing.id, currentUser);
      toast.success("Couriers alerted. Nearby volunteers can now claim this route.");
    } catch (err) {
      toast.error(err.message || "Could not send volunteer alert. Try refreshing listings.");
    }
  };

  const handleClaimAsVolunteer = async (listing) => {
    await onAction(listing.id, "claim");
  };

  const displayed =
    tab === "available"
      ? availableDonations
      : tab === "incoming"
      ? incomingBatches
      : distributedBatches;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div className="space-y-1.5">
          <span className="inline-flex px-2.5 py-0.5 rounded-[8px] text-xs font-semibold bg-[var(--secondary-soft)] text-[var(--text-on-secondary)] border border-[var(--border)]">
            Community shelter hub
          </span>
          <h1 className="font-display text-3xl sm:text-[36px] font-bold text-[var(--text)] leading-tight">
            Shelter distribution ledger
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-[70ch]">
            Accept available batches, set shelter drop-off locations, alert volunteer couriers, and confirm final receipt.
          </p>
        </div>
      </div>

      {isRoleMismatch && (
        <div
          role="status"
          className="flex items-start gap-2.5 px-4 py-3 rounded-[8px] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] text-xs text-[var(--status-warning-text)]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Signed in as <strong>{currentUser.name}</strong> ({currentUser.role}). Accepting shelter deliveries and confirming final receipt require an NGO or shelter account.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 bg-[var(--surface)] border-[var(--border)]">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] mb-1">
            <span>Available to accept</span>
            <MapPin className="w-4 h-4 text-[var(--link-and-focus)]" aria-hidden="true" />
          </div>
          <div className="font-display text-3xl font-bold text-[var(--text)]">
            {availableDonations.length}
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Open batches awaiting shelter assignment
          </p>
        </Card>

        <Card className="p-4 bg-[var(--surface)] border-[var(--border)]">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] mb-1">
            <span>Incoming deliveries</span>
            <PackageCheck className="w-4 h-4 text-[var(--link-and-focus)]" aria-hidden="true" />
          </div>
          <div className="font-display text-3xl font-bold text-[var(--text)]">
            {incomingBatches.length}
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Batches assigned or in transit
          </p>
        </Card>

        <Card className="p-4 bg-[var(--surface)] border-[var(--border)]">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] mb-1">
            <span>Confirmed servings</span>
            <Utensils className="w-4 h-4 text-[var(--link-and-focus)]" aria-hidden="true" />
          </div>
          <div className="inline-flex px-2.5 py-0.5 rounded-[8px] bg-[var(--accent)] text-[var(--accent-text)] font-display text-2xl font-bold">
            {totalDeliveredMeals.toLocaleString()}
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Across {deliveredBatches.length} completed deliveries
          </p>
        </Card>
      </div>

      <div className="inline-flex flex-wrap p-1 rounded-[8px] bg-[var(--secondary-soft)] border border-[var(--border)] text-xs font-semibold">
        <button
          type="button"
          onClick={() => setTab("available")}
          className={`px-4 py-2 rounded-[6px] transition-colors cursor-pointer ${
            tab === "available"
              ? "bg-[var(--primary-button)] text-[var(--text-on-primary)]"
              : "text-[var(--text-on-secondary)] hover:bg-[var(--surface)]/50"
          }`}
        >
          Available ({availableDonations.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("incoming")}
          className={`px-4 py-2 rounded-[6px] transition-colors cursor-pointer ${
            tab === "incoming"
              ? "bg-[var(--primary-button)] text-[var(--text-on-primary)]"
              : "text-[var(--text-on-secondary)] hover:bg-[var(--surface)]/50"
          }`}
        >
          Incoming ({incomingBatches.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("distributed")}
          className={`px-4 py-2 rounded-[6px] transition-colors cursor-pointer ${
            tab === "distributed"
              ? "bg-[var(--primary-button)] text-[var(--text-on-primary)]"
              : "text-[var(--text-on-secondary)] hover:bg-[var(--surface)]/50"
          }`}
        >
          Verified history ({distributedBatches.length})
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
          {[1, 2, 3].map((i) => (
            <div key={i} className="fb-card p-6 space-y-3 animate-pulse">
              <div className="h-5 w-3/4 bg-[var(--secondary-soft)] rounded-[8px]" />
              <div className="h-4 w-24 bg-[var(--secondary-soft)] rounded-[8px]" />
              <div className="h-3 w-full bg-[var(--secondary-soft)] rounded-[8px]" />
            </div>
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <EmptyState
          icon={tab === "distributed" ? CheckCircle2 : Building2}
          title={
            tab === "available"
              ? "No open batches waiting for acceptance"
              : tab === "incoming"
              ? "No incoming deliveries in progress"
              : "No verified distributions archived yet"
          }
          message={
            tab === "available"
              ? "When dining partners publish surplus food, batches appear here for drop-off assignment."
              : tab === "incoming"
              ? "Accepted batches and en-route courier deliveries appear here until confirmed."
              : "Confirmed receipts are stored here as part of your shelter audit history."
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayed.map((item) => (
            <ListingCard
              key={item.id}
              listing={item}
              activeRole={currentUser ? currentUser.role : "ngo"}
              currentUser={currentUser}
              onAction={onAction}
              onNgoAccept={startNgoAccept}
              onNgoClaimAsVolunteer={handleClaimAsVolunteer}
              onNgoNotifyVolunteers={handleNotifyVolunteers}
              onOpenMap={setMapListing}
            />
          ))}
        </div>
      )}

      {acceptingListing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ngo-accept-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--overlay)] backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-[12px] bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-subtle)] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] bg-[var(--background)]">
              <h3 id="ngo-accept-title" className="font-display text-xl font-semibold text-[var(--text)]">
                Set shelter drop-off location
              </h3>
              <button
                type="button"
                onClick={() => setAcceptingListing(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-[8px] hover:bg-[var(--highlight-tint)] text-[var(--text-secondary)] hover:text-[var(--text)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmAccept} className="p-6 space-y-4" noValidate>
              <p className="text-xs text-[var(--text-secondary)]">
                Accepting <strong className="text-[var(--text)]">{acceptingListing.title}</strong> ({acceptingListing.meals} servings).
              </p>

              {dropoffError && (
                <div role="alert" className="p-3 rounded-[8px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] text-xs text-[var(--status-error-text)] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{dropoffError}</span>
                </div>
              )}

              <Input
                label="Shelter drop-off address"
                placeholder="e.g. Hope Shelter Kitchen, Main Gate"
                value={dropoffAddress}
                maxLength={FIELD_LIMITS.dropoffAddressMax}
                showCounter
                error={dropoffError}
                onChange={(e) => {
                  setDropoffAddress(e.target.value);
                  if (dropoffError) setDropoffError("");
                }}
                required
              />

              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="secondary" onClick={handleUseCurrentDropoff}>
                  <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Use current location</span>
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => setPickerOpen(true)}>
                  <MapPin className="w-3.5 h-3.5 text-[var(--link-and-focus)]" aria-hidden="true" />
                  <span>Pin on map</span>
                </Button>
              </div>

              {dropoffLatitude && dropoffLongitude && (
                <p className="text-xs font-mono text-[var(--link-and-focus)]">
                  Drop-off pin: {Number(dropoffLatitude).toFixed(4)}, {Number(dropoffLongitude).toFixed(4)}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" size="sm" onClick={() => setAcceptingListing(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" loading={submittingAccept}>
                  Accept and set drop-off
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CoordinatePicker
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onConfirm={({ latitude, longitude }) => {
          setDropoffLatitude(latitude.toFixed(6));
          setDropoffLongitude(longitude.toFixed(6));
          setPickerOpen(false);
          reverseGeocodeCoords(latitude, longitude).then((addr) => setDropoffAddress(addr));
        }}
        title="Choose shelter drop-off point"
        pinVar="--accent"
      />

      <DeliveryMapModal
        isOpen={Boolean(mapListing)}
        onClose={() => setMapListing(null)}
        listing={mapListing}
      />
    </div>
  );
}
