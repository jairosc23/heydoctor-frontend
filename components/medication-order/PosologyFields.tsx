"use client";

import {
  customCode,
  doseChange,
  draftDose,
  posologyError,
} from "@/lib/medication-domain/physician-dose";
import { CatalogCombobox } from "./CatalogCombobox";
import {
  durationCodeFromSpec,
  durationSpecFromCode,
  frequencyCodeFromSpec,
  frequencySpecFromCode,
  getCatalog,
  labelFor,
  type JurisdictionCode,
  type StructuredPosology,
} from "@/lib/medication-domain";

export type PosologyFieldsProps = {
  value: StructuredPosology;
  onChange: (next: StructuredPosology) => void;
  /** Pharmaceutical form (presentation) — stored on product, edited here for UX. */
  doseFormCode?: string | null;
  onDoseFormChange?: (code: string | null) => void;
  jurisdictionCode?: JurisdictionCode;
  disabled?: boolean;
  idPrefix?: string;
};

export function PosologyFields({
  value,
  onChange,
  doseFormCode = null,
  onDoseFormChange,
  jurisdictionCode = "CL",
  disabled,
  idPrefix = "posology",
}: PosologyFieldsProps) {
  const catalog = getCatalog(jurisdictionCode);
  const { locale } = catalog;
  const freqCode = frequencyCodeFromSpec(value.frequency) ?? "";
  const durCode = durationCodeFromSpec(value.duration) ?? "";
  const input = draftDose(value);
  const customFrequency =
    value.customFrequency ||
    (value.frequency?.kind === "CUSTOM" && !catalog.frequencies.some((e) => e.code === freqCode));
  const customDuration =
    value.customDuration ||
    (value.duration?.kind === "CUSTOM" && !catalog.durations.some((e) => e.code === durCode));
  const manual = { code: customCode, labelEs: "Personalizada", labelEn: "Custom" };
  const field =
    "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20";
  const error = posologyError(value);

  return (
    <div
      className="grid gap-3 sm:grid-cols-2"
      data-testid="medication-posology-fields"
      data-jurisdiction={jurisdictionCode}
    >
      {onDoseFormChange ? (
        <div className="sm:col-span-2">
          <CatalogCombobox
            id={`${idPrefix}-presentation`}
            data-testid="posology-presentation"
            label="Presentación"
            entries={catalog.doseForms}
            valueCode={doseFormCode}
            onChangeCode={onDoseFormChange}
            locale={locale}
            placeholder="Buscar presentación…"
            disabled={disabled}
            emptyLabel="Seleccionar presentación…"
          />
        </div>
      ) : null}

      <label className="text-xs font-semibold">
        Cantidad por dosis
        <input
          type="text"
          inputMode="decimal"
          autoComplete="off"
          data-testid="posology-dose"
          className={field}
          disabled={disabled}
          maxLength={24}
          value={input.amount}
          onChange={(e) => onChange(doseChange(value, { ...input, amount: e.target.value }))}
        />
      </label>
      <label className="text-xs font-semibold">
        Unidad de dosis
        <select
          data-testid="posology-dose-unit"
          className={field}
          value={input.unit}
          disabled={disabled}
          onChange={(e) =>
            onChange(doseChange(value, { amount: input.amount, unit: e.target.value }))
          }
        >
          <option value="">Seleccione la unidad</option>
          {[...catalog.doseUnits, manual].map((entry) => (
            <option key={entry.code} value={entry.code}>
              {labelFor(entry, locale)}
            </option>
          ))}
        </select>
      </label>
      {input.unit === customCode && (
        <label className="text-xs font-semibold sm:col-span-2">
          Unidad personalizada
          <input
            className={field}
            value={input.custom ?? ""}
            disabled={disabled}
            maxLength={48}
            onChange={(e) => onChange(doseChange(value, { ...input, custom: e.target.value }))}
          />
        </label>
      )}
      {value.legacyDose && (
        <p className="text-xs sm:col-span-2">Dosis registrada · {value.legacyDose}</p>
      )}
      {error && (
        <p className="text-xs text-amber-800 sm:col-span-2" role="status">
          {error}
        </p>
      )}
      <CatalogCombobox
        id={`${idPrefix}-frequency`}
        data-testid="posology-frequency"
        label="Frecuencia"
        entries={[...catalog.frequencies, manual]}
        valueCode={customFrequency ? customCode : freqCode || null}
        onChangeCode={(code) => {
          onChange({
            ...value,
            customFrequency: code === customCode,
            frequency:
              code === customCode
                ? { kind: "CUSTOM", code: "" }
                : code
                  ? frequencySpecFromCode(code)
                  : null,
            asNeeded: code === "PRN" ? { conditionCode: "as_needed" } : undefined,
          });
        }}
        locale={locale}
        placeholder="Buscar frecuencia…"
        disabled={disabled}
        emptyLabel="Seleccionar frecuencia…"
      />

      <CatalogCombobox
        id={`${idPrefix}-duration`}
        data-testid="posology-duration"
        label="Duración"
        entries={[...catalog.durations, manual]}
        valueCode={customDuration ? customCode : durCode || null}
        onChangeCode={(code) => {
          onChange({
            ...value,
            customDuration: code === customCode,
            duration:
              code === customCode
                ? { kind: "CUSTOM", code: "" }
                : code
                  ? durationSpecFromCode(code)
                  : null,
          });
        }}
        locale={locale}
        placeholder="Buscar duración…"
        disabled={disabled}
        emptyLabel="Seleccionar duración…"
      />

      {customFrequency && (
        <label className="block text-xs font-semibold">
          Frecuencia personalizada
          <input
            className={field}
            value={value.frequency?.kind === "CUSTOM" ? value.frequency.code : ""}
            maxLength={160}
            disabled={disabled}
            onChange={(e) =>
              onChange({
                ...value,
                customFrequency: true,
                frequency: { kind: "CUSTOM", code: e.target.value },
              })
            }
          />
        </label>
      )}
      {customDuration && (
        <label className="block text-xs font-semibold">
          Duración personalizada
          <input
            className={field}
            value={value.duration?.kind === "CUSTOM" ? value.duration.code : ""}
            maxLength={160}
            disabled={disabled}
            onChange={(e) =>
              onChange({
                ...value,
                customDuration: true,
                duration: { kind: "CUSTOM", code: e.target.value },
              })
            }
          />
        </label>
      )}
      <CatalogCombobox
        id={`${idPrefix}-route`}
        data-testid="posology-route"
        label="Vía"
        entries={
          value.route && !catalog.routes.some((r) => r.code === value.route)
            ? [...catalog.routes, { code: value.route, labelEs: value.route, labelEn: value.route }]
            : catalog.routes
        }
        valueCode={value.route}
        onChangeCode={(code) => onChange({ ...value, route: code })}
        locale={locale}
        placeholder="Buscar vía…"
        disabled={disabled}
        emptyLabel="Seleccionar vía…"
      />

      <div className="sm:col-span-2">
        <CatalogCombobox
          id={`${idPrefix}-timing`}
          data-testid="posology-timing"
          label="Indicaciones"
          entries={catalog.timingInstructions}
          valueCode={value.timingInstructions[0] ?? null}
          onChangeCode={(code) =>
            onChange({
              ...value,
              timingInstructions: code ? [code] : [],
            })
          }
          locale={locale}
          placeholder="Buscar indicación…"
          disabled={disabled}
          emptyLabel="Sin indicación adicional…"
        />
      </div>
    </div>
  );
}
