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
  AlertTriangle,
  XCircle,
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
  const pickupAddress = listing.pickupAddress || listing.pickup_address || "Campus kitchen pickup dock";
  const pickupDisplay = listing.pickupShortLabel || pickupAddress;
  const dropoffAddress = listing.dropoffAddress || listing.dropoff_address || null;
  const dropoffDisplay = listing.dropoffShortLabel || dropoffAddress;
  const donorLabel = listing.donor?.name || listing.donor?.org || listing.donor_name || listing.donor_org || "Partner kitchen";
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
        return (
          <Badge variant="success">
            <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Available</span>
          </Badge>
        );
      case "accepted":
      case "claimed":
        return (
          <Badge variant="info">
            <Truck className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Accepted</span>
          </Badge>
        );
      case "arrived_at_pickup":
        return (
          <Badge variant="warning">
            <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>At pickup</span>
          </Badge>
        );
      case "picked_up":
      case "collected":
        return (
          <Badge variant="accent">
            <Truck className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Picked up</span>
          </Badge>
        );
      case "out_for_delivery":
        return (
          <Badge variant="accent">
            <Truck className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>In transit</span>
          </Badge>
        );
      case "arrived_at_dropoff":
        return (
          <Badge variant="warning">
            <Building2 className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>At drop-off</span>
          </Badge>
        );
      case "delivered":
        return (
          <Badge variant="success">
            <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Delivered</span>
          </Badge>
        );
      case "distributed":
        return (
          <Badge variant="success">
            <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Distributed</span>
          </Badge>
        );
      case "cancelled":
        return (
          <Badge variant="neutral">
            <XCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Cancelled</span>
          </Badge>
        );
      case "expired":
        return (
          <Badge variant="danger">
            <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Expired</span>
          </Badge>
        );
      default:
        return <Badge variant="neutral">{listing.status}</Badge>;
    }
  };

  const showTimeline = !["available", "cancelled", "expired"].includes(listing.status);
  const timelineSteps = [
    { label: "Posted", done: true, ts: listing.createdAt || listing.created_at },
    {
      label: "Accepted",
      done: isAccepted || isArrivedPickup || isPickedUp || isOutForDelivery || isArrivedDropoff || isDelivered || isDistributed,
      ts: listing.acceptedAt || listing.claimedAt || listing.claimed_at,
    },
    {
      label: "At pickup",
      done: isArrivedPickup || isPickedUp || isOutForDelivery || isArrivedDropoff || isDelivered || isDistributed,
      ts: listing.arrivedAtPickupAt,
    },
    {
      label: "Collected",
      done: isPickedUp || isOutForDelivery || isArrivedDropoff || isDelivered || isDistributed,
      ts: listing.collectedAt || listing.collected_at,
    },
    {
      label: "Delivered",
      done: isOutForDelivery || isArrivedDropoff || isDelivered || isDistributed,
      ts: listing.outForDeliveryAt || listing.deliveredAt || listing.distributedAt,
    },
  ];

  return (
    <Card hoverable className="flex flex-col justify-between bg-[var(--surface)] border-[var(--border)]">
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3 className="font-display text-lg font-semibold text-[var(--text)] leading-snug">
            {listing.title}
          </h3>
          {getStatusBadge()}
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-[var(--secondary-soft)] text-xs font-semibold text-[var(--text-on-secondary)] border border-[var(--border)]">
            <Utensils className="w-3.5 h-3.5 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
            <span>{listing.meals} servings</span>
          </span>

          {isAvailable && expiresAt && <ExpiryBadge expiresAt={expiresAt} />}

          {expiresAt && (
            <span className="pickup-window">
              <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Pickup by {formatStepTime(expiresAt)}</span>
            </span>
          )}
        </div>

        <div className="space-y-2 text-xs text-[var(--text-secondary)] mb-3">
          <div className="flex items-start gap-2" title={pickupAddress}>
            <MapPin className="w-4 h-4 text-[var(--link-and-focus)] shrink-0 mt-0.5" aria-hidden="true" />
            <span className="text-[var(--text)] font-medium">{pickupDisplay}</span>
          </div>

          {dropoffDisplay && (
            <div className="flex items-start gap-2" title={dropoffAddress}>
              <Building2 className="w-4 h-4 text-[var(--link-and-focus)] shrink-0 mt-0.5" aria-hidden="true" />
              <span className="text-[var(--text)] font-medium">Drop-off: {dropoffDisplay}</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
            <span>
              Donor: <strong className="text-[var(--text)]">{donorLabel}</strong>
            </span>
          </div>

          {listing.notes && (
            <p className="p-2.5 rounded-[8px] bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text-secondary)]">
              {listing.notes}
            </p>
          )}

          {volunteerLabel && (
            <div className="text-xs text-[var(--text-secondary)] pt-1 flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
              <span>
                Courier: <strong className="text-[var(--text)]">{volunteerLabel}</strong>
              </span>
            </div>
          )}

          {ngoLabel && (
            <div className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[var(--link-and-focus)] shrink-0" aria-hidden="true" />
              <span>
                Shelter: <strong className="text-[var(--text)]">{ngoLabel}</strong>
              </span>
            </div>
          )}

          <ListingContacts listing={listing} />
        </div>

        {showTimeline && (
          <div className="pt-2 pb-1">
            <div className="grid grid-cols-5 gap-1 text-center">
              {timelineSteps.map((step, i) => (
                <div key={step.label} className="flex flex-col items-center min-w-0 relative">
                  {i > 0 && (
                    <span
                      className={`absolute top-1.5 right-1/2 w-full h-0.5 ${
                        step.done ? "bg-[var(--link-and-focus)]" : "bg-[var(--border)]"
                      }`}
                    />
                  )}
                  <span
                    className={`w-3 h-3 rounded-full z-10 border ${
                      step.done
                        ? "bg-[var(--link-and-focus)] border-[var(--link-and-focus)]"
                        : "bg-[var(--surface)] border-[var(--border-input)]"
                    }`}
                  />
                  <span className="text-[11px] font-medium text-[var(--text)] leading-tight mt-1 break-words">
                    {step.label}
                  </span>
                  {step.ts && (
                    <span className="text-[10px] text-[var(--text-secondary)] font-mono">
                      {formatStepTime(step.ts)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-[var(--border)] mt-3 space-y-2">
        {hasCoords && onOpenMap && (
          <Button variant="outline" size="sm" className="w-full" onClick={() => onOpenMap(listing)}>
            <Navigation className="w-3.5 h-3.5 text-[var(--link-and-focus)]" aria-hidden="true" />
            <span>View route map</span>
          </Button>
        )}

        {activeRole === "volunteer" && (isAvailable || (isAccepted && !listing.volunteer?.id)) && (
          <Button variant="primary" size="sm" className="w-full" loading={loading} onClick={() => handleActionClick("claim")}>
            <Truck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Claim pickup</span>
          </Button>
        )}

        {activeRole === "volunteer" && isAccepted && listing.volunteer?.id && (
          <Button variant="accent" size="sm" className="w-full" loading={loading} onClick={() => handleActionClick("arrive")}>
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Confirm arrival at pickup</span>
          </Button>
        )}

        {activeRole === "volunteer" && isArrivedPickup && (
          <Button variant="accent" size="sm" className="w-full" loading={loading} onClick={() => handleActionClick("collect")}>
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Mark food collected</span>
          </Button>
        )}

        {activeRole === "volunteer" && isPickedUp && (
          <Button variant="primary" size="sm" className="w-full" loading={loading} onClick={() => handleActionClick("start-delivery")}>
            <Truck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Start delivery to shelter</span>
          </Button>
        )}

        {activeRole === "volunteer" && isOutForDelivery && (
          <Button variant="accent" size="sm" className="w-full" loading={loading} onClick={() => handleActionClick("arrive-dropoff")}>
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Confirm arrival at drop-off</span>
          </Button>
        )}

        {activeRole === "volunteer" && isArrivedDropoff && (
          <Button variant="primary" size="sm" className="w-full" loading={loading} onClick={() => handleActionClick("deliver")}>
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Complete delivery</span>
          </Button>
        )}

        {activeRole === "ngo" && isAvailable && onNgoAccept && (
          <Button variant="primary" size="sm" className="w-full" onClick={() => onNgoAccept(listing)}>
            <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Accept and set drop-off</span>
          </Button>
        )}

        {activeRole === "ngo" && isAccepted && !listing.volunteer?.id && (
          <div className="grid grid-cols-2 gap-2">
            {onNgoClaimAsVolunteer && (
              <Button variant="secondary" size="sm" onClick={() => onNgoClaimAsVolunteer(listing)}>
                <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Self-collect</span>
              </Button>
            )}
            {onNgoNotifyVolunteers && (
              <Button variant="accent" size="sm" onClick={() => onNgoNotifyVolunteers(listing)}>
                <BellRing className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Alert couriers</span>
              </Button>
            )}
          </div>
        )}

        {activeRole === "ngo" && (isDelivered || isPickedUp || isArrivedDropoff) && (
          <Button
            variant="primary"
            size="sm"
            className="w-full"
            loading={loading}
            onClick={() => handleActionClick("distribute")}
          >
            <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Confirm shelter receipt</span>
          </Button>
        )}

        {(isDelivered || isDistributed) && (
          <div className="flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-[var(--status-success-text)] bg-[var(--status-success-bg)] rounded-[8px] border border-[var(--status-success-border)]">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Delivery verified and logged</span>
          </div>
        )}

        {activeRole === "donor" && isAvailable && currentUser && (listing.donor?.id === currentUser.id || listing.donor_id === currentUser.id) && (
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs text-[var(--text-secondary)]">Awaiting courier or NGO claim</span>
            <Button
              variant="danger"
              size="sm"
              loading={loading}
              onClick={() => handleActionClick("cancel")}
              className="min-h-[34px]"
            >
              Cancel batch
            </Button>
          </div>
        )}

        {activeRole === "donor" && isAccepted && (
          <div className="text-center text-xs font-medium text-[var(--text-secondary)] py-1">
            Accepted; courier en route to pickup
          </div>
        )}

        {listing.status === "cancelled" && (
          <div className="flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-[var(--text-on-secondary)] bg-[var(--secondary-soft)] rounded-[8px] border border-[var(--border)]">
            <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Cancelled by donor</span>
          </div>
        )}

        {listing.status === "expired" && (
          <div className="flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-[var(--status-error-text)] bg-[var(--status-error-bg)] rounded-[8px] border border-[var(--status-error-border)]">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Expired past safe window</span>
          </div>
        )}
      </div>
    </Card>
  );
}
