import { findEntry, getCatalog, labelFor, type CatalogLocale } from "./catalogs";
import type { StructuredPosology } from "./types";

export type DoseInput = { amount: string; unit: string; custom?: string };
export const customCode = "__text__";
export const validAmount = (s: string) =>
  /^\d+(?:[.,]\d+)?$/.test(s) && s.length <= 24 && Number(s.replace(",", ".")) > 0;
export const validText = (s: string, limit: number) =>
  !!s.trim() && s.length <= limit && /[\p{L}\p{N}]/u.test(s) && !/[\u0000-\u001f\u007f]/.test(s);

export function draftDose(value: StructuredPosology): DoseInput {
  return (
    value.doseInput ?? {
      amount: value.dose ? String(value.dose.amount) : "",
      unit: value.dose?.unit ?? "",
    }
  );
}

export function doseChange(value: StructuredPosology, input: DoseInput): StructuredPosology {
  const unit = input.unit === customCode ? input.custom?.trim() : input.unit;
  return {
    ...value,
    doseInput: input,
    legacyDose: undefined,
    dose:
      validAmount(input.amount) && unit
        ? { amount: Number(input.amount.replace(",", ".")), unit }
        : null,
  };
}

export function doseParts(value: StructuredPosology, locale: CatalogLocale = "es") {
  const input = draftDose(value);
  if (!value.dose) return undefined;
  const entry = findEntry(getCatalog("CL").doseUnits, input.unit);
  let unit = entry ? labelFor(entry, locale) : value.dose.unit.trim();
  if (
    entry &&
    value.dose.amount !== 1 &&
    [
      "tablet",
      "capsule",
      "ampoule",
      "sachet",
      "puff",
      "patch",
      "drop",
      "application",
      "spray",
      "vial",
    ].includes(entry.code)
  ) {
    if (locale === "es")
      unit =
        (
          { aplicación: "aplicaciones", pulverización: "pulverizaciones", vial: "viales" } as Record<
            string,
            string
          >
        )[unit] ?? unit + "s";
    else unit += entry.code === "patch" ? "es" : "s";
  }
  return { doseAmount: input.amount, doseUnit: unit };
}

export function doseText(value: StructuredPosology, locale: CatalogLocale = "es") {
  const parts = doseParts(value, locale);
  return parts ? parts.doseAmount + " " + parts.doseUnit : (value.legacyDose ?? "");
}

export function posologyError(p?: StructuredPosology) {
  if (!p) return "";
  const input = draftDose(p);
  if (input.amount || input.unit || input.custom) {
    if (!validAmount(input.amount)) return "Indique una cantidad positiva, entera o decimal.";
    if (
      !input.unit ||
      (input.unit === customCode &&
        (!validText(input.custom ?? "", 48) || !/\p{L}/u.test(input.custom ?? "")))
    )
      return "Complete la unidad de dosis.";
  }
  for (const [key, label] of [
    ["frequency", "frecuencia"],
    ["duration", "duración"],
  ] as const) {
    const field = p[key];
    if (field?.kind === "CUSTOM" && !validText(field.code, 160))
      return "Complete la " + label + " personalizada.";
  }
  return "";
}
