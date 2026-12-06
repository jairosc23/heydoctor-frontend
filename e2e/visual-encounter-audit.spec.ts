/**
 * Capturas visuales del Clinical Encounter™.
 * Ejecutar con preview staging + credenciales:
 *   cp e2e/.env.e2e.example .env.e2e  # completar vars
 *   set -a && source .env.e2e && set +a
 *   npx playwright test e2e/visual-encounter-audit.spec.ts --config e2e/playwright.config.ts
 */
import { test, expect } from "@playwright/test";
import path from "node:path";

const E2E_READY =
  Boolean(process.env.E2E_BASE_URL) &&
  Boolean(process.env.E2E_DOCTOR_EMAIL) &&
  Boolean(process.env.E2E_DOCTOR_PASSWORD);

const CONSULTATION_ID =
  process.env.E2E_CONSULTATION_HTA || process.env.E2E_CONSULTATION_DM2;

const OUT_DIR = path.join(process.cwd(), "visual-audit", "hito5", "live");

test.describe("Visual audit — Clinical Encounter Hito 5", () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!E2E_READY || !CONSULTATION_ID, "Requiere .env.e2e completo");

    await page.goto("/login");
    await page.getByLabel(/correo|email/i).fill(process.env.E2E_DOCTOR_EMAIL!);
    await page.getByLabel(/contraseña|password/i).fill(
      process.env.E2E_DOCTOR_PASSWORD!,
    );
    await page.getByRole("button", { name: /iniciar|entrar|login/i }).click();
    await expect(page).not.toHaveURL(/\/login/);
    await page.goto(`/panel/consultas/${CONSULTATION_ID}`);
    await expect(page.getByTestId("clinical-encounter-chart")).toBeVisible({
      timeout: 30_000,
    });
  });

  for (const [name, width, height] of [
    ["desktop", 1440, 900],
    ["tablet", 834, 1194],
    ["mobile", 390, 844],
  ] as const) {
    test(`captura ${name} — inicio consulta`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.screenshot({
        path: path.join(OUT_DIR, `${name}-01-inicio.png`),
        fullPage: false,
      });
    });
  }

  test("Signature-ready does not cover original clinical action controls", async ({ page }) => {
    for (const width of [1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const rail = page.getByTestId("clinical-navigation-rail");
      const actions = page.getByTestId("clinical-action-bar");
      await expect(rail).toHaveAttribute("data-orientation", "vertical");
      for (const id of ["encounter-section-3", "encounter-section-10", "encounter-section-20"]) {
        await page.locator("#" + id).scrollIntoViewIfNeeded();
        await expect.poll(async () => {
          const bar = await actions.boundingBox();
          const buttons = actions.locator("button[data-module]");
          const first = await buttons.first().boundingBox();
          if (!bar || !first || Math.abs(first.x - bar.x) > 2) return false;
          return buttons.evaluateAll(items => items.length > 0 && items.every(el => {
            const r = el.getBoundingClientRect();
            const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
            return !!hit && el.contains(hit);
          }));
        }).toBe(true);
      }
    }
  });

  const sections = [
    { id: "encounter-section-1", file: "identificacion" },
    { id: "encounter-section-3", file: "anamnesis" },
    { id: "encounter-section-9", file: "vitales" },
    { id: "encounter-section-10", file: "examen-fisico" },
    { id: "encounter-section-11", file: "diagnostico" },
    { id: "encounter-section-13", file: "tratamiento" },
    { id: "encounter-section-21", file: "clinical-documents" },
    { id: "encounter-section-23", file: "clinical-orders" },
    { id: "encounter-section-24", file: "clinical-decisions" },
    { id: "encounter-section-25", file: "clinical-authority" },
    { id: "encounter-section-26", file: "clinical-artifacts" },
    { id: "encounter-section-27", file: "longitudinal-records" },
    { id: "encounter-section-28", file: "clinical-rules" },
    { id: "encounter-section-29", file: "clinical-understanding" },
    { id: "encounter-section-30", file: "clinical-reasoning" },
    { id: "encounter-section-31", file: "clinical-recommendation" },
    { id: "encounter-section-32", file: "clinical-outcomes" },
    { id: "encounter-section-33", file: "clinical-governance" },
    { id: "encounter-section-34", file: "human-decision" },
    { id: "encounter-section-35", file: "clinical-execution" },
    { id: "encounter-section-36", file: "clinical-learning" },
    { id: "encounter-section-37", file: "clinical-reentry" },
    { id: "encounter-section-38", file: "clinical-knowledge" },
    { id: "encounter-section-39", file: "clinical-evidence" },
    { id: "encounter-section-40", file: "clinical-scientific-governance" },
    { id: "encounter-section-41", file: "clinical-knowledge-federation" },
    { id: "encounter-section-42", file: "clinical-knowledge-jurisdiction" },
    { id: "encounter-section-43", file: "clinical-knowledge-engine" },
    { id: "encounter-section-44", file: "clinical-knowledge-grounding" },
    { id: "encounter-section-20", file: "firma" },
    { id: "encounter-section-22", file: "documentos" },
  ];

  for (const { id, file } of sections) {
    test(`scroll — ${file}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      const el = page.locator(`#${id}`);
      if (await el.count()) {
        await el.scrollIntoViewIfNeeded();
        await page.screenshot({
          path: path.join(OUT_DIR, `desktop-scroll-${file}.png`),
          fullPage: false,
        });
      }
    });
  }
});
