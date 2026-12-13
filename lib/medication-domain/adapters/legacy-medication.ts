import { customCode, doseParts, doseText } from "../physician-dose";
/**
 * Legacy adapter — Medication Domain ↔ SelectedMedication / MedicationItem.
 * Implements ADR-020 P1. Domain remains SSOT; strings are persistence bridge only.
 */

import {
  durationCodeFromSpec,
  durationSpecFromCode,
  findEntry,
  frequencyCodeFromSpec,
  frequencySpecFromCode,
  getCatalog,
  labelFor,
} from "../catalogs";
import type {
  JurisdictionCode,
  MedicationOrderLine,
  MedicationProductRef,
  StructuredPosology,
} from "../types";
import { emptyPosology } from "../types";
import type { MedicationItem } from "@/lib/services/prescriptions";
import type { SelectedMedication } from "@/lib/types/selected-medication";
import { emptySelectedMedication } from "@/lib/types/selected-medication";
import {
  mergeInstructionsAndObservations,
  splitInstructionsAndObservations,
} from "@/lib/prescription-composer";

const OBS_PREFIX = "Obs.: ";

/** Persistence-oriented strings derived from StructuredPosology (not SSOT). */
export type LegacyPosologyStrings = {
  dosage: string;
  frequency: string;
  duration: string;
  route: string;
};

export function legacyStringsFromPosology(
  posology: StructuredPosology,
  jurisdictionCode: JurisdictionCode = "CL",
): LegacyPosologyStrings {
  const catalog = getCatalog(jurisdictionCode);
  const { locale } = catalog;

  const dosage = doseText(posology, locale);

  let frequency = "";
  const freqCode = frequencyCodeFromSpec(posology.frequency);
  const freqEntry = findEntry(catalog.frequencies, freqCode ?? undefined);
  if (posology.customFrequency && posology.frequency?.kind === "CUSTOM") {
    frequency = posology.frequency.code;
  } else if (freqEntry) {
    // Prefer parser-friendly Spanish interval forms when possible.
    if (posology.frequency?.kind === "EVERY_N_HOURS") {
      frequency = `cada ${posology.frequency.hours} horas`;
    } else if (posology.frequency?.kind === "TIMES_PER_DAY") {
      frequency = `${posology.frequency.times} veces al día`;
    } else {
      frequency = labelFor(freqEntry, locale);
    }
  } else if (posology.frequency?.kind === "CUSTOM") {
    frequency = posology.frequency.code;
  }

  const spec = posology.duration;
  const dur = findEntry(catalog.durations, durationCodeFromSpec(spec));
  const duration =
    spec?.kind === "CUSTOM" && posology.customDuration
      ? spec.code
      : dur
        ? labelFor(dur, locale)
        : spec?.kind === "CUSTOM"
          ? spec.code
          : spec?.kind === "N_DAYS"
            ? String(spec.days) + (locale === "en" ? " days" : " días")
            : spec?.kind === "N_WEEKS"
              ? String(spec.weeks) + (locale === "en" ? " weeks" : " semanas")
              : spec?.kind === "N_MONTHS"
                ? String(spec.months) + (locale === "en" ? " months" : " meses")
                : "";
  return {
    dosage,
    frequency,
    duration,
    route: posology.route ?? "",
  };
}

/**
 * Best-effort hydrate StructuredPosology from legacy free-text fields.
 * Unmatched values land in CUSTOM / legacyOverride — never invent clinical math.
 */
