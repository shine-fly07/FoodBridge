import { useState, useEffect, useCallback } from "react";
import {
  fetchListings,
  createListing as apiCreateListing,
<<<<<<< HEAD
  acceptListing as apiAcceptListing,
=======
  acceptNgoListing as apiAcceptNgoListing,
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
  claimListing as apiClaimListing,
  arriveListing as apiArriveListing,
  collectListing as apiCollectListing,
<<<<<<< HEAD
  deliverListing as apiDeliverListing,
  confirmDeliveryListing as apiConfirmDeliveryListing,
=======
  startDeliveryListing as apiStartDeliveryListing,
  arriveDropoffListing as apiArriveDropoffListing,
  deliverListing as apiDeliverListing,
  distributeListing as apiDistributeListing,
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
  cancelListing as apiCancelListing,
} from "../services/api";
import { adaptListingsResponse } from "../services/adapters";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";

export function useListings(pollIntervalMs = 20000) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();
  const toast = useToast();

  const loadListings = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const data = await fetchListings();
      const { listings: normalized } = adaptListingsResponse(data);
      setListings(normalized);
      setError(null);
    } catch (err) {
      setError(err.message || "Failed to load listings");
    } finally {
      if (!isSilent) setLoading(false);
    }
  }, []);

  // Initial load and visibility-aware periodic polling
  useEffect(() => {
    loadListings();
    if (pollIntervalMs <= 0) return;

    let interval = null;

    function startPolling() {
      if (!interval) {
        interval = setInterval(() => {
          if (!document.hidden) {
            loadListings(true);
          }
        }, pollIntervalMs);
      }
    }

    function stopPolling() {
      if (interval) {
        clearInterval(interval);
        interval = null;
      }
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        stopPolling();
      } else {
        loadListings(true);
        startPolling();
      }
    }

    startPolling();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      stopPolling();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [loadListings, pollIntervalMs]);

  const isFieldValidationError = (err) =>
    err?.code === "VALIDATION_ERROR" || err?.status === 422 || err?.status === 400;

  // Actions
  const addListing = async (formData) => {
    try {
      const created = await apiCreateListing(formData, currentUser);
      toast.success(`Listed ${created.meals || formData.meals} meals for rescue.`);
      await loadListings(true);
      return created;
    } catch (err) {
      if (!isFieldValidationError(err)) {
        toast.error(err.message || "Could not publish listing. Please try again.");
      }
      throw err;
    }
  };

  const acceptNgo = async (id, payload) => {
    try {
      const updated = await apiAcceptNgoListing(id, payload, currentUser);
      toast.success("Order accepted. Drop-off location shared with volunteers.");
      await loadListings(true);
      return updated;
    } catch (err) {
      if (!isFieldValidationError(err)) {
        toast.error(err.message || "Could not accept donation. Please try again.");
      }
      throw err;
    }
  };

  const claim = async (id) => {
    try {
      const updated = await apiClaimListing(id, currentUser);
      toast.success("Listing claimed! Head to pickup address.");
      await loadListings(true);
      return updated;
    } catch (err) {
      toast.error(err.message || "Could not claim listing.");
      throw err;
    }
  };

