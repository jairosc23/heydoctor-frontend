import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders, screen } from "@/test/utils/render";
import Layout from "@/app/teleconsulta/layout";
import GuestPage from "@/app/teleconsulta/invitado/[token]/page";
import GuestFragmentPage from "@/app/teleconsulta/invitado/page";

const state = vi.hoisted(() => ({
  path: "/teleconsulta/invitado/test-invite" as string | null,
  clinic: vi.fn(),
  consent: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  usePathname: () => state.path,
  useParams: () => ({ token: "test-invite" }),
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/lib/services", () => ({
  fetchClinicMe: state.clinic,
  fetchTelemedicineConsentStatus: state.consent,
}));
vi.mock("@/lib/context/AuthContext", () => ({
  useAuth: () => ({ user: null, loading: false, refreshUser: vi.fn() }),
}));
vi.mock("@/components/VideoCall", () => ({
  VideoCall: () => <div>Guest media mounted</div>,
}));

describe("teleconsulta route boundary", () => {
  beforeEach(() => {
    state.path = "/teleconsulta/invitado/test-invite";
    state.clinic.mockResolvedValue({ clinic: null, doctor: null });
    state.consent.mockResolvedValue({ hasConsent: false });
  });
  afterEach(() => { vi.unstubAllGlobals(); window.history.replaceState(null, "", "/"); });

  it.each([200, 401, 403, 404, 410])("handles guest resolver HTTP %i independently of staff auth", async status => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(
      status === 200 ? { consultationId: "room", roomId: "room", signalingToken: "synthetic" } : {}
    ), { status }));
    vi.stubGlobal("fetch", fetch);
    renderWithProviders(<Layout><GuestPage /></Layout>);
    if (status === 200) {
      expect(await screen.findByText("Guest media mounted")).toBeInTheDocument();
    } else {
      expect(await screen.findByText(/enlace ya no es válido/i)).toBeInTheDocument();
      expect(screen.queryByText("Guest media mounted")).toBeNull();
    }
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/\/public\/teleconsultation\/test-invite$/),
      expect.objectContaining({ credentials: "omit" }));
    expect(state.clinic).not.toHaveBeenCalled();
    expect(state.consent).not.toHaveBeenCalled();
  });

  it.each([200, 403, 404, 410])("validates fragment capability through the backend (%i)", async status => {
    state.path = "/teleconsulta/invitado";
    const token = "11111111-1111-4111-8111-111111111111";
    window.history.replaceState(null, "", "/teleconsulta/invitado#" + token);
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(
      status === 200 ? { consultationId: "room", roomId: "room", signalingToken: "synthetic" } : {}
    ), { status }));
    vi.stubGlobal("fetch", fetch);
    renderWithProviders(<Layout><GuestFragmentPage /></Layout>);
    if (status === 200) {
      expect(await screen.findByText("Guest media mounted")).toBeInTheDocument();
    } else {
      expect(await screen.findByText(/enlace ya no es válido/i)).toBeInTheDocument();
      expect(screen.queryByText("Guest media mounted")).toBeNull();
    }
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(expect.stringMatching(new RegExp("/public/teleconsultation/" + token + "$")), expect.objectContaining({ credentials: "omit" }));
    expect(state.clinic).not.toHaveBeenCalled();
    expect(state.consent).not.toHaveBeenCalled();
  });

  it.each(["", "#invalid"])("rejects missing or malformed fragment %s without API calls", async fragment => {
    state.path = "/teleconsulta/invitado";
    window.history.replaceState(null, "", "/teleconsulta/invitado" + fragment);
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    renderWithProviders(<Layout><GuestFragmentPage /></Layout>);
    expect(await screen.findByText(/enlace ya no es válido/i)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.queryByText("Guest media mounted")).toBeNull();
  });

  it("waits for route resolution and mounts clinical bootstrap on the protected route", async () => {
    state.path = null;
    const { rerender } = renderWithProviders(<Layout><span>Clinical route</span></Layout>);
    expect(screen.queryByText("Clinical route")).toBeNull();
    expect(state.clinic).not.toHaveBeenCalled();
    state.path = "/teleconsulta/staff-room";
    rerender(<Layout><span>Clinical route</span></Layout>);
    expect(await screen.findByText("Clinical route")).toBeInTheDocument();
    expect(state.clinic).toHaveBeenCalled();
    expect(state.consent).toHaveBeenCalled();
  });
});

it("admits the public route and redirects anonymous clinical routes at the middleware", async () => {
  const { middleware } = await import("@/middleware");
  const { NextRequest } = await import("next/server");
  const origin = "http://127.0.0.1:39446";
  const request = (path: string) => middleware(new NextRequest(origin + path));
  expect(request("/teleconsulta/invitado/test-invite").headers.get("x-middleware-next")).toBe("1");
  expect(request("/teleconsulta/invitado").headers.get("x-middleware-next")).toBe("1");
  for (const path of ["/teleconsulta", "/teleconsulta/invitadox", "/teleconsulta/staff-room", "/panel/consultas/staff-room/teleconsulta"]) {
    const response = request(path);
    expect(response.status).toBe(307);
    const location = new URL(response.headers.get("location")!);
    expect(location.pathname).toBe("/login");
    expect(location.searchParams.get("redirect")).toBe(path);
  }
});