export function posologyFromLegacyStrings(
  strings: Partial<LegacyPosologyStrings>,
  jurisdictionCode: JurisdictionCode = "CL",
): { posology: StructuredPosology; legacyOverride?: string } {
  const catalog = getCatalog(jurisdictionCode);
  const posology = emptyPosology();
  const leftovers: string[] = [];

  const dosage = strings.dosage?.trim() ?? "";
  if (dosage) {
    const m = dosage.match(/^(\d+(?:[.,]\d+)?)\s*(.+)$/i);
    if (m) {
      const amount = Number(m[1]!.replace(",", "."));
      const unitRaw = m[2]!.trim().toLowerCase();
      const unitEntry =
        catalog.doseUnits.find(
          (u) =>
            u.code === unitRaw ||
            u.labelEs.toLowerCase() === unitRaw ||
            u.labelEn.toLowerCase() === unitRaw ||
            `${u.labelEs}s`.toLowerCase() === unitRaw ||
            `${u.labelEn}s`.toLowerCase() === unitRaw,
        ) ??
        catalog.doseUnits.find(
          (u) =>
            (
              ({
                aplicaciones: "application",
                pulverizaciones: "spray",
                viales: "vial",
                patches: "patch",
              }) as Record<string, string>
            )[unitRaw] === u.code,
        );
      if (Number.isFinite(amount) && amount > 0 && unitEntry) {
        posology.dose = { amount, unit: unitEntry.code };
        posology.doseInput = { amount: m[1]!, unit: unitEntry.code };
      } else {
        leftovers.push(`dosage:${dosage}`);
      }
    } else {
      leftovers.push(`dosage:${dosage}`);
    }
  }

  if (dosage && !posology.dose) posology.legacyDose = dosage;
  const frequency = strings.frequency?.trim() ?? "";
  if (frequency) {
    const byLabel = catalog.frequencies.find(
      (f) =>
        f.labelEs.toLowerCase() === frequency.toLowerCase() ||
        f.labelEn.toLowerCase() === frequency.toLowerCase(),
    );
    const interval = frequency.match(/^(?:cada|c\/|every)\s*(\d+)\s*(?:h(?:oras?)?|hours?)$/i);
    const times = frequency.match(/^(\d+)\s*veces?(?:\s*(?:al|\/|por)\s*d[ií]a)?$/i);
    if (byLabel) {
      posology.frequency = frequencySpecFromCode(byLabel.code);
    } else if (interval && findEntry(catalog.frequencies, "EVERY_" + interval[1] + "_HOURS")) {
      posology.frequency = {
        kind: "EVERY_N_HOURS",
        hours: Number(interval[1]),
      };
    } else if (times && /^[1-4]$/.test(times[1])) {
      posology.frequency = {
        kind: "TIMES_PER_DAY",
        times: Number(times[1]),
      };
    } else {
      posology.customFrequency = true;
      posology.frequency = { kind: "CUSTOM", code: frequency };
    }
  }

  const duration = strings.duration?.trim() ?? "";
  if (duration) {
    const byLabel = catalog.durations.find(
      (d) =>
        d.labelEs.toLowerCase() === duration.toLowerCase() ||
        d.labelEn.toLowerCase() === duration.toLowerCase(),
    );
    const days = duration.match(/^(\d+)\s*d[ií]as?$/i);
    if (byLabel) {
      posology.duration = durationSpecFromCode(byLabel.code);
    } else if (days && findEntry(catalog.durations, "DAYS_" + days[1])) {
      posology.duration = { kind: "N_DAYS", days: Number(days[1]) };
    } else if (/^(?:uso )?continuo$|^continuous$/i.test(duration)) {
      posology.duration = { kind: "CONTINUOUS" };
    } else {
      posology.customDuration = true;
      posology.duration = { kind: "CUSTOM", code: duration };
    }
  }

  const route = strings.route?.trim() ?? "";
  if (route) {
    const routeEntry = catalog.routes.find(
      (r) =>
        r.code === route ||
        r.labelEs.toLowerCase() === route.toLowerCase() ||
        r.labelEn.toLowerCase() === route.toLowerCase(),
    );
    posology.route = routeEntry?.code ?? route;
  }

  return {
    posology,
    legacyOverride: leftovers.length > 0 ? leftovers.join("|") : undefined,
  };
}

export function productFromSelectedMedication(
  line: SelectedMedication,
  jurisdictionCode: JurisdictionCode = "CL",
): MedicationProductRef {
  return {
    source: line.source ?? (line.drugPresentationId ? "CATALOG" : undefined),
    drugPresentationId: line.drugPresentationId,
    displayLabel: line.displayLabel,
    innName: line.innName,
    strengthDisplay: line.strengthDisplay,
    doseForm: line.dosageForm,
    routeCode: line.routeCode,
    jurisdictionCode,
    magistral: line.magistral,
  };
}

export function orderLineFromSelectedMedication(
  line: SelectedMedication,
  id: string,
  jurisdictionCode: JurisdictionCode = "CL",
): MedicationOrderLine {
  const { posology, legacyOverride } = posologyFromLegacyStrings(
    {
      dosage: line.dosage,
      frequency: line.frequency,
      duration: line.duration,
      route: line.routeCode ?? line.routeLabel ?? "",
    },
    jurisdictionCode,
  );
  if (
    line.doseAmount &&
    line.doseUnit &&
    !posology.dose &&
    line.dosage === line.doseAmount + " " + line.doseUnit
  ) {
    posology.doseInput = { amount: line.doseAmount, unit: customCode, custom: line.doseUnit };
    posology.dose = { amount: Number(line.doseAmount.replace(",", ".")), unit: line.doseUnit };
    posology.legacyDose = undefined;
  }
  if (line.timing) posology.timingInstructions = [line.timing];
  if (line.routeCode && !posology.route) {
    posology.route = line.routeCode;
  }
  return {
    id,
    product: productFromSelectedMedication(line, jurisdictionCode),
    posology: line.draftPosology ?? posology,
    patientInstructions: line.instructions || undefined,
    clinicalNotes: line.observations || undefined,
    legacyOverride,
  };
}

