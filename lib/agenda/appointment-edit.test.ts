import assert from "node:assert/strict";
import { it } from "node:test";
import { appointmentStateOptions, planAppointmentEdit, localAppointmentInput, appointmentInputToIso } from "./appointment-edit";
import type { Appointment } from "../services/appointments";
const a: Appointment = { id:"synthetic", startsAt:"2026-12-04T19:21:37.123Z", durationMinutes:30, clinicTimezone:"America/Santiago", status:"CONFIRMED", version:7, reason:"QA" };
const d = { startsAtLocal:localAppointmentInput(a.startsAt!, "America/Santiago"), durationMinutes:30, reason:"QA", status:"CONFIRMED" as const, timezone:"America/Santiago" };
it("status-only transition never sends schedule fields or truncates seconds", () => {
  assert.deepEqual(planAppointmentEdit(a, {...d,status:"CHECKED_IN"}), {kind:"transition",status:"CHECKED_IN",expectedVersion:7});
});
it("requires canonical intermediate states", () => {
  assert.throws(()=>planAppointmentEdit(a,{...d,status:"IN_CONSULTATION"}), /Transición/);
  assert.deepEqual(appointmentStateOptions("CHECKED_IN"),["CHECKED_IN","IN_CONSULTATION","CANCELLED","NO_SHOW"]);
  assert.deepEqual(planAppointmentEdit({...a,status:"IN_CONSULTATION"},{...d,status:"COMPLETED"}),{kind:"transition",status:"COMPLETED",expectedVersion:7});
});
it("unchanged appointment makes no write",()=>assert.deepEqual(planAppointmentEdit(a,d),{kind:"none"}));
it("reschedule keeps schedule validation path and clinic timezone",()=>{
  assert.deepEqual(planAppointmentEdit(a,{...d,startsAtLocal:"2026-12-04T17:30"}),{kind:"edit",payload:{startsAt:"2026-12-04T20:30:00.000Z",clinicTimezone:"America/Santiago",expectedVersion:7}});
});
it("reason-only and duration-only edits send only changed fields",()=>{
  assert.deepEqual(planAppointmentEdit(a,{...d,reason:""}),{kind:"edit",payload:{reason:"",expectedVersion:7}});
  assert.deepEqual(planAppointmentEdit(a,{...d,durationMinutes:45}),{kind:"edit",payload:{durationMinutes:45,expectedVersion:7}});
});
it("rejects mixed mutations and stale/missing version without writes",()=>{
  assert.throws(()=>planAppointmentEdit(a,{...d,status:"CHECKED_IN",reason:"changed"}),/por separado/);
  assert.throws(()=>planAppointmentEdit({...a,version:undefined},d),/Recargue/);
});
it("keeps terminal and financial states out of the clinical transitions",()=>{
  for(const status of ["COMPLETED","CANCELLED","NO_SHOW","REFUND_PENDING","REFUNDED"] as const) assert.deepEqual(appointmentStateOptions(status),[status]);
});
it("uses clinic rather than browser timezone",()=>assert.equal(appointmentInputToIso("2026-12-04T16:21","America/Santiago"),"2026-12-04T19:21:00.000Z"));
