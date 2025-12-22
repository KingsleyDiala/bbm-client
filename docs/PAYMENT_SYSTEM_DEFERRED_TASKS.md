# Payment System Migration - Deferred Tasks

This document outlines the remaining phases of the Payment System Migration that have been deferred for future implementation. These tasks build upon the completed core migration from legacy `Order`, `Ticket`, `TrainingPayment` models to the unified `CreditTransaction` ledger system.

## Completed Phases (1-3)

### Phase 1: Core Credit Transaction System ✅

- Updated credit-transaction types with all enums and interfaces
- Removed legacy `TTicket`, `TOrder`, `TTrainingPayment` types
- Added `TCreditTransaction`, `TTrainingInvoice`, `TCoupon` types
- Created `creditTransactions` translation namespace (en/de)
- Implemented React Query hooks for credit transactions and coupons

### Phase 2: Booking Eligibility Integration ✅

- Integrated `useCanBook` hook into appointment booking flows
- Added booking restriction warnings to:
  - New entry view (student entries modal)
  - Drive appointment booking
  - Exam booking
  - Theory class view
- Buttons disabled when student cannot book
- API reason displayed in warning banners

### Phase 3: Balance Widget Updates ✅

- Updated balance widget to display booking restriction status
- Shows warning when student has booking restrictions

---

## Deferred Phases

### Phase 4: Invoice Line Items System

**Description:**  
Implement detailed line item tracking for invoices, allowing itemized billing for services, products, and training materials.

**Backend Requirements:**

- `InvoiceLine` model with fields: `id`, `invoice_id`, `description`, `quantity`, `unit_price`, `total`, `product_id?`
- API endpoints:
  - `GET /api/invoices/:id/lines` - Fetch invoice line items
  - `POST /api/invoices/:id/lines` - Add line item
  - `PATCH /api/invoices/:id/lines/:lineId` - Update line item
  - `DELETE /api/invoices/:id/lines/:lineId` - Remove line item

**Frontend Tasks:**

1. Create `TInvoiceLine` type in `credit-transaction-data.ts`
2. Create `useInvoiceLines` React Query hook
3. Build invoice line item table component
4. Build add/edit line item modal
5. Add line items section to invoice detail view
6. Add translations for line item UI

**Estimated Effort:** 3-5 days

---

### Phase 5: Payment Reminder System

**Description:**  
Automated and manual payment reminders for students with outstanding balances or overdue invoices.

**Backend Requirements:**

- `PaymentReminder` model with fields: `id`, `student_id`, `invoice_id?`, `type` (email/sms), `sent_at`, `status`
- `ReminderTemplate` model for customizable reminder messages
- Scheduled job for automated reminders
- API endpoints:
  - `GET /api/students/:id/reminders` - Fetch reminder history
  - `POST /api/students/:id/reminders` - Send manual reminder
  - `GET /api/reminder-templates` - Fetch templates
  - `CRUD /api/reminder-templates/:id` - Manage templates

**Frontend Tasks:**

1. Create reminder types and interfaces
2. Create `usePaymentReminders` React Query hook
3. Build reminder history table component
4. Build send reminder modal
5. Build reminder template management page
6. Add reminder settings to school configuration
7. Add translations for reminder UI

**Estimated Effort:** 5-7 days

---

### Phase 6: Benefactor Configuration System

**Description:**  
Advanced configuration for third-party payers (benefactors) who cover student training costs. Includes coverage rules, payment tracking, and billing management.

**Backend Requirements:**

- Enhanced `Benefactor` model with: `coverage_type`, `coverage_category`, `max_amount`, `billing_cycle`, `contract_start`, `contract_end`
- `BenefactorCoverage` model for per-product/per-category coverage rules
- `BenefactorInvoice` model for billing benefactors
- API endpoints:
  - `GET /api/benefactors/:id/coverage` - Fetch coverage rules
  - `POST /api/benefactors/:id/coverage` - Add coverage rule
  - `PATCH /api/benefactors/:id/coverage/:ruleId` - Update rule
  - `DELETE /api/benefactors/:id/coverage/:ruleId` - Remove rule
  - `GET /api/benefactors/:id/invoices` - Fetch benefactor invoices
  - `POST /api/benefactors/:id/invoices` - Generate benefactor invoice

**Frontend Tasks:**

1. Update benefactor types with coverage configuration
2. Create `useBenefactorCoverage` React Query hook
3. Build coverage rule management UI (table + modal)
4. Build benefactor invoice generation workflow
5. Update student enrollment flow to apply benefactor coverage
6. Add coverage preview to student payment view
7. Add translations for benefactor configuration UI

**Estimated Effort:** 7-10 days

---

## Implementation Notes

### Prioritization

1. **Phase 4 (Line Items)** - Medium priority, enhances invoice detail
2. **Phase 5 (Reminders)** - High priority for revenue collection
3. **Phase 6 (Benefactor Config)** - High priority for B2B business model

### Dependencies

- All phases depend on the completed core credit transaction system
- Phase 5 may require email/SMS service integration
- Phase 6 may require contract management integration

### Testing Requirements

- Unit tests for all new React Query hooks
- Integration tests for API endpoints
- E2E tests for critical workflows (reminder sending, benefactor billing)

### Migration Considerations

- Existing benefactor relationships need migration scripts
- Historical data may need backfilling for new models

---

## Related Files

### Core Implementation Files

- `/src/data/api/helper/fahrschule/credit-transaction-data.ts` - Types and API helpers
- `/src/hooks/api/use-credit-transactions.ts` - React Query hooks
- `/src/hooks/api/use-coupons.ts` - Coupon hooks
- `/src/locales/en/creditTransactions.json` - English translations
- `/src/locales/de/creditTransactions.json` - German translations

### Updated Components

- `/src/app/(dashboard)/fs-manager/fahrschueler/details/widgets/balance/balance.tsx`
- `/src/app/(dashboard)/fs-manager/fahrschueler/details/new-entry/view.tsx`
- `/src/app/(dashboard)/fs-manager/fahrschueler/new-entries/drive/index.tsx`
- `/src/app/(dashboard)/fs-manager/fahrschueler/new-entries/exams/index.tsx`
- `/src/app/(dashboard)/fs-manager/fahrschueler/new-entries/theory-class/index.tsx`

---

_Last Updated: December 2024_
_Author: GitHub Copilot_
