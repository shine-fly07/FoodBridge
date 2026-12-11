import React, { useState } from "react";
<<<<<<< HEAD
import { MapPin, Truck, Building2, Utensils, CheckCircle2, User, ChevronDown } from "lucide-react";
=======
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
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";
import { Badge } from "./ui/Badge";
import { ExpiryBadge } from "./ui/ExpiryBadge";
<<<<<<< HEAD
import { Input } from "./ui/FormField";
=======
import { ListingContacts } from "./ListingContacts";
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff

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
  const [dropoffAddress, setDropoffAddress] = useState("");
  const [showDeliveryDetails, setShowDeliveryDetails] = useState(false);

  const expiresAt = listing.expiresAt || listing.expires_at || listing.safe_until;
<<<<<<< HEAD
  const donorName = listing.donor_name || listing.donor?.name || listing.donor_org || listing.donor?.org || "Campus Dining";
  const volunteerName = listing.volunteer_name || listing.volunteer?.name;
  const ngoName = listing.ngo_org || listing.ngo?.org;
  const deliveryAddress = listing.dropoffAddress || listing.dropoff_address;
  const volunteerReportedAt = listing.deliveredAt || listing.delivered_at;
  const ngoConfirmedAt = listing.distributedAt || listing.distributed_at;
  const isAssignedVolunteer = Number(listing.volunteer?.id ?? listing.volunteer_id) === Number(currentUser?.id);
  const isAssignedNgo = Number(listing.ngo?.id ?? listing.ngo_id) === Number(currentUser?.id);
  const isAvailable = listing.status === "available";
  const isAccepted = listing.status === "accepted";
  const isClaimed = listing.status === "claimed";
  const isCollected = listing.status === "collected";