export function selectedMedicationFromOrderLine(
  line: MedicationOrderLine,
  jurisdictionCode: JurisdictionCode = "CL",
): SelectedMedication {
  const strings = legacyStringsFromPosology(line.posology, jurisdictionCode);
  const base = emptySelectedMedication();
  return {
    ...base,
    draftPosology: line.posology,
    ...doseParts(line.posology, getCatalog(jurisdictionCode).locale),
    timing: line.posology.timingInstructions[0],
    source: line.product.source,
    drugPresentationId: line.product.drugPresentationId,
    displayLabel: line.product.displayLabel,
    innName: line.product.innName,
    strengthDisplay: line.product.strengthDisplay,
    dosageForm: line.product.doseForm,
    routeCode: line.posology.route ?? line.product.routeCode,
    routeLabel: line.posology.route ?? line.product.routeCode,
    dosage: strings.dosage,
    frequency: strings.frequency,
    duration: strings.duration,
    instructions: line.patientInstructions ?? "",
    observations: line.clinicalNotes ?? "",
    magistral: line.product.magistral,
  };
}

export function medicationItemFromOrderLine(
  line: MedicationOrderLine,
  jurisdictionCode: JurisdictionCode = "CL",
): MedicationItem {
  const strings = legacyStringsFromPosology(line.posology, jurisdictionCode);
  const source = line.product.source ?? (line.product.drugPresentationId ? "CATALOG" : "MANUAL");
  return {
    name: line.product.displayLabel.trim(),
    source,
    drugPresentationId: source === "CATALOG" ? line.product.drugPresentationId : undefined,
    ...doseParts(line.posology, getCatalog(jurisdictionCode).locale),
    ...(line.posology.timingInstructions[0] ? { timing: line.posology.timingInstructions[0] } : {}),
    dosage: strings.dosage || undefined,
    frequency: strings.frequency || undefined,
    duration: strings.duration || undefined,
    route: strings.route || undefined,
    instructions: mergeInstructionsAndObservations(
      line.patientInstructions ?? "",
      line.clinicalNotes ?? "",
    ),
    concentration: source === "MANUAL" ? line.product.strengthDisplay || undefined : undefined,
    dosageForm: source === "MANUAL" ? line.product.doseForm || undefined : undefined,
    magistral: source === "MAGISTRAL" ? line.product.magistral : undefined,
  };
}

export function orderLineFromMedicationItem(
  item: MedicationItem,
  id: string,
  jurisdictionCode: JurisdictionCode = "CL",
): MedicationOrderLine {
  const { instructions, observations } = splitInstructionsAndObservations(item.instructions ?? "");
  const selected: SelectedMedication = {
    ...emptySelectedMedication(),
    source: item.source ?? (item.drugPresentationId ? "CATALOG" : "MANUAL"),
    drugPresentationId: item.drugPresentationId,
    displayLabel: item.name ?? "",
    strengthDisplay: item.concentration,
    dosageForm: item.dosageForm,
    routeCode: item.route,
    routeLabel: item.route,
    doseAmount: item.doseAmount,
    doseUnit: item.doseUnit,
    timing: item.timing,
    dosage: item.dosage ?? "",
    frequency: item.frequency ?? "",
    duration: item.duration ?? "",
    instructions,
    observations,
    magistral: item.magistral,
  };
  return orderLineFromSelectedMedication(selected, id, jurisdictionCode);
}

export function orderLinesFromSelectedMedications(
  lines: SelectedMedication[],
  jurisdictionCode: JurisdictionCode = "CL",
): MedicationOrderLine[] {
  if (!lines.length) {
    return [orderLineFromSelectedMedication(emptySelectedMedication(), "line-0", jurisdictionCode)];
  }
  return lines.map((line, i) => orderLineFromSelectedMedication(line, `line-${i}`, jurisdictionCode));
}

export function selectedMedicationsFromOrderLines(
  lines: MedicationOrderLine[],
  jurisdictionCode: JurisdictionCode = "CL",
): SelectedMedication[] {
  if (!lines.length) return [emptySelectedMedication()];
  return lines.map((line) => selectedMedicationFromOrderLine(line, jurisdictionCode));
}

export { OBS_PREFIX };
