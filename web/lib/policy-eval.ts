// FişAkış faz-mac-55 (B3) — firma harcama politikası değerlendirmesi (SAF, testable).
// receipt-validity.ts'in mimari ikizi: senkron + DB cache YOK → türetilir, politika
// sonradan değişince geçmiş fişlerin rozeti otomatik güncellenir (bayat veri yok).
//
// KRİTİK İNVARYANT: Bu YALNIZCA bir ÖNERİDİR. Hiçbir akış (approveReceipt / receipt.status /
// silme) buna BAKMAZ. "block" seviyesi dahi oto-ret/sil DEĞİL — yalnız en görünür uyarı
// rozeti; insan onayı son karardır. validity'den BAĞIMSIZ eksen: status'a dokunmaz.
import type { CompanyPolicy } from "./types";

export const POLICY_LEVELS = ["ok", "warn", "block"] as const;
export type PolicyLevel = (typeof POLICY_LEVELS)[number];
export interface PolicyEvalResult {
  level: PolicyLevel;
  reasons: string[];
}

function rank(l: PolicyLevel): number {
  return l === "block" ? 2 : l === "warn" ? 1 : 0;
}

/** Türet: bir fişin firma politikalarına göre uyum seviyesi + sebepleri (öneri). */
export function derivePolicyEval(
  r: { total: number; currency?: string; category?: string; document_no?: string },
  policies: CompanyPolicy[],
): PolicyEvalResult {
  const reasons: string[] = [];
  let level: PolicyLevel = "ok";
  const worsen = (l: PolicyLevel) => {
    if (rank(l) > rank(level)) level = l;
  };

  const total = Number(r.total) || 0;
  const cur = (r.currency || "TRY").toUpperCase();
  const cat = (r.category || "").trim().toLowerCase(); // case/whitespace-insensitive

  for (const p of policies) {
    const pcat = (p.category || "").trim().toLowerCase();
    if (pcat !== "" && pcat !== cat) continue; // "" = global; aksi halde kategori eşleşmeli

    // max_total: yalnız aynı para biriminde uygulanır → çapraz-kur yanlış-pozitifi yok.
    if (p.max_total > 0 && (p.currency || "TRY").toUpperCase() === cur && total > p.max_total) {
      reasons.push("over_max");
      worsen(p.severity === "block" ? "block" : "warn");
    }
    // Belge eksikliği DAİMA warn (block severity'li politikada bile); para biriminden bağımsız.
    if (p.receipt_required_above > 0 && total > p.receipt_required_above && !(r.document_no || "").trim()) {
      reasons.push("receipt_required");
      worsen("warn");
    }
  }

  if (reasons.length === 0) reasons.push("ok");
  return { level, reasons }; // birden çok eşleşen politika → en kötü seviye kazanır
}
