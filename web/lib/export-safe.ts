// FişAkış faz-mac-08 — spreadsheet formula-injection guard (CSV + XLSX).
//
// A cell whose text starts with = + - @ (or a control char) is interpreted as a
// LIVE FORMULA by Excel/LibreOffice. Receipt fields (vendor/category) come from
// AI extraction or a field employee, then a company admin opens the export — a
// classic stored-then-rendered injection (=HYPERLINK/=WEBSERVICE exfil, spoofing).
// Prefix a single quote so the value renders as literal text, preserving content.
export function safeCell(v: unknown): string {
  const s = v == null ? "" : String(v);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}
