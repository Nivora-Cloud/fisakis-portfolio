// FişAkış web — shared TypeScript contract.
//
// The domain is company-scoped: a COMPANY (firma) is the SaaS tenant; field
// EMPLOYEES are recognised only by phone (no login); RECEIPTS arrive over
// WhatsApp, are extracted by AI Vision, and require human approval.

/** The authenticated user as exposed to the browser (never includes password). */
export interface SessionUser {
  id: string;
  username: string;
  display_name: string;
  role: string;
  /** The tenant (firma) this session belongs to — its company id. */
  company_id: string;
  is_owner?: boolean;
  /** Faz mac-65: platform admin (FişAkış team) — manages company tenants. */
  platform_admin?: boolean;
  /** Faz mac-69: the founder (first platform admin) — undemotable/unsuspendable. */
  is_founder?: boolean;
}

/** A company (firma) account. */
export interface CompanyAccount {
  id: string;
  username: string;
  display_name: string;
}

// ── FişAkış domain (faz-mac-05): companies / employees / receipts ────────────

export type CompanyStatus = "active" | "suspended" | "pending" | "approved";

/** A SaaS tenant (firma). */
export interface Company {
  id: string;
  name: string;              // display name
  email: string;
  status: string;            // CompanyStatus
  locale: string;            // "tr" | "en"
  whatsapp_phone_id: string; // WA number mapped to this tenant ("" = global)
  plan_key: string;          // from the company subscription (may be "")
  created_at: string;
  // Faz mac-35: firma vergi kimliği (gider geçerliliği + e-Fatura için).
  tax_number?: string;       // VKN/TCKN
  tax_office?: string;       // vergi dairesi
  legal_name?: string;       // ticari ünvan
  address?: string;
  city?: string;
}

/** A field employee, recognised only by phone number (no web login). */
export interface Employee {
  id: string;
  company_id: string;
  full_name: string;
  phone: string;             // E.164 normalised
  active: boolean;
  created_at: string;
}

export type ReceiptStatus = "pending" | "approved" | "rejected";

/** A receipt sent over WhatsApp, extracted by AI, approved by the company. */
export interface Receipt {
  id: string;
  company_id: string;
  employee_id: string;
  image_path: string;
  wa_message_id: string;     // WhatsApp message id (idempotency)
  status: ReceiptStatus;
  ai_raw: string;            // raw AI Vision output as JSON (audit trail)
  receipt_date: string;      // YYYY-MM-DD (editable)
  vendor: string;
  total: number;
  vat: number;
  currency: string;          // "TRY" | "EUR" | "USD"
  category: string;
  confidence: number;        // 0..1 AI confidence
  created_at: string;
  approved_at: string;
  approved_by: string;
  // Faz mac-35: TR muhasebe yasal alanları (AI çıkarır + insan düzeltir; geçerlilik türetilir).
  seller_tax_id: string;     // satıcı VKN/TCKN
  seller_title: string;      // satıcı ünvanı
  buyer_tax_id: string;      // belgedeki alıcı VKN (firma VKN'siyle eşleşmeli)
  document_no: string;       // belge/fatura no
  document_type: string;     // efatura|earsiv|kagit_fatura|psf|okc_fis|esmm|gider_pusulasi|diger
  vat_rate: number;          // KDV oranı (%1/10/20)
  vat_base: number;          // KDV matrahı (KDV hariç)
  payment_method: string;    // nakit|kart|havale
  vehicle_plate: string;     // akaryakıt fişinde araç plakası
  // Faz mac-54 (B2): muhasebe GL hesap kodu (öneri/tedarikçi kuralı; export'a taşınır).
  gl_code: string;
  // Faz mac-56 (B8): geri-ödeme durum takibi ('' = ödenmedi; ISO tarih = ödendi).
  reimbursed_at: string;
  reimbursed_by: string;
  // Faz mac-57 (B5): AI-çıkarımlı satır kalemleri (salt-okunur gösterim + checksum).
  line_items: ReceiptLineItem[];
  // Faz mac-58 (B6/B10): yakalama zenginleştirme.
  kind: string;          // 'receipt' (varsayılan) | 'mileage' (km/yol)
  trip_from: string;     // mileage başlangıç
  trip_to: string;       // mileage varış
  distance_km: number;   // mileage mesafe
  note: string;          // WhatsApp görsel açıklaması / saha notu (B10)
  // Faz mac-59 (B4a): çift-aşamalı onay. status enum DEĞİŞMEZ; ara ilerleme burada izlenir.
  approval_stage: number;     // 0 = zincir dışı/bitti, 1 = mali inceleme yapıldı, final bekliyor
  approval_flow_id: string;   // '' = tek-seviye (ileriye-uyum kancası)
  finance_reviewed_at: string;
  finance_reviewed_by: string;
  rejected_at: string;
  rejected_by: string;
  // Faz mac-62 (B11): muhasebeye (Paraşüt) aktarım takibi ('' = aktarılmadı).
  accounting_ref: string;
  accounting_pushed_at: string;
}

