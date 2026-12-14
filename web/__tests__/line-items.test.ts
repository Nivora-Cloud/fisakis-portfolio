import { describe, it, expect } from "vitest";
import { parseLineItems, serializeLineItems, lineItemsTotal, lineItemsBalanced } from "@/lib/line-items";

describe("line items helpers (Faz mac-57 B5)", () => {
  it("parse: tolerates bad/missing JSON and shapes", () => {
    expect(parseLineItems("")).toEqual([]);
    expect(parseLineItems("not json")).toEqual([]);
    expect(parseLineItems("{}")).toEqual([]); // not an array
    expect(parseLineItems(JSON.stringify([{ description: "Su", amount: "12.5", vat_rate: "10" }]))).toEqual([
      { description: "Su", amount: 12.5, vat_rate: 10 },
    ]);
    // amount coerces; missing vat_rate omitted
    expect(parseLineItems(JSON.stringify([{ description: "X", amount: 5 }]))).toEqual([{ description: "X", amount: 5 }]);
  });

  it("serialize round-trips and clamps fields", () => {
    const items = [{ description: "A", amount: 10, vat_rate: 20 }];
    expect(parseLineItems(serializeLineItems(items))).toEqual(items);
  });

  it("lineItemsTotal sums amounts to cents", () => {
    expect(lineItemsTotal([{ description: "a", amount: 10.1 }, { description: "b", amount: 5.05 }])).toBe(15.15);
    expect(lineItemsTotal([])).toBe(0);
  });

  it("lineItemsBalanced: empty → true; within tolerance → true; off → false", () => {
    expect(lineItemsBalanced([], 999)).toBe(true);
    const items = [{ description: "a", amount: 60 }, { description: "b", amount: 40 }]; // sum 100
    expect(lineItemsBalanced(items, 100)).toBe(true);
    expect(lineItemsBalanced(items, 101)).toBe(true); // within %2
    expect(lineItemsBalanced(items, 130)).toBe(false); // off by 30%
  });
});
