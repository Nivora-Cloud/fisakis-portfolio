// FişAkış faz-mac-59 (B4a) — çift-aşamalı onay kararı (SAF, testable).
// policy-eval.ts'in deseni: veri-yokluğu = eski davranış; same-currency; server-side.
//
// İNVARYANT: yalnız EŞİĞİN üstündeki fişler ikinci onay ister. two_step kapalı / eşik 0 /
// farklı para birimi → tek-seviye (bugünkü davranış). Çapraz-kur'da MUHAFAZAKAR: eşik yalnız
// kendi para biriminde uygulanır (yabancı-para fiş yanlışlıkla bloklanmaz).
import type { ApprovalSettings } from "./types";

export function deriveTwoStep(
  receipt: { total: number; currency?: string },
  settings: ApprovalSettings | null | undefined,
): boolean {
  if (!settings || !settings.two_step_enabled) return false;
  if (!(settings.threshold_amount > 0)) return false;
  const cur = (receipt.currency || "TRY").toUpperCase();
  if (cur !== (settings.threshold_currency || "TRY").toUpperCase()) return false; // çapraz-kur → tek-seviye
  return (Number(receipt.total) || 0) > settings.threshold_amount;
}
