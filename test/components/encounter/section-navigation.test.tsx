import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  revealEncounterRailItem,
  navigateToEncounterSection,
} from "@/lib/encounter/navigation/section-navigation";

function rect(top: number, bottom: number, left = 0, right = 200): DOMRect {
  return { top, bottom, left, right, width: right - left, height: bottom - top,
    x: left, y: top, toJSON() { return {}; } } as DOMRect;
}
function rendered(el: HTMLElement, bounds: DOMRect) {
  vi.spyOn(el, "getClientRects").mockReturnValue([bounds] as unknown as DOMRectList);
  vi.spyOn(el, "getBoundingClientRect").mockReturnValue(bounds);
}
describe("Signature Ready navigation and RC46 module shortcuts", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));
  });
  afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
  it("reveals a rail item only inside its own scrollport, never moving main", () => {
    document.body.innerHTML = `<main><nav data-testid="clinical-navigation-rail">
      <div data-testid="clinical-navigation-rail-scroll">
        <button data-section-id="encounter-section-20">Firma</button>
      </div></nav></main>`;
    const main = document.querySelector("main")!;
    const rail = document.querySelector("nav")!;
    const scrollport = rail.firstElementChild as HTMLElement;
    const item = scrollport.firstElementChild as HTMLElement;
    rendered(rail, rect(100, 300));
    rendered(scrollport, rect(100, 200));
    rendered(item, rect(250, 280));
    main.scrollBy = vi.fn();
    scrollport.scrollBy = vi.fn();
    item.scrollIntoView = vi.fn();
    revealEncounterRailItem("encounter-section-20");
    expect(scrollport.scrollBy).toHaveBeenCalledWith({ top: 80, left: 0, behavior: "auto" });
    expect(main.scrollBy).not.toHaveBeenCalled();
    expect(item.scrollIntoView).not.toHaveBeenCalled();
  });
  it.each(["prescription-workspace", "lab-orders-workspace", "encounter-section-20"])(
    "navigates directly to the rendered section %s using main", (id) => {
      document.body.innerHTML = `<main><section id="${id}" tabindex="-1"></section></main>`;
      const main = document.querySelector("main")!;
      const section = document.getElementById(id)!;
      rendered(main, rect(80, 700));
      rendered(section, rect(800, 900));
      main.scrollBy = vi.fn();
      expect(navigateToEncounterSection(id, { behavior: "auto", skipFocus: true })).toBe(true);
      expect(main.scrollBy).toHaveBeenCalledTimes(1);
    }
  );
  it("does not acknowledge a shortcut while the target is not mounted", () => {
    expect(navigateToEncounterSection("prescription-workspace", { skipFocus: true })).toBe(false);
  });
});
