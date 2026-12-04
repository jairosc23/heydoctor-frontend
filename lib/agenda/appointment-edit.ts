import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import type { Appointment, AppointmentStatus, UpdateAppointmentPayload } from "../services/appointments";

// Staff-facing subset of the authoritative backend state machine.
// Refunds remain in the financial workflow; the API enforces all transitions.
const next: Record<AppointmentStatus, AppointmentStatus[]> = {
  DRAFT: ["PENDING_CONFIRMATION", "CONFIRMED", "CANCELLED"],
  PENDING_CONFIRMATION: ["CONFIRMED", "CANCELLED", "NO_SHOW"],
  CONFIRMED: ["CHECKED_IN", "CANCELLED", "NO_SHOW"],
  CHECKED_IN: ["IN_CONSULTATION", "CANCELLED", "NO_SHOW"],
  IN_CONSULTATION: ["COMPLETED", "CANCELLED"],
  COMPLETED: [], CANCELLED: [], NO_SHOW: [], REFUND_PENDING: [], REFUNDED: [],
};
export const appointmentStateLabel: Record<AppointmentStatus, string> = {
  DRAFT: "Borrador", PENDING_CONFIRMATION: "Programada", CONFIRMED: "Confirmada",
  CHECKED_IN: "Paciente presente", IN_CONSULTATION: "En curso",
  COMPLETED: "Completada", CANCELLED: "Cancelada", NO_SHOW: "No asistió",
  REFUND_PENDING: "Reembolso pendiente", REFUNDED: "Reembolsada",
};
export function appointmentStateOptions(status?: AppointmentStatus): AppointmentStatus[] {
  return status && next[status] ? [status, ...next[status]] : [];
}
export function localAppointmentInput(iso: string, timezone: string): string {
  return formatInTimeZone(iso, timezone, "yyyy-MM-dd'T'HH:mm");
}
export function appointmentInputToIso(input: string, timezone: string): string {
  const date = fromZonedTime(input, timezone);
  const iso = date.toISOString();
  if (localAppointmentInput(iso, timezone) !== input) {
    throw new Error("Hora local inválida en la zona horaria de la clínica.");
  }
  return iso;
}
type Draft = { startsAtLocal: string; durationMinutes: number; reason: string; status: AppointmentStatus | ""; timezone: string };
type Plan = { kind: "none" } | { kind: "edit"; payload: UpdateAppointmentPayload } | { kind: "transition"; status: AppointmentStatus; expectedVersion: number };
export function planAppointmentEdit(a: Appointment, d: Draft): Plan {
  const original = a.startsAt ?? a.date;
  if (!original || !a.status || !d.status || !Number.isInteger(a.version) || (a.version ?? 0) < 1) {
    throw new Error("Recargue la cita antes de guardar.");
  }
  const version = a.version!;
  const payload: UpdateAppointmentPayload = {};
  // Compare the original displayed minute, not a round-tripped timestamp.
  // Existing seconds and offsets must not be truncated by a status-only save.
  if (d.startsAtLocal !== localAppointmentInput(original, d.timezone)) {
    payload.startsAt = appointmentInputToIso(d.startsAtLocal, d.timezone);
    payload.clinicTimezone = d.timezone;
  }
  if (d.durationMinutes !== (a.durationMinutes ?? 30)) payload.durationMinutes = d.durationMinutes;
  if (d.reason !== (a.reason ?? "")) payload.reason = d.reason;
  const changed = Object.keys(payload).length > 0;
  if (d.status !== a.status) {
    if (!appointmentStateOptions(a.status).includes(d.status)) throw new Error("Transición no permitida.");
    if (changed) throw new Error("Guarde los cambios de datos u horario por separado del cambio de estado.");
    return { kind: "transition", status: d.status, expectedVersion: version };
  }
  return changed ? { kind: "edit", payload: { ...payload, expectedVersion: version } } : { kind: "none" };
}
