import { describe, it, expect } from "vitest";
import { pickCategory, CATEGORIES } from "@/lib/category-suggest";

describe("pickCategory (Faz mac-54 B2)", () => {
  it("priority: rule > learned > ai", () => {
    expect(pickCategory({ rule: "Kira", learned: "Yemek", ai: "Ulaşım" })).toBe("Kira");
    expect(pickCategory({ learned: "Yemek", ai: "Ulaşım" })).toBe("Yemek");
    expect(pickCategory({ ai: "Ulaşım" })).toBe("Ulaşım");
    expect(pickCategory({})).toBe("");
  });

  it("ignores whitespace-only candidates", () => {
    expect(pickCategory({ rule: "   ", learned: "Yemek" })).toBe("Yemek");
    expect(pickCategory({ rule: "", ai: "  Akaryakıt " })).toBe("Akaryakıt");
  });

  it("CATEGORIES is a non-empty suggestion list", () => {
    expect(CATEGORIES.length).toBeGreaterThan(0);
    expect(CATEGORIES).toContain("Akaryakıt");
  });
});
