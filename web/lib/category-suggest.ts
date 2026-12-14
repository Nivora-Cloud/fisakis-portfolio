// FişAkış faz-mac-54 (B2) — gider kategori önerisi (SAF, testable).
//
// Kategori SERBEST METİN olarak saklanır (mevcut veriyle uyum + insan override); aşağıdaki
// liste yalnız editör/kural formunda bir <datalist> ÖNERİSİDİR (zorlama değil). Öneri önceliği
// Dext sırasını izler: (1) tedarikçi kuralı → (2) öğrenilen (geçmiş onaylı fişler) → (3) AI.
// Hiçbiri yoksa boş → insan elle girer/onaylar (oto-final YOK).

/** Editör/kural formunda <datalist> ile gösterilen yaygın TR gider kategorileri. */
export const CATEGORIES = [
  "Yemek",
  "Akaryakıt",
  "Konaklama",
  "Ulaşım",
  "Kırtasiye & Ofis",
  "İletişim",
  "Kira",
  "Temsil & Ağırlama",
  "Bakım & Onarım",
  "Sigorta",
  "Eğitim",
  "Diğer",
] as const;

/** Önceliğe göre ilk dolu kategoriyi seç: kural > öğrenilen > AI. */
export function pickCategory(c: { rule?: string; learned?: string; ai?: string }): string {
  return (c.rule || "").trim() || (c.learned || "").trim() || (c.ai || "").trim() || "";
}
