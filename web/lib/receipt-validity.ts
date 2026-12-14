// FişAkış faz-mac-35 — fiş "gider yazılabilirlik" (geçerlilik) motoru.
//
// SAF fonksiyon: bir fişin alanları + firmanın vergi kimliği + "şimdi"yi alır,
// {usable | review | unusable} + sebep(ler) döndürür. Türetilir (DB'de cache YOK)
// → firma VKN'sini sonradan girince geçerlilik otomatik düzelir (bayat veri yok).
//
// KRİTİK: bu YALNIZCA bir ÖNERİDİR. Hiçbir akış buna bakıp otomatik ret/silme YAPMAZ;
// insan onayı son karardır. unusable kümesi DAR tutulur (yanlış-negatif = para kaybı).
import { isVknOrTckn, normalizeTaxId } from "./normalize-vkn";
import { INVOICE_LIMIT_TRY, STANDARD_VAT_RATES } from "./constants";

export const VALIDITY_LEVELS = ["usable", "review", "unusable"] as const;
export type ValidityLevel = (typeof VALIDITY_LEVELS)[number];

// Belge tipleri (AI çıkarımı + admin/edit seçimi).
export const DOCUMENT_TYPES = [
  "efatura",
  "earsiv",
  "kagit_fatura",
  "psf", // perakende satış fişi
  "okc_fis", // yazarkasa/ÖKC fişi
  "esmm", // serbest meslek makbuzu
  "gider_pusulasi",
  "diger",
] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

// Fiş niteliğindeki belgeler (fatura değil) — fatura sınırı + KDV indirimi kısıtı uygulanır.
const FISH_TYPES = new Set(["psf", "okc_fis"]);
const CONFIDENCE_MIN = 0.7;

export interface ValidityInput {
  total: number;
  vat: number;
  vat_base?: number;
  vat_rate?: number;
  receipt_date: string;
  seller_tax_id?: string;
  buyer_tax_id?: string;
  document_type?: string;
  document_no?: string;
  confidence?: number;
}

export interface ValidityResult {
  level: ValidityLevel;
  reasons: string[];
}

function rank(l: ValidityLevel): number {
  return l === "unusable" ? 2 : l === "review" ? 1 : 0;
}

/**
 * Derive the deductibility validity of a receipt. `company` provides the firm's
 * own tax number for buyer-match checks (null → that check is skipped).
 */
export function deriveValidity(
  r: ValidityInput,
  company: { tax_number?: string } | null,
  opts: { invoiceLimit?: number } = {},
): ValidityResult {
  const invoiceLimit = opts.invoiceLimit ?? INVOICE_LIMIT_TRY;
  const reasons: string[] = [];
  let level: ValidityLevel = "usable";
  const worsen = (l: ValidityLevel) => {
    if (rank(l) > rank(level)) level = l;
  };

  const total = Number(r.total) || 0;
  const vat = Number(r.vat) || 0;
  const isFish = !!r.document_type && FISH_TYPES.has(r.document_type);

  // Henüz hiçbir veri çıkarılmamış (taze/okunamayan) fiş → otomatik "unusable" DEĞİL,
  // sadece "review" (insan baksın). unusable yalnız gerçek başarısızlıklara saklanır.
  const hasData = total > 0 || !!r.seller_tax_id || !!r.document_no;
  if (!hasData) return { level: "review", reasons: ["no_data"] };

  // ── HARD FAIL → unusable ──
  if (total <= 0) {
    reasons.push("total_missing");
    worsen("unusable");
  }
  if (!r.receipt_date) {
    reasons.push("date_missing");
    worsen("unusable");
  }
  if (!r.seller_tax_id) {
    reasons.push("seller_tax_missing");
    worsen("unusable");
  } else if (!isVknOrTckn(r.seller_tax_id)) {
    reasons.push("seller_tax_invalid");
    worsen("unusable");
  }
  if (isFish && total > invoiceLimit) {
    reasons.push("over_invoice_limit");
    worsen("unusable");
  }
  if (typeof r.vat_base === "number" && r.vat_base > 0) {
    const tol = Math.max(0.05, total * 0.005); // kuruş yuvarlaması toleransı
    if (Math.abs(r.vat_base + vat - total) > tol) {
      reasons.push("amount_mismatch");
      worsen("unusable");
    }
  }

  // ── SOFT FAIL → review (insan onayına zorla, asla ret) ──
  if (
    company?.tax_number &&
    r.buyer_tax_id &&
    normalizeTaxId(r.buyer_tax_id) !== normalizeTaxId(company.tax_number)
  ) {
    reasons.push("buyer_mismatch");
    worsen("review");
  }
  if (typeof r.confidence === "number" && r.confidence > 0 && r.confidence < CONFIDENCE_MIN) {
    reasons.push("low_confidence");
    worsen("review");
  }
  if (r.vat_rate && !(STANDARD_VAT_RATES as readonly number[]).includes(r.vat_rate)) {
    reasons.push("vat_rate_nonstandard");
    worsen("review");
  }
  if (isFish && vat > 0) {
    // Fişte KDV indirimi kural olarak sınırlı → insan teyidi.
    reasons.push("psf_vat_limited");
    worsen("review");
  }

  if (reasons.length === 0) reasons.push("ok");
  return { level, reasons };
}
