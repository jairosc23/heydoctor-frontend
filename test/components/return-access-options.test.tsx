import { afterEach, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import PaymentReturnPage from "@/app/payments/return/page";
const router = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
afterEach(() => vi.unstubAllEnvs());
test.each([true, false])("portal and guest choices when recovery is %s", async (enabled) => {
  vi.stubEnv("NEXT_PUBLIC_BOOKING_RECOVERY_ENABLED", String(enabled));
  render(<PaymentReturnPage />);
  expect(await screen.findByRole("link", { name: /Ingresar al portal/ })).toHaveAttribute("href", "/portal/citas");
  expect(!!screen.queryByRole("region", { name: "Recuperar mi reserva sin cuenta" })).toBe(enabled);
  expect(!!screen.queryByLabelText("Número de orden")).toBe(enabled);
});
