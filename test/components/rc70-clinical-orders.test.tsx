import { useState } from "react";
import { beforeEach, afterAll, describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import { ImagingOrdersPanel } from "@/app/panel/consultas/[id]/_components/chart/ImagingOrdersPanel";
import { PosologyFields } from "@/components/medication-order/PosologyFields";
import {
  orderLineFromSelectedMedication,
  selectedMedicationFromOrderLine,
} from "@/lib/medication-domain/adapters/legacy-medication";
import {
  medicationItemFromSelectedMedication,
  selectedMedicationFromMedicationItem,
} from "@/lib/prescription-composer";
import { posologyError } from "@/lib/medication-domain/physician-dose";

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), confirm: vi.fn(), pdf: vi.fn() }));
vi.mock("@/lib/heydoctor-api", () => ({
  heydoctorApi: api,
  getApiErrorMessage: () => "Error sintético",
}));
vi.mock("@/lib/hab-authority/api", () => ({ confirmEmitClassForPersist: api.confirm }));
vi.mock("@/lib/download-clinical-pdf", () => ({ downloadClinicalPdf: api.pdf }));
vi.mock("@/components/clinical/InternationalReferenceSearch", () => ({
  InternationalReferenceSearch: () => null,
}));
vi.mock("@/components/clinical/NationalPrivateReference", () => ({
  NationalPrivateReference: () => null,
}));
const scroll = HTMLElement.prototype.scrollIntoView;
beforeEach(() => {
  HTMLElement.prototype.scrollIntoView = vi.fn();
  api.get.mockResolvedValue({ data: [] });
  api.post.mockResolvedValue({ data: { id: "order" } });
  api.confirm.mockResolvedValue("confirmed");
});
afterAll(() => {
  HTMLElement.prototype.scrollIntoView = scroll;
});
const input = (el: HTMLElement, value: string) => fireEvent.change(el, { target: { value } });
const write = (label: string, value: string) => input(screen.getByLabelText(label), value);
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const add = () => click("+ Agregar estudio");

describe("Imaging order", () => {
  it("shows missing fields, edits without duplication and confirms a single three-study order", async () => {
    render(<ImagingOrdersPanel consultationId="visit" />);
    await screen.findByLabelText("Estudio");
    expect(screen.getByRole("status")).toHaveTextContent("región anatómica, motivo clínico");
    write("Buscar en HeyDoctor Imaging", "Radiografía de tórax");
    click("Radiografía de tórax");
    expect(screen.getByLabelText("Región anatómica")).toHaveValue("Tórax");
    expect(screen.getByLabelText("Motivo clínico")).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Falta completar para agregar: motivo clínico.",
    );
    expect(screen.getByText("+ Agregar estudio")).toBeDisabled();
    write("Región anatómica", "Zona uno");
    write("Motivo clínico", "Control sintético");
    fireEvent.click(screen.getByRole("checkbox"));
    add();
    expect(screen.getByLabelText("Motivo clínico")).toHaveValue("Control sintético");
    for (const name of ["B", "Descartar", "C"]) {
      write("Estudio", "Estudio " + name);
      write("Región anatómica", "Zona " + name);
      add();
    }
    click("Eliminar estudio 3");
    click("Editar estudio 2");
    write("Región anatómica", "Zona corregida");
    expect(screen.getByText(/Confirmar y emitir/)).toBeDisabled();
    click("Guardar cambios");
    click("Editar estudio 1");
    write("Estudio", "No guardar");
    click("Cancelar edición");
    const result = [
      { study: "Radiografía de tórax", region: "Zona uno" },
      { study: "Estudio B", region: "Zona corregida" },
      { study: "Estudio C", region: "Zona C" },
    ].map((row) => ({ ...row, reason: "Control sintético", priority: "routine" }));
    api.get.mockResolvedValueOnce({ data: [{ id: "order", items: result }] });
    click(/Confirmar y emitir orden \(3 estudios\)/);
    await screen.findByText("PDF");
    expect(api.confirm).toHaveBeenCalledExactlyOnceWith({
      consultationId: "visit",
      actKind: "orders_ready",
    });
    expect(api.post).toHaveBeenCalledExactlyOnceWith("/imaging-orders", {
      consultationId: "visit",
      habDecisionId: "confirmed",
      items: result,
    });
    click("PDF");
    await waitFor(() =>
      expect(api.pdf).toHaveBeenCalledExactlyOnceWith(
        "/imaging-orders/order/pdf",
        "orden-imagenologia.pdf",
      ),
    );
  });
  it("retains the same confirmation after a lost response and resets on visit change", async () => {
    const view = render(<ImagingOrdersPanel consultationId="one" />);
    await screen.findByLabelText("Estudio");
    write("Estudio", "Prueba");
    write("Región anatómica", "Zona");
    write("Motivo clínico", "Control");
    add();
    expect(screen.getByLabelText("Motivo clínico")).toHaveValue("");
    api.post.mockRejectedValueOnce(new Error("timeout"));
    click(/Confirmar y emitir/);
    await screen.findByRole("alert");
    click(/Confirmar y emitir/);
    await waitFor(() => expect(api.post).toHaveBeenCalledTimes(2));
    expect(api.confirm).toHaveBeenCalledTimes(1);
    expect(api.post.mock.calls[0]).toEqual(api.post.mock.calls[1]);
    await screen.findByLabelText("Estudio");
    write("Estudio", "Borrador anterior");
    view.rerender(<ImagingOrdersPanel consultationId="two" />);
    expect(await screen.findByLabelText("Estudio")).toHaveValue("");
  });
});

