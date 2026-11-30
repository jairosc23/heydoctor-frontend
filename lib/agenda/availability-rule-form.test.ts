import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  clockToMinutes,
  emptyAvailabilityRuleForm,
  minutesToClock,
  ruleToFormState,
  readSubmittedAvailabilityRuleForm,
  validateAvailabilityRuleForm,
} from "./availability-rule-form";

describe("availability-rule-form (Agenda Enterprise Phase 2)", () => {
  it("converts clock ↔ minutes", () => {
    assert.equal(clockToMinutes("09:30"), 570);
    assert.equal(minutesToClock(570), "09:30");
    assert.equal(clockToMinutes("25:00"), null);
  });

  it("rejects end before start", () => {
    const form = emptyAvailabilityRuleForm();
    form.startTime = "14:00";
    form.endTime = "12:00";
    const v = validateAvailabilityRuleForm(form, { requireDoctorId: false });
    assert.equal(v.ok, false);
    assert.ok(v.errors.some((e) => e.includes("fin")));
  });

  it("requires doctorId for admin", () => {
    const form = emptyAvailabilityRuleForm("");
    const v = validateAvailabilityRuleForm(form, { requireDoctorId: true });
    assert.equal(v.ok, false);
  });

  it("builds create payload from form", () => {
    const form = emptyAvailabilityRuleForm("d1");
    form.dayOfWeek = 2;
    form.startTime = "10:00";
    form.endTime = "12:30";
    form.effectiveFrom = "2026-08-01";
    form.isActive = false;
    const v = validateAvailabilityRuleForm(form, { requireDoctorId: true });
    assert.equal(v.ok, true);
    assert.deepEqual(v.payload, {
      dayOfWeek: 2,
      startMinutes: 600,
      endMinutes: 750,
      effectiveFrom: "2026-08-01",
      isActive: false,
      doctorId: "d1",
    });
  });

  it("RC42 uses submitted DOM times/dates rather than stale React defaults", () => {
    const stale = emptyAvailabilityRuleForm("");
    const data = new FormData();
    data.set("dayOfWeek", "1");
    data.set("doctorId", "00e4a113-788b-4fec-8b19-b783b18eff27");
    data.set("startTime", "20:00");
    data.set("endTime", "22:00");
    data.set("effectiveFrom", "2026-12-01");
    data.set("effectiveUntil", "2026-12-31");
    data.set("isActive", "on");
    const actual = readSubmittedAvailabilityRuleForm(data, stale, {
      hasDoctorSelector: true,
    });
    const result = validateAvailabilityRuleForm(actual, {
      requireDoctorId: true,
    });
    assert.equal(result.ok, true);
    assert.deepEqual(result.payload, {
      dayOfWeek: 1,
      startMinutes: 1200,
      endMinutes: 1320,
      effectiveFrom: "2026-12-01",
      effectiveUntil: "2026-12-31",
      isActive: true,
      doctorId: "00e4a113-788b-4fec-8b19-b783b18eff27",
    });
  });

  it("RC42 fails closed if submitted date/time controls are absent", () => {
    const data = new FormData();
    data.set("startTime", "20:00");
    assert.throws(
      () => readSubmittedAvailabilityRuleForm(data, emptyAvailabilityRuleForm(), {
        hasDoctorSelector: true,
      }),
      /Falta el campo de agenda/,
    );
  });

  it("RC42 preserves physician identity while editing and tracks unchecked isActive", () => {
    const data = new FormData();
    data.set("dayOfWeek", "6");
    data.set("startTime", "15:00");
    data.set("endTime", "19:00");
    data.set("effectiveFrom", "2026-12-01");
    data.set("effectiveUntil", "2026-12-31");
    const actual = readSubmittedAvailabilityRuleForm(
      data,
      emptyAvailabilityRuleForm("doctor-existing"),
      { hasDoctorSelector: false },
    );
    assert.equal(actual.doctorId, "doctor-existing");
    assert.equal(actual.isActive, false);
    assert.equal(validateAvailabilityRuleForm(actual, {requireDoctorId: false}).payload?.startMinutes, 900);
  });

  it("maps rule entity to form state", () => {
    const form = ruleToFormState({
      id: "r1",
      clinicId: "c1",
      doctorId: "d1",
      dayOfWeek: 5,
      startMinutes: 480,
      endMinutes: 600,
      effectiveFrom: "2026-01-01",
      effectiveUntil: null,
      isActive: true,
    });
    assert.equal(form.dayOfWeek, 5);
    assert.equal(form.startTime, "08:00");
    assert.equal(form.endTime, "10:00");
    assert.equal(form.effectiveFrom, "2026-01-01");
  });
});
