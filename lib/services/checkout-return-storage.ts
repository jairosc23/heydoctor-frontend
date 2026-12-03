/**
 * RC45-Q: one-tab payment-to-booking correlation for an external checkout.
 * The merchant return only contains a payment UUID. Never treat that return
 * as proof of settlement; the existing booking status page queries the API.
 *
 * Booking tokens are bearer capabilities and must never be put into URLs
 * that Payku/Transbank can receive. Store the mapping in sessionStorage,
 * already used by portal-invite-storage, and expire it promptly.
 */
const PREFIX = "hd_checkout_return:";
const TTL_MS = 2 * 60 * 60 * 1000;
const PAYMENT_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function saveCheckoutReturn(paymentId: string, bookingToken: string): void {
  if (!PAYMENT_UUID.test(paymentId) || !bookingToken || typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.setItem(
      PREFIX + paymentId.toLowerCase(),
      JSON.stringify({ bookingToken, expiresAt: Date.now() + TTL_MS }),
    );
  } catch {
    // Disallowed storage should not break checkout creation.
  }
}

export function takeCheckoutReturn(paymentId: string): string | null {
  if (!PAYMENT_UUID.test(paymentId) || typeof sessionStorage === "undefined") return null;
  const key = PREFIX + paymentId.toLowerCase();
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    // One-time use: never replay an old booking after returning to checkout.
    sessionStorage.removeItem(key);
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return null;
    const record = value as Record<string, unknown>;
    if (
      typeof record.bookingToken !== "string" ||
      !record.bookingToken ||
      typeof record.expiresAt !== "number" ||
      !Number.isFinite(record.expiresAt) ||
      record.expiresAt <= Date.now()
    ) return null;
    return record.bookingToken;
  } catch {
    return null;
  }
}

export function paymentIdFromReturnHash(hash: string): string | null {
  const id = hash.replace(/^#/, "");
  return PAYMENT_UUID.test(id) ? id.toLowerCase() : null;
}