=======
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
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
  const isDelivered = listing.status === "delivered";
  const isDistributed = listing.status === "distributed";

  const handleActionClick = async (actionType, details) => {
    setLoading(true);
    try {
      await onAction(listing.id, actionType, details);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = () => {
    switch (listing.status) {
      case "available":
<<<<<<< HEAD
        return <Badge variant="leaf">Awaiting NGO Acceptance</Badge>;
      case "accepted":
        return <Badge variant="leaf">Accepted by NGO</Badge>;
=======
        return (
          <Badge variant="success">
            <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Available</span>
          </Badge>
        );
      case "accepted":
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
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
<<<<<<< HEAD
        return <Badge variant="mango">Collected &bull; Transit</Badge>;
      case "delivered":
        return <Badge variant="warning">Awaiting NGO Receipt Confirmation</Badge>;
      case "distributed":
        return <Badge variant="success">NGO Confirmed Food Received</Badge>;
=======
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
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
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

<<<<<<< HEAD
          {(isAvailable || isAccepted) && expiresAt && <ExpiryBadge expiresAt={expiresAt} />}
        </div>

        {/* Pickup & Donor Info */}
        <div className="space-y-1.5 text-xs text-[var(--color-text-muted)] font-['Inter'] mb-3">
          <div className="flex items-start gap-1.5">
            <MapPin className="w-4 h-4 text-[var(--color-tomato-orange)] shrink-0 mt-0.5" />
            <span className="text-[var(--color-forest-text)] font-medium">
              <strong>Pickup:</strong> {listing.pickup_address || listing.pickupAddress || "Campus Canteen"}
            </span>
          </div>

          {deliveryAddress && (
            <div className="flex items-start gap-1.5">
              <MapPin className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
              <span className="text-[var(--color-forest-text)] font-medium">
                <strong>Drop-off:</strong> {deliveryAddress}
              </span>
            </div>
          )}

          {activeRole === "volunteer" && (isClaimed || isCollected || isDelivered) && !isAssignedVolunteer && (
            <div className="text-center text-[11px] font-semibold text-[var(--color-text-muted)] py-1">
              {isClaimed ? "Already claimed by another volunteer" : "Another volunteer is delivering this donation"}
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <User className="w-4 h-4 text-[var(--color-leaf-green)] shrink-0" />
            <span>
              Donor: <strong className="text-[var(--color-forest-text)]">{donorName}</strong>
=======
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
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
            </span>
          </div>

          {listing.notes && (
            <p className="p-2.5 rounded-[8px] bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text-secondary)]">
              {listing.notes}
            </p>
          )}

<<<<<<< HEAD
          {volunteerName && (
            <div className="text-[11px] text-[var(--color-text-muted)] pt-1 flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-[var(--color-leaf-green)]" />
              <span>Courier: <strong>{volunteerName}</strong></span>
            </div>
          )}

          {ngoName && (
            <div className="text-[11px] text-[var(--color-text-muted)] flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-purple-600" />
              <span>Recipient: <strong>{ngoName}</strong></span>
=======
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
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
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

<<<<<<< HEAD
      {/* Action Footer */}
      <div className="pt-3 border-t border-[var(--color-border)] mt-2">
        {activeRole === "volunteer" && isAccepted && (
          <Button
            variant="primary"
            size="sm"
            className="w-full font-bold"
            loading={loading}
            onClick={() => handleActionClick("claim")}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Accept Pickup &bull; Claim</span>
          </Button>
        )}

        {activeRole === "volunteer" && isClaimed && isAssignedVolunteer && (
          <Button
            variant="mango"
            size="sm"
            className="w-full font-bold"
            loading={loading}
            onClick={() => handleActionClick("collect")}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Mark Food Collected</span>
          </Button>
        )}

        {activeRole === "volunteer" && isCollected && isAssignedVolunteer && (
          <Button
            variant="primary"
            size="sm"
            className="w-full font-bold bg-purple-700 hover:bg-purple-800"
            loading={loading}
            onClick={() => handleActionClick("deliver")}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Report Food Delivered</span>
          </Button>
        )}

        {activeRole === "ngo" && isAvailable && (
          <div className="space-y-2">
            <Input
              id={`dropoff-${listing.id}`}
              label="Delivery drop-off address"
              placeholder="Enter your shelter / kitchen address"
              value={dropoffAddress}
              onChange={(event) => setDropoffAddress(event.target.value)}
              maxLength={160}
              required
            />
            <Button
              variant="primary"
              size="sm"
              className="w-full font-bold"
              loading={loading}
              disabled={dropoffAddress.trim().length < 5}
              onClick={() => handleActionClick("accept", { dropoffAddress: dropoffAddress.trim() })}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Accept Donation</span>
            </Button>
          </div>
        )}

        {activeRole === "ngo" && (isAccepted || isClaimed || isCollected) && (
          <div className="text-center text-[11px] font-semibold text-[var(--color-text-muted)] py-1">
            {isAccepted ? "Accepted and awaiting a volunteer" : isClaimed ? "Volunteer is heading to pickup" : isCollected ? "Volunteer is delivering to your shelter" : "Awaiting receipt confirmation by the assigned NGO"}
          </div>
        )}

        {isDelivered && (
          <div className="space-y-2">
            <div className="text-center text-xs text-amber-900 bg-amber-50 rounded-[var(--radius-sm)] border border-amber-200 p-2">
              <p className="font-bold">Volunteer reported food drop-off at:</p>
              <p className="font-semibold">{deliveryAddress || "Drop-off location unavailable"}</p>
              <p className="mt-1">
              {activeRole === "ngo" && isAssignedNgo
                  ? "Check this location, then confirm receipt."
                  : "Awaiting receipt confirmation by the assigned NGO."}
              </p>
            </div>
            {activeRole === "ngo" && isAssignedNgo && (
              <Button
                variant="primary"
                size="sm"
                className="w-full font-bold"
                loading={loading}
                onClick={() => handleActionClick("confirm-delivery")}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Confirm Receipt at This Location</span>
              </Button>
            )}
          </div>
        )}

        {isDistributed && (
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-1.5 py-1 text-xs font-bold font-['Quicksand'] text-emerald-800 bg-emerald-50 rounded-[var(--radius-sm)] border border-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>
                {activeRole === "ngo"
                  ? <>Receipt confirmed by your NGO at <strong>{deliveryAddress || "the listed drop-off location"}</strong></>
                  : "NGO Confirmed Food Receipt"}
              </span>
            </div>
          </div>
        )}

        {(isDelivered || isDistributed) && (
          <>
            <button
              type="button"
              aria-expanded={showDeliveryDetails}
              onClick={() => setShowDeliveryDetails((shown) => !shown)}
              className="w-full flex items-center justify-center gap-1 text-xs font-semibold text-[var(--color-leaf-green)] hover:underline mt-2"
            >
              <span>{showDeliveryDetails ? "Hide delivery details" : "View delivery details"}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showDeliveryDetails ? "rotate-180" : ""}`} />
            </button>
            {showDeliveryDetails && (
              <div className="space-y-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-3 text-xs">
                <p>Delivered by: <strong>{volunteerName || "Volunteer details unavailable"}</strong></p>
                <p>
                  Volunteer reported delivery:{" "}
                  <strong>
                    {volunteerReportedAt && !Number.isNaN(new Date(volunteerReportedAt).getTime())
                      ? new Date(volunteerReportedAt).toLocaleString()
                      : "Timestamp unavailable"}
                  </strong>
                </p>
                <p>
                  NGO receipt confirmation:{" "}
                  <strong>
                    {isDistributed && ngoConfirmedAt && !Number.isNaN(new Date(ngoConfirmedAt).getTime())
                      ? new Date(ngoConfirmedAt).toLocaleString()
                      : "Awaiting NGO confirmation"}
                  </strong>
                </p>
                <p>Pickup location: <strong>{listing.pickup_address || listing.pickupAddress || "Location unavailable"}</strong></p>
                <p>Drop-off location: <strong>{deliveryAddress || "Location unavailable"}</strong></p>
                {ngoName && <p>Recipient: <strong>{ngoName}</strong></p>}
              </div>
            )}
          </>
        )}

        {/* If user is donor */}
        {activeRole === "donor" && isAvailable && (
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11px] font-semibold text-[var(--color-text-muted)]">
              Awaiting NGO acceptance
            </span>
=======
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

        {activeRole === "donor" && isAvailable && (
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs text-[var(--text-secondary)]">Awaiting courier or NGO claim</span>
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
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

<<<<<<< HEAD
        {activeRole === "donor" && (isAccepted || isClaimed || isCollected || isDelivered) && (
          <div className="text-center text-[11px] font-semibold text-[var(--color-text-muted)] py-1">
            {isAccepted ? "Accepted by an NGO; awaiting volunteer" : isClaimed ? "Courier is heading to pickup" : isCollected ? "Courier is delivering to the NGO" : "Volunteer reported drop-off; awaiting NGO confirmation"}
=======
        {activeRole === "donor" && isAccepted && (
          <div className="text-center text-xs font-medium text-[var(--text-secondary)] py-1">
            Accepted; courier en route to pickup
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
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
