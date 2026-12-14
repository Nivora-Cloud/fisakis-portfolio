// FişAkış faz-mac-57 (B5) — satır-kalem yardımcıları (SAF, testable).
// Kalemler fişe JSON olarak gömülür (bağımsız sorgulanmaz). AI çıkarır, insan görür;
// checksum (kalem toplamı ≈ fiş toplamı) bir KALİTE sinyalidir — asla oto-ret/değişiklik.
import type { ReceiptLineItem } from "./types";

const MAX_ITEMS = 50;

/** DB'deki JSON string'ini güvenli parse et (bozuk/eksik veriye dayanıklı). */
export function parseLineItems(json: string | null | undefined): ReceiptLineItem[] {
  if (!json) return [];
  try {
    const arr = JSON.parse(json);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((x) => x && typeof x === "object")
      .slice(0, MAX_ITEMS)
      .map((x: any) => {
        const item: ReceiptLineItem = {
          description: String(x.description ?? "").slice(0, 300),
          amount: Number(x.amount) || 0,
        };
        if (x.vat_rate != null && x.vat_rate !== "") item.vat_rate = Number(x.vat_rate) || 0;
        return item;
      });
  } catch {
    return [];
  }
}

/** Kalemleri kanonik JSON'a çevir (depolama). */
export function serializeLineItems(items: ReceiptLineItem[] | undefined | null): string {
  return JSON.stringify(
    (items || []).slice(0, MAX_ITEMS).map((i) => {
      const o: ReceiptLineItem = { description: String(i.description || "").slice(0, 300), amount: Number(i.amount) || 0 };
      if (i.vat_rate != null) o.vat_rate = Number(i.vat_rate) || 0;
      return o;
    }),
  );
}

/** Kalem tutarları toplamı (kuruşa yuvarlı). */
export function lineItemsTotal(items: ReceiptLineItem[]): number {
  return Math.round((items || []).reduce((s, i) => s + (Number(i.amount) || 0), 0) * 100) / 100;
}

/** Kalem toplamı fiş toplamına yakın mı? 0 kalem → kontrol yok (true). Tolerans: %2 veya 1 kuruş. */
export function lineItemsBalanced(items: ReceiptLineItem[], total: number, tol = 0.02): boolean {
  if (!items || items.length === 0) return true;
  const sum = lineItemsTotal(items);
  const t = Number(total) || 0;
  if (t === 0) return sum === 0;
  return Math.abs(sum - t) <= Math.max(0.01, t * tol);
}
