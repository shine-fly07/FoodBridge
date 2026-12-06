import React, { useState } from "react";
import {
  MapPin,
  Clock,
  Truck,
  Building2,
  Utensils,
  CheckCircle2,
  User,
  Navigation,
  BellRing,
} from "lucide-react";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";
import { Badge } from "./ui/Badge";
import { ExpiryBadge } from "./ui/ExpiryBadge";
import { ListingContacts } from "./ListingContacts";

function formatStepTime(ts) {
  if (!ts) return "";
  try {
    return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch (_e) {
    return "";
  }
}

export function ListingCard({
  listing,
  activeRole,
  currentUser,
  onAction,
  onNgoAccept,
  onNgoClaimAsVolunteer,
  onNgoNotifyVolunteers,
  onOpenMap,
}) {
  const [loading, setLoading] = useState(false);

  const expiresAt = listing.expiresAt || listing.expires_at || listing.safe_until;
  const pickupAddress = listing.pickupAddress || listing.pickup_address || "Campus Canteen";
  const dropoffAddress = listing.dropoffAddress || listing.dropoff_address || null;
  const donorLabel = listing.donor?.name || listing.donor?.org || listing.donor_name || listing.donor_org || "Campus Dining";
  const volunteerLabel = listing.volunteer?.name || listing.volunteer_name || null;
  const ngoLabel = listing.ngo?.org || listing.ngo_org || null;

  const hasCoords =
    (listing.pickupLatitude != null && listing.pickupLongitude != null) ||
    (listing.dropoffLatitude != null && listing.dropoffLongitude != null);

  const isAvailable = listing.status === "available";
  const isAccepted = listing.status === "accepted" || listing.status === "claimed";
  const isArrivedPickup = listing.status === "arrived_at_pickup";
  const isPickedUp = listing.status === "picked_up" || listing.status === "collected";
  const isOutForDelivery = listing.status === "out_for_delivery";
  const isArrivedDropoff = listing.status === "arrived_at_dropoff";
  const isDelivered = listing.status === "delivered";
  const isDistributed = listing.status === "distributed";

  const handleActionClick = async (actionType) => {
    setLoading(true);
    try {
      await onAction(listing.id, actionType);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = () => {
    switch (listing.status) {
      case "available":
        return <Badge variant="leaf">Available</Badge>;
      case "accepted":
      case "claimed":
        return <Badge variant="warning">Order Accepted &bull; En Route</Badge>;
      case "arrived_at_pickup":
        return <Badge variant="warning">Arrived at Pickup</Badge>;
      case "picked_up":
      case "collected":
        return <Badge variant="mango">Picked Up</Badge>;
      case "out_for_delivery":
        return <Badge variant="mango">Out for Delivery</Badge>;
      case "arrived_at_dropoff":
        return <Badge variant="warning">At Delivery Location</Badge>;
      case "delivered":
        return <Badge variant="success">Delivered</Badge>;
      case "distributed":
        return <Badge variant="success">Distributed &bull; Delivered</Badge>;
      case "cancelled":
        return <Badge variant="neutral">Cancelled</Badge>;
      case "expired":
        return <Badge variant="danger">Expired</Badge>;
      default:
        return <Badge variant="neutral">{listing.status}</Badge>;
    }
  };

  const showTimeline = !["available", "cancelled", "expired"].includes(listing.status);
  const timelineSteps = [
    { label: "Available", done: true, ts: listing.createdAt || listing.created_at },
    {
      label: "Accepted",
      done: isAccepted || isArrivedPickup || isPickedUp || isOutForDelivery || isArrivedDropoff || isDelivered || isDistributed,
      ts: listing.acceptedAt || listing.claimedAt || listing.claimed_at,
    },
    {
      label: "Arrived at Pickup",
      done: isArrivedPickup || isPickedUp || isOutForDelivery || isArrivedDropoff || isDelivered || isDistributed,
      ts: listing.arrivedAtPickupAt,
    },
    {
      label: "Picked Up",
      done: isPickedUp || isOutForDelivery || isArrivedDropoff || isDelivered || isDistributed,
      ts: listing.collectedAt || listing.collected_at,
    },
    {
      label: "Out for Delivery",
      done: isOutForDelivery || isArrivedDropoff || isDelivered || isDistributed,
      ts: listing.outForDeliveryAt || listing.deliveredAt || listing.distributedAt,
    },
  ];

  return (
    <Card hoverable className="food-listing-card flex flex-col justify-between border-[var(--color-border)] bg-[var(--color-bg-surface)]">
      <div>
        <div className="flex items-start justify-between gap-3 mb-2">
          <h3 className="font-['Fraunces'] text-base font-bold text-[var(--color-forest-text)] leading-snug">
            {listing.title}
          </h3>
          {getStatusBadge()}
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[var(--radius-sm)] bg-[var(--color-bg-subtle)] text-xs font-bold font-['Quicksand'] text-[var(--color-forest-text)] border border-[var(--color-border)]">
            <Utensils className="w-3.5 h-3.5 text-[var(--color-leaf-green)]" />
            <span>{listing.meals} Verified Servings</span>
          </span>

          {isAvailable && expiresAt && <ExpiryBadge expiresAt={expiresAt} />}

          {expiresAt && (
            <span className="pickup-window">
              <Clock className="w-3 h-3" />
              <span>Pickup by {formatStepTime(expiresAt)}</span>
            </span>
          )}
        </div>

        <div className="space-y-1.5 text-xs text-[var(--color-text-muted)] font-['Inter'] mb-3">
          <div className="flex items-start gap-1.5">
            <MapPin className="w-4 h-4 text-[var(--color-tomato-orange)] shrink-0 mt-0.5" />
            <span className="text-[var(--color-forest-text)] font-medium">{pickupAddress}</span>
          </div>

          {dropoffAddress && (
            <div className="flex items-start gap-1.5">
              <Building2 className="w-4 h-4 text-[var(--color-leaf-green)] shrink-0 mt-0.5" />
              <span className="text-[var(--color-forest-text)] font-medium">Drop-off: {dropoffAddress}</span>
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <User className="w-4 h-4 text-[var(--color-leaf-green)] shrink-0" />
            <span>
              Donor: <strong className="text-[var(--color-forest-text)]">{donorLabel}</strong>
            </span>
          </div>

          {listing.notes && (
            <p className="p-2 rounded-[var(--radius-sm)] bg-[var(--color-bg-subtle)]/60 border border-[var(--color-border)] text-[11px] text-[var(--color-text-muted)] italic">
              &ldquo;{listing.notes}&rdquo;
            </p>
          )}

          {volunteerLabel && (
            <div className="text-[11px] text-[var(--color-text-muted)] pt-1 flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-[var(--color-leaf-green)]" />
              <span>Courier: <strong>{volunteerLabel}</strong></span>
            </div>
          )}

          {ngoLabel && (
            <div className="text-[11px] text-[var(--color-text-muted)] flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-purple-600" />
              <span>Recipient: <strong>{ngoLabel}</strong></span>
            </div>
          )}

          <ListingContacts listing={listing} />
        </div>

        {/* Responsive 5-step timeline (fits cleanly at 390px without overflow) */}
        {showTimeline && (
          <div className="pt-2 pb-1">
            <div className="grid grid-cols-5 gap-1 text-center">
              {timelineSteps.map((step, i) => (
                <div key={step.label} className="flex flex-col items-center min-w-0 relative">
                  {i > 0 && (
                    <span
                      className={`absolute top-1.5 right-1/2 w-full h-0.5 -z-0 ${
                        step.done ? "bg-[var(--color-leaf-green)]" : "bg-[var(--color-border)]"
                      }`}
                    />
                  )}
                  <span
                    className={`w-3 h-3 rounded-full z-10 border ${
                      step.done
                        ? "bg-[var(--color-leaf-green)] border-[var(--color-leaf-green)]"
                        : "bg-[var(--color-bg-surface)] border-[var(--color-border)]"
                    }`}
                  />
                  <span className="text-[9px] font-semibold text-[var(--color-forest-text)] leading-tight mt-1 break-words">
                    {step.label}
                  </span>
                  {step.ts && (
                    <span className="text-[8px] text-[var(--color-text-muted)] font-mono">
                      {formatStepTime(step.ts)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="pt-3 border-t border-[var(--color-border)] mt-2 space-y-2">
        {hasCoords && onOpenMap && (
          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs font-bold"
            onClick={() => onOpenMap(listing)}
          >
            <Navigation className="w-3.5 h-3.5 text-[var(--color-leaf-green)]" />
            <span>View Route Map</span>
          </Button>
        )}

        {/* Volunteer / Delivery Partner Actions */}
        {activeRole === "volunteer" && (isAvailable || (isAccepted && !listing.volunteer?.id)) && (
          <Button variant="primary" size="sm" className="w-full font-bold" loading={loading} onClick={() => handleActionClick("claim")}>
            <Truck className="w-3.5 h-3.5" />
            <span>Accept Pickup &bull; Claim</span>
          </Button>
        )}

        {activeRole === "volunteer" && isAccepted && listing.volunteer?.id && (
          <Button variant="mango" size="sm" className="w-full font-bold" loading={loading} onClick={() => handleActionClick("arrive")}>
            <MapPin className="w-3.5 h-3.5" />
            <span>Arrived at Pickup</span>
          </Button>
        )}

        {activeRole === "volunteer" && isArrivedPickup && (
          <Button variant="mango" size="sm" className="w-full font-bold" loading={loading} onClick={() => handleActionClick("collect")}>
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Mark Food Picked Up</span>
          </Button>
        )}

        {activeRole === "volunteer" && isPickedUp && (
          <Button variant="primary" size="sm" className="w-full font-bold" loading={loading} onClick={() => handleActionClick("start-delivery")}>
            <Truck className="w-3.5 h-3.5" />
            <span>Start Delivery</span>
          </Button>
        )}

        {activeRole === "volunteer" && isOutForDelivery && (
          <Button variant="mango" size="sm" className="w-full font-bold" loading={loading} onClick={() => handleActionClick("arrive-dropoff")}>
            <MapPin className="w-3.5 h-3.5" />
            <span>Arrived at Drop-off</span>
          </Button>
        )}

        {activeRole === "volunteer" && isArrivedDropoff && (
          <Button variant="primary" size="sm" className="w-full font-bold" loading={loading} onClick={() => handleActionClick("deliver")}>
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Complete Delivery</span>
          </Button>
        )}

        {/* NGO Actions */}
        {activeRole === "ngo" && isAvailable && onNgoAccept && (
          <Button variant="primary" size="sm" className="w-full font-bold" onClick={() => onNgoAccept(listing)}>
            <Building2 className="w-3.5 h-3.5" />
            <span>Accept &amp; Set Drop-off Location</span>
          </Button>
        )}

        {activeRole === "ngo" && isAccepted && !listing.volunteer?.id && (
          <div className="grid grid-cols-2 gap-2">
            {onNgoClaimAsVolunteer && (
              <Button variant="secondary" size="sm" className="text-[11px] font-bold" onClick={() => onNgoClaimAsVolunteer(listing)}>
                <Truck className="w-3 h-3" />
                <span>Claim Self</span>
              </Button>
            )}
            {onNgoNotifyVolunteers && (
              <Button variant="mango" size="sm" className="text-[11px] font-bold" onClick={() => onNgoNotifyVolunteers(listing)}>
                <BellRing className="w-3 h-3" />
                <span>Notify Couriers</span>
              </Button>
            )}
          </div>
        )}

        {activeRole === "ngo" && (isDelivered || isPickedUp || isArrivedDropoff) && (
          <Button
            variant="primary"
            size="sm"
            className="w-full font-bold bg-purple-700 hover:bg-purple-800"
            loading={loading}
            onClick={() => handleActionClick("distribute")}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Confirm Receipt</span>
          </Button>
        )}

        {(isDelivered || isDistributed) && (
          <div className="flex items-center justify-center gap-1.5 py-1.5 px-2 text-xs font-bold font-['Quicksand'] text-emerald-800 bg-emerald-50 rounded-[var(--radius-sm)] border border-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Delivered &bull; Delivery done successfully</span>
          </div>
        )}

        {activeRole === "donor" && isAvailable && (
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11px] font-semibold text-[var(--color-text-muted)]">
              Awaiting courier or NGO claim
            </span>
            <Button
              variant="outline"
              size="sm"
              loading={loading}
              onClick={() => handleActionClick("cancel")}
              className="text-red-700 border-red-200 hover:bg-red-50 text-[11px] py-1 px-2.5 font-bold min-h-[34px]"
            >
              Cancel Batch
            </Button>
          </div>
        )}

        {activeRole === "donor" && isAccepted && (
          <div className="text-center text-[11px] font-semibold text-[var(--color-text-muted)] py-1">
            Accepted &bull; Courier en route to pickup
          </div>
        )}

        {listing.status === "cancelled" && (
          <div className="text-center py-1.5 text-xs font-semibold text-stone-500 bg-stone-100 rounded-[var(--radius-sm)] border border-stone-200">
            Cancelled by Donor
          </div>
        )}

        {listing.status === "expired" && (
          <div className="text-center py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 rounded-[var(--radius-sm)] border border-rose-200">
            Expired past safe consumption window
          </div>
        )}
      </div>
    </Card>
  );
}
