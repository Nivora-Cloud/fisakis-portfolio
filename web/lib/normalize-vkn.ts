// FişAkış faz-mac-35 — Türk vergi kimlik no doğrulama (VKN 10 hane, TCKN 11 hane).
//
// Her ikisinin de RESMİ checksum algoritması var; salt uzunluk kontrolü yetersizdir
// (uydurma numaraları geçirir → yanlış-pozitif fiş geçerliliği). Saf fonksiyonlar.

/** Sadece rakamları al (boşluk/tire vb. temizle). */
export function normalizeTaxId(v: string | null | undefined): string {
  return (v || "").replace(/\D/g, "");
}

/** TCKN: 11 hane; ilk 9 hane + iki kontrol hanesi (10. ve 11.). */
export function isTckn(value: string | null | undefined): boolean {
  const s = normalizeTaxId(value);
  if (!/^[1-9][0-9]{10}$/.test(s)) return false;
  const d = s.split("").map(Number);
  const oddSum = d[0] + d[2] + d[4] + d[6] + d[8]; // 1,3,5,7,9. haneler
  const evenSum = d[1] + d[3] + d[5] + d[7]; // 2,4,6,8. haneler
  const d10 = ((oddSum * 7 - evenSum) % 10 + 10) % 10;
  if (d10 !== d[9]) return false;
  const sumFirst10 = d.slice(0, 10).reduce((a, b) => a + b, 0);
  return sumFirst10 % 10 === d[10];
}

/** VKN: 10 hane; GİB kontrol hanesi algoritması. */
export function isVkn(value: string | null | undefined): boolean {
  const s = normalizeTaxId(value);
  if (!/^[0-9]{10}$/.test(s)) return false;
  const d = s.split("").map(Number);
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    const tmp = (d[i] + (9 - i)) % 10;
    if (tmp === 0) continue;
    const p = (tmp * 2 ** (9 - i)) % 9;
    sum += p === 0 ? 9 : p;
  }
  const check = sum % 10 === 0 ? 0 : 10 - (sum % 10);
  return check === d[9];
}

/** 10 hane → VKN, 11 hane → TCKN; aksi halde geçersiz. */
export function isVknOrTckn(value: string | null | undefined): boolean {
  const s = normalizeTaxId(value);
  if (s.length === 10) return isVkn(s);
  if (s.length === 11) return isTckn(s);
  return false;
}
