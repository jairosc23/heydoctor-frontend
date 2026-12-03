import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import {
  paymentIdFromReturnHash,
  saveCheckoutReturn,
  takeCheckoutReturn,
} from "./checkout-return-storage";

const PAYMENT_ID = "d779e1c7-d0cd-4b06-9484-07f60fa85711";
const BOOKING_TOKEN = "private-booking-capability";

const values = new Map<string, string>();
const session = {
  getItem: (key: string) => values.get(key) ?? null,
  setItem: (key: string, value: string) => { values.set(key, value); },
  removeItem: (key: string) => { values.delete(key); },
};
Object.defineProperty(globalThis, "sessionStorage", {
  configurable: true,
  value: session,
});
afterEach(() => values.clear());

test("a valid payment return resolves to a private booking once", () => {
  saveCheckoutReturn(PAYMENT_ID, BOOKING_TOKEN);
  assert.equal(paymentIdFromReturnHash("#" + PAYMENT_ID), PAYMENT_ID);
  assert.equal(takeCheckoutReturn(PAYMENT_ID), BOOKING_TOKEN);
  assert.equal(takeCheckoutReturn(PAYMENT_ID), null);
});

test("invalid payment identifiers are not accepted", () => {
  saveCheckoutReturn("bad-id", BOOKING_TOKEN);
  assert.equal(paymentIdFromReturnHash("#bad-id"), null);
  assert.equal(takeCheckoutReturn("bad-id"), null);
  assert.equal(values.size, 0);
});

test("expired saved checkout does not redirect to a booking", () => {
  values.set(
    "hd_checkout_return:" + PAYMENT_ID,
    JSON.stringify({ bookingToken: BOOKING_TOKEN, expiresAt: Date.now() - 1 }),
  );
  assert.equal(takeCheckoutReturn(PAYMENT_ID), null);
  assert.equal(values.size, 0);
});

test("a forged or empty booking capability is rejected", () => {
  values.set(
    "hd_checkout_return:" + PAYMENT_ID,
    JSON.stringify({ bookingToken: "", expiresAt: Date.now() + 30000 }),
  );
  assert.equal(takeCheckoutReturn(PAYMENT_ID), null);
});
