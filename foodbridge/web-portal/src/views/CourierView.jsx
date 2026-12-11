import React, { useState } from "react";
import { AlertCircle, Truck } from "lucide-react";
import { ListingCard } from "../components/ListingCard";
import { EmptyState } from "../components/ui/EmptyState";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { DeliveryMapModal } from "../components/map/DeliveryMapModal";
import { useAuth } from "../context/AuthContext";

export function CourierView({ listings, loading = false, onAction }) {
  const { currentUser } = useAuth();
  const [filter, setFilter] = useState("available");
  const [mapListing, setMapListing] = useState(null);

  const isRoleMismatch = Boolean(currentUser && currentUser.role !== "volunteer");

  const availableListings = listings.filter(
    (l) => l.status === "available" || (l.status === "accepted" && !l.volunteer?.id)
  );
  const acceptedListings = listings.filter(
    (l) => ["accepted", "claimed", "arrived_at_pickup"].includes(l.status) && l.volunteer?.id
  );
  const inTransitListings = listings.filter((l) =>
    ["collected", "picked_up", "out_for_delivery", "arrived_at_dropoff"].includes(l.status)
  );
  const completed = listings.filter((l) => ["delivered", "distributed"].includes(l.status));
  const mealsDelivered = completed.reduce((sum, l) => sum + (Number(l.meals) || 0), 0);

  const displayedListings =
    filter === "available"
      ? availableListings
      : filter === "my_pickups"
      ? [...acceptedListings, ...inTransitListings]
      : listings;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div className="space-y-1.5">
          <span className="inline-flex px-2.5 py-0.5 rounded-[8px] text-xs font-semibold bg-[var(--secondary-soft)] text-[var(--text-on-secondary)] border border-[var(--border)]">
            Delivery partner network
          </span>
          <h1 className="font-display text-3xl sm:text-[36px] font-bold text-[var(--text)] leading-tight">
            Courier dispatch board
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-[70ch]">
            Claim nearby surplus pickups, log collection at the kitchen dock, and complete shelter drop-off.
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
            Signed in as <strong>{currentUser.name}</strong> ({currentUser.role}). Claiming pickups and updating route milestones require a volunteer courier account.
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 bg-[var(--surface)] border-[var(--border)]">
          <div className="text-xs font-semibold text-[var(--text-secondary)] mb-1">
            Open pickups
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
            {availableListings.length}
          </div>
          <div className="text-xs text-[var(--text-secondary)] mt-1">Ready for claim</div>
        </Card>

        <Card className="p-4 bg-[var(--surface)] border-[var(--border)]">
          <div className="text-xs font-semibold text-[var(--text-secondary)] mb-1">
            En route to dock
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
            {acceptedListings.length}
          </div>
          <div className="text-xs text-[var(--text-secondary)] mt-1">Assigned pickups</div>
        </Card>

        <Card className="p-4 bg-[var(--surface)] border-[var(--border)]">
          <div className="text-xs font-semibold text-[var(--text-secondary)] mb-1">
            In transit
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
            {inTransitListings.length}
          </div>
          <div className="text-xs text-[var(--text-secondary)] mt-1">Heading to shelter</div>
        </Card>

        <Card className="p-4 bg-[var(--surface)] border-[var(--border)]">
          <div className="text-xs font-semibold text-[var(--text-secondary)] mb-1">
            Meals delivered
          </div>
          <div className="inline-flex px-2.5 py-0.5 rounded-[8px] bg-[var(--accent)] text-[var(--accent-text)] font-display text-2xl font-bold">
            {mealsDelivered.toLocaleString()}
          </div>
          <div className="text-xs text-[var(--text-secondary)] mt-1">
            {completed.length} completed orders
          </div>
        </Card>
      </div>

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="inline-flex flex-wrap p-1 rounded-[8px] bg-[var(--secondary-soft)] border border-[var(--border)] text-xs font-semibold">
          <button
            type="button"
            onClick={() => setFilter("available")}
            className={`px-3 py-1.5 rounded-[6px] transition-colors cursor-pointer ${
              filter === "available"
                ? "bg-[var(--primary-button)] text-[var(--text-on-primary)]"
                : "text-[var(--text-on-secondary)] hover:bg-[var(--surface)]/50"
            }`}
          >
            Available ({availableListings.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("my_pickups")}
            className={`px-3 py-1.5 rounded-[6px] transition-colors cursor-pointer ${
              filter === "my_pickups"
                ? "bg-[var(--primary-button)] text-[var(--text-on-primary)]"
                : "text-[var(--text-on-secondary)] hover:bg-[var(--surface)]/50"
            }`}
          >
            Active deliveries ({acceptedListings.length + inTransitListings.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 rounded-[6px] transition-colors cursor-pointer ${
              filter === "all"
                ? "bg-[var(--primary-button)] text-[var(--text-on-primary)]"
                : "text-[var(--text-on-secondary)] hover:bg-[var(--surface)]/50"
            }`}
          >
            All batches ({listings.length})
          </button>
        </div>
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
      ) : displayedListings.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No deliveries match this filter"
          message={
            filter === "available"
              ? "All open batches have already been claimed. Check back after the next dining service or view All batches."
              : "You have no pickups in progress right now. Switch to Available to claim a nearby rescue."
          }
          action={
            filter !== "all" ? (
              <Button variant="secondary" size="sm" onClick={() => setFilter("all")}>
                View all batches
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedListings.map((item) => (
            <ListingCard
              key={item.id}
              listing={item}
              activeRole={currentUser ? currentUser.role : "volunteer"}
              currentUser={currentUser}
              onAction={onAction}
              onOpenMap={setMapListing}
            />
          ))}
        </div>
      )}

      <DeliveryMapModal
        isOpen={Boolean(mapListing)}
        onClose={() => setMapListing(null)}
        listing={mapListing}
      />
    </div>
  );
}