function Form() {
  const [selected, set] = useState(() =>
    selectedMedicationFromMedicationItem({
      source: "MANUAL",
      name: "Producto sintético",
      dosageForm: "solución",
      concentration: "5 mg/mL",
    }),
  );
  const line = orderLineFromSelectedMedication(selected, "line");
  return (
    <>
      <PosologyFields
        value={line.posology}
        onChange={(posology) => set(selectedMedicationFromOrderLine({ ...line, posology }))}
      />
      <output data-testid="dto">
        {JSON.stringify(medicationItemFromSelectedMedication(selected))}
      </output>
      <button disabled={!!posologyError(line.posology)}>Guardar</button>
    </>
  );
}
function pick(key: string, option: string) {
  const box = within(screen.getByTestId("posology-" + key));
  fireEvent.focus(box.getByRole("combobox"));
  fireEvent.click(box.getByText(option));
}
const dto = () => JSON.parse(screen.getByTestId("dto").textContent!);
describe("Physician-entered directions", () => {
  it.each([
    ["10", "drop", "gotas", "En la mañana", "Permanente"],
    ["12", "drop", "gotas", "En la tarde", "6 meses"],
    ["15", "drop", "gotas", "En la noche", "6 meses"],
    ["1", "puff", "puff", "En la mañana", "6 meses"],
    ["1", "application", "aplicación", "En la noche", "Permanente"],
  ])("round-trips %s %s %s %s %s", (amount, unit, display, frequency, duration) => {
    render(<Form />);
    expect(screen.getByTestId("posology-dose")).toHaveValue("");
    input(screen.getByTestId("posology-dose-unit"), unit);
    expect(screen.getByTestId("posology-dose")).toHaveValue("");
    expect(screen.getByText("Guardar")).toBeDisabled();
    input(screen.getByTestId("posology-dose"), amount);
    pick("frequency", frequency);
    pick("duration", duration);
    pick("route", "Oral");
    pick("timing", "Con alimentos");
    expect(dto()).toMatchObject({
      dosage: amount + " " + display,
      doseAmount: amount,
      doseUnit: display,
      frequency,
      duration,
      route: "oral",
      timing: "with_food",
      dosageForm: "solución",
      concentration: "5 mg/mL",
    });
    const line = orderLineFromSelectedMedication(selectedMedicationFromMedicationItem(dto()), "line");
    expect(medicationItemFromSelectedMedication(selectedMedicationFromOrderLine(line))).toEqual(
      dto(),
    );
  });
  it.each(["Cada 11 horas", "Cada 8 horas después del control", "5 veces al día"])(
    "preserves the full custom schedule %s on re-open",
    (frequency) => {
      const selected = selectedMedicationFromMedicationItem({
        name: "Producto",
        frequency,
        duration: "11 días",
        dosage: "1 medida especial",
      });
      const line = orderLineFromSelectedMedication(selected, "line");
      expect(
        medicationItemFromSelectedMedication(selectedMedicationFromOrderLine(line)),
      ).toMatchObject({ frequency, duration: "11 días", dosage: "1 medida especial" });
    },
  );
  it("preserves decimal precision, spaces and validated custom directions", () => {
    render(<Form />);
    input(screen.getByTestId("posology-dose"), "0,50");
    input(screen.getByTestId("posology-dose-unit"), "__text__");
    write("Unidad personalizada", "123");
    expect(screen.getByText("Guardar")).toBeDisabled();
    write("Unidad personalizada", "medida propia");
    pick("frequency", "Personalizada");
    pick("duration", "Personalizada");
    expect(screen.getByText("Guardar")).toBeDisabled();
    write("Frecuencia personalizada", "Al ");
    expect(screen.getByLabelText("Frecuencia personalizada")).toHaveValue("Al ");
    write("Frecuencia personalizada", "Al despertar");
    write("Duración personalizada", "Hasta el control");
    expect(screen.getByText("Guardar")).toBeEnabled();
    expect(dto()).toMatchObject({
      doseAmount: "0,50",
      doseUnit: "medida propia",
      duration: "Hasta el control",
      frequency: "Al despertar",
    });
  });
});
