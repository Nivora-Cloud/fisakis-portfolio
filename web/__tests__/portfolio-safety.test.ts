import { describe, it, expect } from "vitest";
import { safeCell } from "@/lib/export-safe";
import { deriveValidity } from "@/lib/receipt-validity";

describe("portfolio safety examples", () => {
  it("treats formula-like spreadsheet cells as text", () => {
    expect(safeCell("=1+1")).toBe("\x27=1+1");
    expect(safeCell("Office supplies")).toBe("Office supplies");
  });
  it("requests review for an unread receipt", () => {
    expect(deriveValidity({ total: 0, vat: 0, receipt_date: "" }, null)).toEqual({ level: "review", reasons: ["no_data"] });
  });
  it("flags missing tax and date information", () => {
    const result = deriveValidity({ total: 100, vat: 10, receipt_date: "" }, null);
    expect(result.level).toBe("unusable");
    expect(result.reasons).toContain("seller_tax_missing");
    expect(result.reasons).toContain("date_missing");
  });
});
