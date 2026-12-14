// FişAkış faz-mac-35 — domain constants (TR vergi/fatura eşikleri).
//
// Fatura düzenleme sınırı (KDV dahil): bu tutarın ÜSTÜNDEKİ harcamalar için FATURA
// zorunludur; altında perakende/ÖKC fişi gider belgesi olabilir. Yıl bazlı değişir
// → koda gömmek yerine burada tek noktada. Güncel: 2026 = 12.000 TL.
export const INVOICE_LIMIT_TRY = 12_000;

// 10 Temmuz 2023 sonrası geçerli KDV oranları.
export const STANDARD_VAT_RATES = [1, 10, 20] as const;
// Temmuz 2023 öncesi belgelerde görülebilen eski oranlar (geçerli ama "güncel değil").
export const LEGACY_VAT_RATES = [8, 18] as const;
