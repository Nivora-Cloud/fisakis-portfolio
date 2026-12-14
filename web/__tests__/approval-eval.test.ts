import { describe, it, expect } from "vitest";
import { deriveTwoStep } from "@/lib/approval-eval";
import type { ApprovalSettings } from "@/lib/types";

const s = (over: Partial<ApprovalSettings>): ApprovalSettings => ({
  company_id: "c",
  two_step_enabled: true,
  threshold_amount: 1000,
  threshold_currency: "TRY",
  updated_at: "",
  ...over,
});

describe("deriveTwoStep (Faz mac-59 B4a)", () => {
  it("disabled / no settings → false (single-step, backward compat)", () => {
    expect(deriveTwoStep({ total: 9999, currency: "TRY" }, null)).toBe(false);
    expect(deriveTwoStep({ total: 9999, currency: "TRY" }, s({ two_step_enabled: false }))).toBe(false);
  });

  it("threshold 0 → false (meaningless threshold never blocks)", () => {
    expect(deriveTwoStep({ total: 9999, currency: "TRY" }, s({ threshold_amount: 0 }))).toBe(false);
  });

  it("above threshold same currency → true; at/below → false", () => {
    expect(deriveTwoStep({ total: 1500, currency: "TRY" }, s({})).valueOf()).toBe(true);
    expect(deriveTwoStep({ total: 1000, currency: "TRY" }, s({}))).toBe(false); // eşit → tek-seviye
    expect(deriveTwoStep({ total: 999, currency: "TRY" }, s({}))).toBe(false);
  });

  it("cross-currency → false (conservative; no false block)", () => {
    expect(deriveTwoStep({ total: 9999, currency: "USD" }, s({ threshold_currency: "TRY" }))).toBe(false);
    expect(deriveTwoStep({ total: 9999, currency: "try" }, s({ threshold_currency: "TRY" }))).toBe(true); // case-insensitive
  });
});
