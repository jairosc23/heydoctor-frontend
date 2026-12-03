import { afterEach, expect, test, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { RecoveryForm } from "@/app/payments/return/recovery-form";

const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("@/lib/api-base", () => ({ getApiBase: () => "/api" }));
afterEach(() => vi.unstubAllGlobals());

test("uses the same order on both requests and opens the recovered booking", async () => {
  const order = "d0658ec7-293a-4873-b972-0b728df1a512";
  const token = "409e6af0-7d2b-475f-8d78-0330198ab610";
  const send = vi.fn().mockResolvedValueOnce(new Response(null, { status: 202 }))
    .mockResolvedValueOnce(Response.json({ bookingToken: token }));
  vi.stubGlobal("fetch", send);
  render(<RecoveryForm initialOrder={order} />);
  fireEvent.click(screen.getByText("Recibir código de recuperación"));
  const input = await screen.findByLabelText("Código de recuperación");
  fireEvent.change(input, { target: { value: "x".repeat(43) } });
  fireEvent.click(screen.getByText("Verificar y abrir mi reserva"));
  await waitFor(() => expect(replace).toHaveBeenCalledWith("/dr/booking/" + token));
  expect(send.mock.calls.map(call => call[0])).toEqual([
    "/api/public/booking-recovery/request", "/api/public/booking-recovery/redeem",
  ]);
  for (const [, init] of send.mock.calls) {
    expect(init.credentials).toBe("omit");
    expect(JSON.parse(init.body).orderId).toBe(order);
  }
});