<<<<<<< HEAD
  const accept = async (id, dropoffAddress) => {
    try {
      const updated = await apiAcceptListing(id, dropoffAddress, currentUser);
      toast.success("Donation accepted. Volunteers can now claim the delivery.");
      await loadListings(true);
      return updated;
    } catch (err) {
      toast.error(err.message || "Could not accept donation.");
=======
  const arrive = async (id) => {
    try {
      const updated = await apiArriveListing(id, currentUser);
      toast.success("Marked arrived at pickup dock.");
      await loadListings(true);
      return updated;
    } catch (err) {
      toast.error(err.message || "Could not update arrival status.");
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
      throw err;
    }
  };

  const collect = async (id) => {
    try {
      const updated = await apiCollectListing(id, currentUser);
      toast.success("Food picked up! Ready for shelter delivery.");
      await loadListings(true);
      return updated;
    } catch (err) {
      toast.error(err.message || "Could not mark collected.");
      throw err;
    }
  };

<<<<<<< HEAD
  const deliver = async (id) => {
=======
  const startDelivery = async (id) => {
    try {
      const updated = await apiStartDeliveryListing(id, currentUser);
      toast.success("Delivery started! En route to shelter.");
      await loadListings(true);
      return updated;
    } catch (err) {
      toast.error(err.message || "Could not start delivery.");
      throw err;
    }
  };

  const arriveDropoff = async (id) => {
    try {
      const updated = await apiArriveDropoffListing(id, currentUser);
      toast.success("Arrived at delivery drop-off location.");
      await loadListings(true);
      return updated;
    } catch (err) {
      toast.error(err.message || "Could not mark arrival at drop-off.");
      throw err;
    }
  };

  const deliver = async (id) => {
    try {
      const updated = await apiDeliverListing(id, currentUser);
      toast.success("Delivery completed! Waiting for NGO receipt confirmation.");
      await loadListings(true);
      return updated;
    } catch (err) {
      toast.error(err.message || "Could not mark delivered.");
      throw err;
    }
  };

  const distribute = async (id) => {
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
    try {
      const updated = await apiDeliverListing(id, currentUser);
      toast.success("Delivery reported. The NGO must confirm receipt.");
      await loadListings(true);
      return updated;
    } catch (err) {
      toast.error(err.message || "Could not report delivery.");
      throw err;
    }
  };

  const confirmDelivery = async (id) => {
    try {
      const updated = await apiConfirmDeliveryListing(id, currentUser);
      toast.success("Food receipt confirmed. Delivery is complete.");
      await loadListings(true);
      return updated;
    } catch (err) {
      toast.error(err.message || "Could not confirm food receipt.");
      throw err;
    }
  };

  const cancel = async (id) => {
    try {
      const updated = await apiCancelListing(id, currentUser);
      toast.success("Listing cancelled successfully.");
      await loadListings(true);
      return updated;
    } catch (err) {
      toast.error(err.message || "Could not cancel listing.");
      throw err;
    }
  };

  // Filtered views
  const now = Date.now();
  const availableListings = listings.filter((l) => {
<<<<<<< HEAD
    const isAvailable = l.status === "accepted";
=======
    const isAvailable = l.status === "available";
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
    const expiry = l.expiresAt || l.expires_at || l.safe_until;
    const notExpired = !expiry || new Date(expiry).getTime() > now;
    return isAvailable && notExpired;
  });

<<<<<<< HEAD
  const claimedListings = listings.filter((l) => l.status === "claimed");
  const collectedListings = listings.filter((l) => l.status === "collected");
  const deliveredListings = listings.filter((l) => l.status === "delivered");
  const distributedListings = listings.filter((l) => l.status === "distributed");
=======
  const claimedListings = listings.filter((l) => ["claimed", "accepted", "arrived_at_pickup"].includes(l.status));
  const collectedListings = listings.filter((l) => ["collected", "picked_up", "out_for_delivery", "arrived_at_dropoff"].includes(l.status));
  const distributedListings = listings.filter((l) => ["delivered", "distributed"].includes(l.status));
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
  const cancelledListings = listings.filter((l) => l.status === "cancelled");
  const expiredListings = listings.filter((l) => l.status === "expired");

  const totalDivertedMeals = listings
<<<<<<< HEAD
    .filter((l) => ["collected", "delivered", "distributed"].includes(l.status))
=======
    .filter((l) => ["collected", "picked_up", "out_for_delivery", "arrived_at_dropoff", "delivered", "distributed"].includes(l.status))
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
    .reduce((sum, l) => sum + (Number(l.meals) || 0), 0);

  return {
    listings,
    loading,
    error,
    refresh: () => loadListings(false),
    addListing,
<<<<<<< HEAD
    accept,
=======
    acceptNgo,
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
    claim,
    arrive,
    collect,
<<<<<<< HEAD
    deliver,
    confirmDelivery,
=======
    startDelivery,
    arriveDropoff,
    deliver,
    distribute,
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
    cancel,
    availableListings,
    claimedListings,
    collectedListings,
    deliveredListings,
    distributedListings,
    cancelledListings,
    expiredListings,
    totalDivertedMeals,
  };
}
