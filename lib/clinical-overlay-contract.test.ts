import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import {
  CLINICAL_OVERLAY_CLASS,
  CLINICAL_OVERLAY_DIALOG_BACKDROP_CLASS,
  CLINICAL_OVERLAY_DRAWER_BACKDROP_CLASS,
  CLINICAL_OVERLAY_DRAWER_PANEL_CLASS,
  CLINICAL_OVERLAY_LAYER_ORDER,
  CLINICAL_OVERLAY_MODAL_BACKDROP_CLASS,
  CLINICAL_OVERLAY_Z,
  overlayLayerOf,
} from "./clinical-overlay-contract";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const DRAWER_SOURCES = [
  "app/panel/consultas/[id]/_components/copilot/ClinicalCopilotDrawer.tsx",
  "app/panel/consultas/[id]/_components/DoctorDnaDrawer.tsx",
  "app/panel/consultas/[id]/_components/action-workspace/ClinicalModuleSheet.tsx",
] as const;

const BANNED_Z = [40, 45, 51, 55, 90] as const;

describe("clinical overlay contract", () => {
  it("exposes exactly Chrome, Drawers, Navigation, Modal, Dialog, System", () => {
    assert.deepEqual(CLINICAL_OVERLAY_LAYER_ORDER, [
      "chrome",
      "drawers",
      "navigation",
      "modal",
      "dialog",
      "system",
    ]);
    assert.deepEqual(
      Object.keys(CLINICAL_OVERLAY_Z),
      [...CLINICAL_OVERLAY_LAYER_ORDER],
    );
    assert.deepEqual(
      Object.keys(CLINICAL_OVERLAY_CLASS),
      [...CLINICAL_OVERLAY_LAYER_ORDER],
    );
  });

  it("keeps Navigation above Drawers so the sidebar outranks intelligence overlays", () => {
    assert.ok(
      CLINICAL_OVERLAY_Z.navigation > CLINICAL_OVERLAY_Z.drawers,
      "navigation must stack above drawers",
    );
    assert.ok(CLINICAL_OVERLAY_Z.chrome < CLINICAL_OVERLAY_Z.drawers);
    assert.ok(CLINICAL_OVERLAY_Z.drawers < CLINICAL_OVERLAY_Z.navigation);
    assert.ok(CLINICAL_OVERLAY_Z.navigation < CLINICAL_OVERLAY_Z.modal);
    assert.ok(CLINICAL_OVERLAY_Z.modal < CLINICAL_OVERLAY_Z.dialog);
    assert.ok(CLINICAL_OVERLAY_Z.dialog < CLINICAL_OVERLAY_Z.system);
  });

  it("rejects the historical magic z-index values", () => {
    const values = Object.values(CLINICAL_OVERLAY_Z);
    for (const banned of BANNED_Z) {
      assert.ok(
        !values.includes(banned as never),
        `contract must not reuse banned z-index ${banned}`,
      );
    }
  });

  it("maps each contract value back to a named layer", () => {
    for (const layer of CLINICAL_OVERLAY_LAYER_ORDER) {
      assert.equal(overlayLayerOf(CLINICAL_OVERLAY_Z[layer]), layer);
    }
    assert.equal(overlayLayerOf(51), null);
    assert.equal(overlayLayerOf(90), null);
  });

  it("gives Copilot, Doctor DNA and Module Sheet the same drawer backdrop and panel classes", () => {
    assert.match(
      CLINICAL_OVERLAY_DRAWER_BACKDROP_CLASS,
      /clinical-overlay-drawers/,
    );
    assert.match(
      CLINICAL_OVERLAY_DRAWER_BACKDROP_CLASS,
      /clinical-overlay-clinical-content/,
    );
    assert.match(
      CLINICAL_OVERLAY_DRAWER_PANEL_CLASS,
      /clinical-overlay-drawers/,
    );
    const manager = readFileSync(
      join(ROOT, "lib/clinical-workspace/foundation/overlay-manager.ts"),
      "utf8",
    );
    assert.match(
      manager,
      /CLINICAL_OVERLAY_DRAWER_BACKDROP_CLASS/,
      "Overlay Manager owns the shared drawer backdrop",
    );
    assert.match(
      manager,
      /CLINICAL_OVERLAY_DIALOG_BACKDROP_CLASS/,
      "Overlay Manager owns the dialog backdrop",
    );
    assert.match(
      manager,
      /CLINICAL_OVERLAY_MODAL_BACKDROP_CLASS/,
      "Overlay Manager owns the modal backdrop",
    );
    assert.match(
      CLINICAL_OVERLAY_DIALOG_BACKDROP_CLASS,
      /clinical-overlay-dialog/,
    );
    assert.match(
      CLINICAL_OVERLAY_DIALOG_BACKDROP_CLASS,
      /clinical-overlay-clinical-content/,
    );
    assert.match(
      CLINICAL_OVERLAY_MODAL_BACKDROP_CLASS,
      /clinical-overlay-modal/,
    );
    for (const relative of DRAWER_SOURCES) {
      const source = readFileSync(join(ROOT, relative), "utf8");
      const managerOwnsBackdrop =
        relative.includes("ClinicalCopilotDrawer") ||
        relative.includes("DoctorDnaDrawer") ||
        relative.includes("ClinicalModuleSheet");
      if (managerOwnsBackdrop) {
        assert.doesNotMatch(
          source,
          /CLINICAL_OVERLAY_DRAWER_BACKDROP_CLASS/,
          `${relative} must not own the drawer backdrop`,
        );
      } else {
        assert.match(
          source,
          /CLINICAL_OVERLAY_DRAWER_BACKDROP_CLASS/,
          `${relative} must consume the shared drawer backdrop`,
        );
      }
      assert.match(
        source,
        /CLINICAL_OVERLAY_DRAWER_PANEL_CLASS/,
        `${relative} must consume the shared drawer panel`,
      );
      assert.doesNotMatch(source, /inset-0/);
      assert.doesNotMatch(source, /z-\[(?:40|45|51|55|90)\]/);
    }
  });

  it("keeps Feedback on System and the sidebar on Navigation", () => {
    const feedback = readFileSync(
      join(ROOT, "components/clinical-beta/ClinicalBetaFeedbackWidget.tsx"),
      "utf8",
    );
    const sidebar = readFileSync(
      join(ROOT, "components/PanelLayout.tsx"),
      "utf8",
    );
    const dialog = readFileSync(
      join(ROOT, "components/unsaved-changes/UnsavedChangesDialog.tsx"),
      "utf8",
    );
    const fullRecord = readFileSync(
      join(ROOT, "components/encounter/EncounterFullRecordOverlay.tsx"),
      "utf8",
    );
    assert.match(feedback, /CLINICAL_OVERLAY_CLASS\.system/);
    assert.doesNotMatch(feedback, /z-\[90\]/);
    assert.match(sidebar, /CLINICAL_OVERLAY_CLASS\.navigation/);
    assert.doesNotMatch(sidebar, /\bz-40\b/);
    assert.match(dialog, /CLINICAL_OVERLAY_CLASS\.dialog/);
    assert.match(fullRecord, /CLINICAL_OVERLAY_CLASS\.modal/);
    const actionMenu = readFileSync(
      join(ROOT, "app/panel/consultas/[id]/_components/EncounterActionMenu.tsx"),
      "utf8",
    );
    assert.match(actionMenu, /CLINICAL_OVERLAY_CLASS\.dialog/);
    assert.doesNotMatch(actionMenu, /\bz-50\b/);
  });

  it("keeps Signature-ready clinical content below Copilot without lowering the sidebar", () => {
    const chromeShell = readFileSync(join(ROOT, "app/panel/consultas/[id]/_components/EncounterChromeShell.tsx"), "utf8");
    const page = readFileSync(join(ROOT, "app/panel/consultas/[id]/page.tsx"), "utf8");
    assert.match(chromeShell, /data-overlay-layer="chrome"/);
    assert.match(page, /clinical-overlay-chrome/);
    assert.ok(CLINICAL_OVERLAY_Z.chrome < CLINICAL_OVERLAY_Z.drawers);
  });

  it("defines only the six overlay tokens in CSS", () => {
    const css = readFileSync(join(ROOT, "app/globals.css"), "utf8");
    for (const layer of CLINICAL_OVERLAY_LAYER_ORDER) {
      assert.match(css, new RegExp(`--hd-overlay-${layer}:\\s+${CLINICAL_OVERLAY_Z[layer]};`));
    }
    assert.doesNotMatch(css, /--hd-overlay-intelligence/);
    assert.doesNotMatch(css, /--hd-overlay-module/);
    assert.doesNotMatch(css, /--hd-overlay-full-record/);
    assert.doesNotMatch(css, /--hd-overlay-continuity/);
    assert.match(css, /\.clinical-overlay-clinical-content\s*\{/);
    assert.match(
      css,
      /--encounter-chrome-h,\s*0px/,
      "overlay inset must keep a valid calc when chrome height is unpublished",
    );
    assert.match(
      css,
      /--workspace-sidebar-w,\s*var\(--hd-sidebar-w/,
      "overlay inset must spare the panel sidebar",
    );
  });
});