// Faz mac-63 (B4c): firma alt-kullanıcı rolleri (owner DIŞI; owner companies satırıdır).
export const COMPANY_USER_ROLES = ["approver", "finance", "viewer"] as const;
export type CompanyUserRole = (typeof COMPANY_USER_ROLES)[number];

/** Faz mac-63 (B4c): a company's sub-user (own login + role). Owner kalır companies'te. */
export interface CompanyUser {
  id: string;
  company_id: string;
  username: string;
  display_name: string;
  email: string;
  role: string;        // approver | finance | viewer
  active: boolean;
  created_at: string;
  updated_at: string;
}

/** Faz mac-59 (B4a): firma çift-aşamalı onay ayarı (opt-in; tek satır/firma). */
export interface ApprovalSettings {
  company_id: string;
  two_step_enabled: boolean;
  threshold_amount: number;     // bu tutar ÜSTÜ fiş ikinci onay ister
  threshold_currency: string;   // eşik yalnız bu para biriminde uygulanır
  updated_at: string;
}

/** Faz mac-59 (B4a): bir fişte gerçekleşen tek onay adımı (audit trail). */
export interface ReceiptApproval {
  id: string;
  company_id: string;
  receipt_id: string;
  stage: number;
  stage_label: string;          // 'finance_review' | 'final_approve' | 'reject'
  decided_by: string;
  decided_by_name: string;
  decision: string;             // 'advanced' | 'approved' | 'rejected'
  decided_at: string;
  note: string;
}

/** Faz mac-57 (B5): a single line on a receipt (Dext's 3-field shape). */
export interface ReceiptLineItem {
  description: string;
  amount: number;       // satır toplamı (KDV dahil)
  vat_rate?: number;    // satır KDV oranı (%), varsa
}

/** Faz mac-54 (B2): a company's mapping of a supplier VKN → category + GL account.
 *  Dext's supplier-rule, TR-keyed. Suggestion only — never auto-applies to a receipt. */
export interface SupplierRule {
  id: string;
  company_id: string;
  seller_tax_id: string;     // VKN/TCKN (normalised digits), unique per company
  category: string;
  gl_code: string;           // muhasebe hesap kodu
  created_at: string;
  updated_at: string;
}

// Faz mac-55 (B3): firma-tanımlı harcama politikası. Severity yalnız UYARI tonu —
// "block" dahi fişi reddetmez/silmez; en görünür rozettir (insan onayı son karar).
export const POLICY_SEVERITIES = ["warn", "block"] as const;
export type PolicySeverity = (typeof POLICY_SEVERITIES)[number];

/** A company-defined spending policy (per category or global). Advisory only. */
export interface CompanyPolicy {
  id: string;
  company_id: string;
  category: string;              // "" = tüm kategoriler (global)
  max_total: number;             // 0 = sınırsız; aynı para biriminde total > max_total → ihlal
  currency: string;              // TRY|USD|EUR — max_total yalnız bu birimde uygulanır
  receipt_required_above: number; // 0 = kapalı; total > eşik && belge_no boş → "belge eksik" (daima warn)
  severity: PolicySeverity;
  created_at: string;
  updated_at: string;
}
