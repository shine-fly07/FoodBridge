/**
 * Shared validation bounds and address label formatting for FoodBridge.
 * Imported directly by both backend Zod schemas and web-portal forms.
 */
export const FIELD_LIMITS = {
  listingTitleMin: 3,
  listingTitleMax: 160,
  listingAddressMin: 5,
  listingAddressMax: 300,
  addressShortLabelMax: 80,
  listingNotesMax: 500,
  listingExpiresMin: 15,
  listingExpiresMax: 1440,
  dropoffAddressMin: 2,
  dropoffAddressMax: 300,
  signupNameMin: 2,
  signupNameMax: 60,
  signupEmailMax: 120,
  signupPasswordMin: 8,
  signupPasswordMax: 100,
  signupOrgMax: 80,
  signupPhoneMax: 20,
  certificateNameMin: 2,
  certificateNameMax: 80,
};

/**
 * Builds a concise display label (<= maxLen) from the leading parts of a full address.
 */
export function buildShortAddressLabel(address, maxLen = FIELD_LIMITS.addressShortLabelMax) {
  const cleaned = String(address || "").trim();
  if (!cleaned) return "";
  if (cleaned.length <= maxLen) return cleaned;

  const parts = cleaned
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length > 0) {
    let label = "";
    for (const part of parts) {
      const candidate = label ? `${label}, ${part}` : part;
      if (candidate.length <= maxLen) {
        label = candidate;
      } else {
        break;
      }
    }
    if (label.length >= 8) {
      return label;
    }
  }

  return `${cleaned.slice(0, maxLen - 3).trimEnd()}...`;
}
