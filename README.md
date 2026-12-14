# FişAkış — Expense Management Engineering Samples

FişAkış is a multi-tenant expense management application designed to turn receipt photos submitted via WhatsApp into structured records for finance teams.

This public portfolio contains selected original TypeScript business-rule modules and their tests. It is not the full SaaS application: WhatsApp and AI service integrations, database, authentication, payment flows, customer/demo records and operational infrastructure are intentionally excluded.

## Business problem

Field employees submit expenses with minimal friction. Finance teams need reliable structured data, human approval, traceable decisions and safe spreadsheet exports.

## Engineering samples

| Module | Responsibility |
| --- | --- |
| `approval-eval.ts` | Currency-aware approval threshold decisions |
| `policy-eval.ts` | Advisory expense-policy evaluation without mutating receipts |
| `receipt-validity.ts` | Receipt consistency and document-review signals |
| `line-items.ts` | Robust line-item parsing and reconciliation |
| `mileage.ts` | Deterministic parsing of distance and route text |
| `category-suggest.ts` | Prioritized category selection |
| `normalize-vkn.ts` | Tax-number format and checksum checks |
| `export-safe.ts` | Spreadsheet formula-injection mitigation |
| `types.ts` | Shared domain contracts |

## Run the tests

Use Node.js 22 or newer.

```sh
cd web
npm install
npm run typecheck
npm test
```

The public sample has no runtime dependencies, requires no database and uses no API credentials. The selected original unit tests use synthetic inputs. Additional tests exercise export handling and receipt review behavior.

## System context

The private application includes WhatsApp ingestion, AI-assisted extraction, tenant-scoped persistence, approval and reporting components. Its preparation revision passed a production build and 252 unit tests. Those results describe the private revision, not the smaller public sample. See this repository's Actions for independent sample verification.

## Limitations

Validation and policy outputs are advisory, not automatic approvals or legal/accounting determinations. Tax thresholds and business rules in the samples reflect the source revision and are not maintained regulatory guidance. The full commercial implementation, deployment configuration, source history and customer material remain private.

Source is available for portfolio review; no open-source license is granted. Developed by [Mahir Serdar](https://github.com/mahir-serdar) · [Nivora Cloud](https://github.com/Nivora-Cloud).
