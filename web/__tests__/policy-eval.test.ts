import { describe, it, expect } from "vitest";
import { derivePolicyEval } from "@/lib/policy-eval";
import type { CompanyPolicy } from "@/lib/types";

/* eslint-disable @typescript-eslint/no-explicit-any */
const pol = (over: Partial<CompanyPolicy>): CompanyPolicy => ({
  id: "p",
  company_id: "c",
  category: "",
  max_total: 0,
  currency: "TRY",
  receipt_required_above: 0,
  severity: "warn",
  created_at: "",
  updated_at: "",
  ...over,
});

describe("derivePolicyEval (Faz mac-55 B3)", () => {
  it("no policies → ok, no visual noise", () => {
    expect(derivePolicyEval({ total: 9999 }, [])).toEqual({ level: "ok", reasons: ["ok"] });
  });

  it("category-specific cap exceeded → warn/block by severity", () => {
    const ps = [pol({ category: "Yemek", max_total: 100, severity: "warn" })];
    expect(derivePolicyEval({ total: 150, category: "Yemek", currency: "TRY" }, ps).level).toBe("warn");
    const pb = [pol({ category: "Yemek", max_total: 100, severity: "block" })];
    const r = derivePolicyEval({ total: 150, category: "Yemek" }, pb);
    expect(r.level).toBe("block");
    expect(r.reasons).toContain("over_max");
  });

  it("category mismatch → ignored", () => {
    const ps = [pol({ category: "Yemek", max_total: 100 })];
    expect(derivePolicyEval({ total: 150, category: "Akaryakıt" }, ps).level).toBe("ok");
  });

  it("global policy (category='') applies to all categories; case-insensitive", () => {
    const ps = [pol({ category: "", max_total: 100 })];
    expect(derivePolicyEval({ total: 150, category: "her ne olursa" }, ps).level).toBe("warn");
    const pc = [pol({ category: "YEMEK", max_total: 100 })];
    expect(derivePolicyEval({ total: 150, category: " yemek " }, pc).level).toBe("warn");
  });

  it("currency mismatch → max_total skipped (no cross-currency false positive)", () => {
    const ps = [pol({ max_total: 100, currency: "TRY" })];
    expect(derivePolicyEval({ total: 150, currency: "EUR" }, ps).level).toBe("ok");
  });

  it("receipt_required_above: missing doc no → warn; present → ok; block-severity still warn", () => {
    const ps = [pol({ receipt_required_above: 100, severity: "block" })];
    expect(derivePolicyEval({ total: 150 }, ps)).toMatchObject({ level: "warn" });
    expect(derivePolicyEval({ total: 150, document_no: "FT-1" }, ps).level).toBe("ok");
    expect(derivePolicyEval({ total: 50 }, ps).level).toBe("ok");
  });

  it("multiple matching policies → worst level wins", () => {
    const ps = [
      pol({ category: "", receipt_required_above: 100 }), // warn
      pol({ category: "Yemek", max_total: 100, severity: "block" }), // block
    ];
    expect(derivePolicyEval({ total: 150, category: "Yemek" }, ps).level).toBe("block");
  });

  it("INVARIANT: returns only {level, reasons} — never mutates input", () => {
    const r = { total: 150, category: "Yemek" };
    const out = derivePolicyEval(r, [pol({ category: "Yemek", max_total: 100, severity: "block" })]);
    expect(Object.keys(out).sort()).toEqual(["level", "reasons"]);
    expect(r).toEqual({ total: 150, category: "Yemek" }); // unchanged
  });
});
