import React, { useState } from "react";
import { AlertCircle, Clock } from "lucide-react";
import { DonorForm } from "../components/DonorForm";
import { ListingCard } from "../components/ListingCard";
import { EmptyState } from "../components/ui/EmptyState";
import { Card } from "../components/ui/Card";
import { DeliveryMapModal } from "../components/map/DeliveryMapModal";
import { useAuth } from "../context/AuthContext";

export function DonateView({ listings, loading = false, onPostListing, onAction }) {
  const { currentUser } = useAuth();
  const [mapListing, setMapListing] = useState(null);

  const isRoleMismatch = Boolean(currentUser && currentUser.role !== "donor");

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div className="space-y-1.5">
          <span className="inline-flex px-2.5 py-0.5 rounded-[8px] text-xs font-semibold bg-[var(--secondary-soft)] text-[var(--text-on-secondary)] border border-[var(--border)]">
            Donor and canteen hub
          </span>
          <h1 className="font-display text-3xl sm:text-[36px] font-bold text-[var(--text)] leading-tight">
            Post and track surplus food
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-[70ch]">
            Publish surplus portions before kitchen closing so volunteer couriers and shelters can coordinate timely pickup.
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
            Signed in as <strong>{currentUser.name}</strong> ({currentUser.role}). Posting or cancelling food batches requires a food donor account.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-6">
          <DonorForm onPostListing={onPostListing} currentUser={currentUser} />

          <Card className="p-5 bg-[var(--surface)] border-[var(--border)] space-y-2.5">
            <h3 className="font-display text-base font-semibold text-[var(--text)] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
              <span>Safe food handling checklist</span>
            </h3>
            <ul className="text-xs text-[var(--text-secondary)] space-y-1.5 list-disc pl-4 leading-relaxed">
              <li>Hold cooked items at safe temperatures above 60°C or chilled below 5°C.</li>
              <li>Pack food in sealed thermal carriers or sanitized food-grade trays.</li>
              <li>Enter realistic portion counts so shelters can plan meal allocation.</li>
            </ul>
          </Card>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between gap-4 pb-2">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--text)]">
                Active kitchen listings
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Posted surplus batches and current courier handoff status
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-[8px] bg-[var(--secondary-soft)] text-[var(--text-on-secondary)] border border-[var(--border)]">
              {listings.length} batches
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" aria-busy="true">
              {[1, 2].map((i) => (
                <div key={i} className="fb-card p-6 space-y-3 animate-pulse">
                  <div className="h-5 w-3/4 bg-[var(--secondary-soft)] rounded-[8px]" />
                  <div className="h-4 w-28 bg-[var(--secondary-soft)] rounded-[8px]" />
                  <div className="h-3 w-full bg-[var(--secondary-soft)] rounded-[8px]" />
                </div>
              ))}
            </div>
          ) : listings.length === 0 ? (
            <EmptyState
              title="No surplus batches listed"
              message="No active batches are currently posted. Use the form on the left to publish surplus portions for courier pickup."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {listings.map((item) => (
                <ListingCard
                  key={item.id}
                  listing={item}
                  activeRole={currentUser ? currentUser.role : "donor"}
                  currentUser={currentUser}
                  onAction={onAction}
                  onOpenMap={setMapListing}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <DeliveryMapModal
        isOpen={Boolean(mapListing)}
        onClose={() => setMapListing(null)}
        listing={mapListing}
      />
    </div>
  );
}
