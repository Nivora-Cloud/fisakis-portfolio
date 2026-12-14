// FişAkış faz-mac-58 (B6) — km/yol mesajı ayrıştırma (SAF, deterministik, testable).
//
// Saha çalışanı WhatsApp'tan metin atar (ör. "Ankara → Polatlı 65 km"). AI GEREKMEZ
// (keyless-safe): yapılandırılmış-yeterli bir regex. Eşleşmezse null → mesaj yok sayılır.
// TR'de km gider matrahı sınırlı → bu bir TAKİP'tir; tutarı insan onayda girer (oto-final yok).

export interface MileageParse {
  from: string;
  to: string;
  km: number;
}

const KM_RE = /(\d+(?:[.,]\d+)?)\s*km\b/i;
const ROUTE_SEP = /\s*(?:→|->|—|–|-|>|\bto\b)\s*/i;

/** "Ankara → Polatlı 65 km" / "65 km Ankara - Polatlı" → {from,to,km} | null. */
export function parseMileageText(text: string | null | undefined): MileageParse | null {
  const raw = (text || "").trim();
  if (!raw) return null;
  const kmMatch = raw.match(KM_RE);
  if (!kmMatch) return null; // km yoksa bu bir yol mesajı değil
  const km = parseFloat(kmMatch[1].replace(",", "."));
  if (!Number.isFinite(km) || km <= 0) return null;

  // km ifadesini metinden çıkar → kalan kısım rota (from/to).
  const routePart = raw.replace(kmMatch[0], " ").replace(/\s+/g, " ").trim();
  let from = "";
  let to = "";
  if (routePart) {
    const parts = routePart.split(ROUTE_SEP).map((s) => s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      from = parts[0].slice(0, 120);
      to = parts.slice(1).join(" ").slice(0, 120);
    } else {
      // ayraç yoksa: tek konum bilgisi → 'to' olarak al
      to = parts[0].slice(0, 120);
    }
  }
  return { from, to, km };
}

/** Liste/başlık için okunabilir rota etiketi. */
export function mileageLabel(p: { from?: string; to?: string }): string {
  const from = (p.from || "").trim();
  const to = (p.to || "").trim();
  if (from && to) return `${from} → ${to}`;
  return to || from || "—";
}
