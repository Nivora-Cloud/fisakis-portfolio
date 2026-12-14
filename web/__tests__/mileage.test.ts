import { describe, it, expect } from "vitest";
import { parseMileageText, mileageLabel } from "@/lib/mileage";

describe("parseMileageText (Faz mac-58 B6)", () => {
  it("parses 'from → to N km' variants", () => {
    expect(parseMileageText("Ankara → Polatlı 65 km")).toEqual({ from: "Ankara", to: "Polatlı", km: 65 });
    expect(parseMileageText("Ankara - Polatlı 65km")).toEqual({ from: "Ankara", to: "Polatlı", km: 65 });
    expect(parseMileageText("Ankara to Polatli 12.5 km")).toEqual({ from: "Ankara", to: "Polatli", km: 12.5 });
    expect(parseMileageText("65 km Ankara -> Polatlı")).toEqual({ from: "Ankara", to: "Polatlı", km: 65 });
  });

  it("handles Turkish decimal comma", () => {
    expect(parseMileageText("Şube → Depo 3,5 km")?.km).toBe(3.5);
  });

  it("single location (no separator) → to only", () => {
    expect(parseMileageText("Saha ziyareti 40 km")).toEqual({ from: "", to: "Saha ziyareti", km: 40 });
  });

  it("not a mileage message → null", () => {
    expect(parseMileageText("")).toBeNull();
    expect(parseMileageText("merhaba")).toBeNull();
    expect(parseMileageText("fiş gönderiyorum")).toBeNull();
    expect(parseMileageText("0 km")).toBeNull(); // sıfır mesafe geçersiz
  });

  it("mileageLabel formats route", () => {
    expect(mileageLabel({ from: "A", to: "B" })).toBe("A → B");
    expect(mileageLabel({ to: "B" })).toBe("B");
    expect(mileageLabel({})).toBe("—");
  });
});
