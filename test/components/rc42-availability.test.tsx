import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import { AgendaAvailabilityRulesPanel } from "@/components/agenda/AgendaAvailabilityRulesPanel";
import { setApiCsrfToken } from "@/lib/api-csrf";

const doctor = "00000000-0000-4000-8000-000000000042";
vi.mock("@/lib/context/AuthContext", () => ({ useAuth: () => ({user: {role: "admin"}}) }));
vi.mock("@/lib/hooks/use-panel-list-queries", () => ({
  useAppointmentsListQuery: () => ({data: [{ doctorId: doctor }]}),
  useConsultationsListQuery: () => ({data: {data: []}}),
}));
afterEach(() => { setApiCsrfToken(null); vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
it("submits the displayed December values after reopening, only upon confirmation", async () => {
  vi.stubEnv("NEXT_PUBLIC_HEYDOCTOR_API_URL", "http://127.0.0.1:3999");
  const transport = vi.fn(async () => Response.json({id:"qa-rule"}, {status:201}));
  vi.stubGlobal("fetch", transport);
  setApiCsrfToken("synthetic");
  const confirm = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
  const user = userEvent.setup();
  render(<QueryClientProvider client={new QueryClient()}><AgendaAvailabilityRulesPanel rules={[]} isLoading={false} isError={false} canManage /></QueryClientProvider>);
  const click = (name: string) => user.click(screen.getByRole("button", {name}));
  await click("Nueva regla");
  await click("Cancelar");
  await click("Nueva regla");
  await user.selectOptions(screen.getByRole("combobox", {name:/Médico/}), doctor);
  // Native edits without React change events reproduce stale state at submission.
  for (const [label, value] of [["Inicio","20:00"],["Fin","22:00"],["Vigente desde","2026-12-01"],["Vigente hasta","2026-12-31"]]) {
    (screen.getByLabelText(label) as HTMLInputElement).value = value;
  }
  await click("Crear regla");
  expect(transport).not.toHaveBeenCalled();
  expect(confirm.mock.calls[0][0]).toContain("20:00–22:00");
  // Reapply native edits after cancellation and its React render.
  for (const [label, value] of [["Inicio","20:00"],["Fin","22:00"],["Vigente desde","2026-12-01"],["Vigente hasta","2026-12-31"]]) {
    (screen.getByLabelText(label) as HTMLInputElement).value = value;
  }
  await click("Crear regla");
  await waitFor(() => expect(transport).toHaveBeenCalledTimes(1));
  const [url, init] = (transport.mock.calls as unknown as [string, RequestInit][])[0];
  expect(new URL(url).pathname).toBe("/api/appointments/availability/rules");
  expect(init.method).toBe("POST");
  expect(JSON.parse(String(init.body))).toEqual({doctorId:doctor,dayOfWeek:1,startMinutes:1200,endMinutes:1320,effectiveFrom:"2026-12-01",effectiveUntil:"2026-12-31",isActive:true});
});
