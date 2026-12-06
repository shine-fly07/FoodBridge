import React, { useState } from "react";
import { Building2, CheckCircle2, PackageCheck, Utensils, MapPin, Crosshair, X } from "lucide-react";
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

export function NgoView({ listings, onAction }) {
  const { currentUser, isAuthenticated, activeRole, setActiveRole, openAuthModal } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState("available"); // "available" | "incoming" | "distributed"
  const [acceptingListing, setAcceptingListing] = useState(null);
  const [dropoffAddress, setDropoffAddress] = useState("");
  const [dropoffLatitude, setDropoffLatitude] = useState("");
  const [dropoffLongitude, setDropoffLongitude] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [submittingAccept, setSubmittingAccept] = useState(false);
  const [mapListing, setMapListing] = useState(null);

  const isNgo = activeRole === "ngo";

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
    if (!isAuthenticated || currentUser?.role !== "ngo") {
      toast.info("Please sign in as an NGO to accept this order and set your drop-off location.");
      openAuthModal({
        role: "ngo",
        tab: "quick",
        onLoginSuccess: () => {
          setAcceptingListing(listing);
          setDropoffAddress(currentUser?.org || "");
        },
      });
      return;
    }
    setAcceptingListing(listing);
    setDropoffAddress(currentUser?.org || "");
    setDropoffLatitude("");
    setDropoffLongitude("");
  };

  const handleUseCurrentDropoff = () => {
    if (!navigator.geolocation) {
      toast.error("Browser location not supported.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setDropoffLatitude(coords.latitude.toFixed(6));
        setDropoffLongitude(coords.longitude.toFixed(6));
        reverseGeocodeCoords(coords.latitude, coords.longitude).then((addr) => {
          setDropoffAddress(addr);
          toast.success("Shelter drop-off location pinned.");
        });
      },
      (err) => toast.error(err.message || "Could not read location.")
    );
  };

  const handleConfirmAccept = async (e) => {
    e.preventDefault();
    if (!acceptingListing) return;
    if (!dropoffAddress.trim()) {
      toast.error("Please enter or pin your shelter drop-off address.");
      return;
    }
    setSubmittingAccept(true);
    try {
      await onAction(acceptingListing.id, "accept-ngo", {
        dropoffAddress: dropoffAddress.trim(),
        dropoffLatitude: dropoffLatitude ? Number(dropoffLatitude) : null,
        dropoffLongitude: dropoffLongitude ? Number(dropoffLongitude) : null,
        ngoOrg: currentUser?.org || currentUser?.name || "Community Shelter",
      });
      setAcceptingListing(null);
      setTab("incoming");
    } finally {
      setSubmittingAccept(false);
    }
  };

  const handleNotifyVolunteers = async (listing) => {
    try {
      await notifyVolunteersForListing(listing.id, currentUser);
      toast.success("Volunteers notified! Available couriers can now claim this route.");
    } catch (err) {
      toast.error(err.message || "Could not notify volunteers.");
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--color-border)]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold font-['Quicksand'] bg-purple-100 text-purple-800">
              Community Shelter &bull; NGO Hub
            </span>
          </div>
          <h1 className="font-['Fraunces'] text-2xl sm:text-3xl font-extrabold text-[var(--color-forest-text)]">
            Food Distribution &amp; Receipt Ledger
          </h1>
          <p className="text-xs sm:text-sm text-[var(--color-text-muted)] mt-1">
            Accept available orders to set your drop-off location, then either claim as a Volunteer or notify all Volunteers.
          </p>
        </div>

        {!isNgo && (
          <Button
            size="sm"
            variant="mango"
            onClick={() => setActiveRole("ngo")}
            className="self-start sm:self-auto font-bold"
          >
            Switch to NGO Mode
          </Button>
        )}
      </div>

      {/* Shelter Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 bg-[var(--color-bg-surface)] border-[var(--color-border)]">
          <div className="flex items-center justify-between text-xs font-bold font-['Quicksand'] text-[var(--color-text-muted)] uppercase tracking-wider mb-1">
            <span>Available to Accept</span>
            <MapPin className="w-4 h-4 text-[var(--color-tomato-orange)]" />
          </div>
          <div className="font-['Fraunces'] text-3xl font-bold text-[var(--color-tomato-orange)]">
            {availableDonations.length}
          </div>
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            Donations ready for NGO drop-off assignment
          </p>
        </Card>

        <Card className="p-4 bg-[var(--color-bg-surface)] border-[var(--color-border)]">
          <div className="flex items-center justify-between text-xs font-bold font-['Quicksand'] text-[var(--color-text-muted)] uppercase tracking-wider mb-1">
            <span>Incoming for Delivery</span>
            <PackageCheck className="w-4 h-4 text-purple-600" />
          </div>
          <div className="font-['Fraunces'] text-3xl font-bold text-purple-700">
            {incomingBatches.length}
          </div>
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            Couriers currently en route to your kitchen dock
          </p>
        </Card>

        <Card className="p-4 bg-[var(--color-bg-surface)] border-[var(--color-border)]">
          <div className="flex items-center justify-between text-xs font-bold font-['Quicksand'] text-[var(--color-text-muted)] uppercase tracking-wider mb-1">
            <span>Total Meals Delivered</span>
            <Utensils className="w-4 h-4 text-[var(--color-leaf-green)]" />
          </div>
          <div className="font-['Fraunces'] text-3xl font-bold text-[var(--color-leaf-green)]">
            {totalDeliveredMeals.toLocaleString()}
          </div>
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            Verified portions delivered ({deliveredBatches.length} orders)
          </p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="inline-flex flex-wrap p-1 rounded-[var(--radius-md)] bg-[var(--color-bg-subtle)] border border-[var(--color-border)] text-xs font-bold font-['Quicksand']">
        <button
          type="button"
          onClick={() => setTab("available")}
          className={`px-4 py-2 rounded-[var(--radius-sm)] transition-all cursor-pointer ${
            tab === "available"
              ? "bg-[var(--color-leaf-green)] text-white shadow-xs"
              : "text-[var(--color-text-muted)] hover:text-[var(--color-forest-text)]"
          }`}
        >
          Available Donations ({availableDonations.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("incoming")}
          className={`px-4 py-2 rounded-[var(--radius-sm)] transition-all cursor-pointer ${
            tab === "incoming"
              ? "bg-[var(--color-leaf-green)] text-white shadow-xs"
              : "text-[var(--color-text-muted)] hover:text-[var(--color-forest-text)]"
          }`}
        >
          Incoming Deliveries ({incomingBatches.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("distributed")}
          className={`px-4 py-2 rounded-[var(--radius-sm)] transition-all cursor-pointer ${
            tab === "distributed"
              ? "bg-[var(--color-leaf-green)] text-white shadow-xs"
              : "text-[var(--color-text-muted)] hover:text-[var(--color-forest-text)]"
          }`}
        >
          Verified History ({distributedBatches.length})
        </button>
      </div>

      {/* Content */}
      {displayed.length === 0 ? (
        <EmptyState
          icon={tab === "distributed" ? CheckCircle2 : Building2}
          title={
            tab === "available"
              ? "No open donations waiting for NGO acceptance"
              : tab === "incoming"
              ? "No incoming food batches awaiting confirmation"
              : "No completed distributions yet"
          }
          message={
            tab === "available"
              ? "When donors publish surplus food with a pickup location, it will appear here so you can accept it and set your drop-off location."
              : tab === "incoming"
              ? "Accepted batches and couriers en route to your kitchen will appear here."
              : "When you confirm received food batches, they will be archived here in your permanent verified audit record."
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayed.map((item) => (
            <ListingCard
              key={item.id}
              listing={item}
              activeRole="ngo"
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

      {/* NGO Drop-off Assignment Modal */}
      {acceptingListing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border)] shadow-[var(--shadow-warm-lg)] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)]">
              <h3 className="font-['Fraunces'] text-lg font-bold text-[var(--color-forest-text)]">
                Set Shelter Drop-off Location
              </h3>
              <button
                type="button"
                onClick={() => setAcceptingListing(null)}
                className="p-1 rounded-full hover:bg-[var(--color-border)] text-[var(--color-text-muted)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmAccept} className="p-5 space-y-4">
              <p className="text-xs text-[var(--color-text-muted)]">
                Accepting <strong className="text-[var(--color-forest-text)]">{acceptingListing.title}</strong> ({acceptingListing.meals} servings).
              </p>
              <Input
                label="Shelter Drop-off Address"
                placeholder="e.g. Hope Shelter Kitchen, Main Gate"
                value={dropoffAddress}
                onChange={(e) => setDropoffAddress(e.target.value)}
                required
              />
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="secondary" onClick={handleUseCurrentDropoff}>
                  <Crosshair className="w-3.5 h-3.5 text-[var(--color-leaf-green)]" />
                  <span>Use My Location</span>
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => setPickerOpen(true)}>
                  <MapPin className="w-3.5 h-3.5 text-[var(--color-tomato-orange)]" />
                  <span>Pin on Map</span>
                </Button>
              </div>
              {dropoffLatitude && dropoffLongitude && (
                <p className="text-[11px] font-mono text-[var(--color-leaf-green)]">
                  Drop-off pin: {Number(dropoffLatitude).toFixed(4)}, {Number(dropoffLongitude).toFixed(4)}
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" size="sm" onClick={() => setAcceptingListing(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" loading={submittingAccept}>
                  Accept &amp; Set Drop-off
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
        title="Choose shelter drop-off on the map"
        pinColor="#7B1FA2"
      />

      <DeliveryMapModal
        isOpen={Boolean(mapListing)}
        onClose={() => setMapListing(null)}
        listing={mapListing}
      />
    </div>
  );
}
