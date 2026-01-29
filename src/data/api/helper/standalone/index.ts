// Standalone Invoice System - API Data Helpers

// Export common types first
export * from './common';

// Export from each module, but ApiResponse is already exported from common
// Note: Each module defines its own ApiResponse which would cause conflicts
// So we use selective exports

// Invoice data
export {
  StandaloneInvoiceStatus,
  StandaloneInvoiceType,
  STANDALONE_INVOICE_STATUS_COLORS,
  STANDALONE_INVOICE_STATUS_DISPLAY,
  isInvoiceVoided,
  getInvoiceStatusDisplay,
  standaloneInvoiceApiHelper,
} from './invoice-data';
export type {
  StandaloneLineItem,
  StandaloneInvoice,
  StandaloneInvoiceWithItems,
  StandaloneInvoiceWithRelations,
  CreateStandaloneInvoiceRequest,
  UpdateStandaloneInvoiceRequest,
  VoidInvoiceRequest,
  CreateCreditNoteRequest,
  RecordPaymentRequest,
  GetInvoiceResponse,
  ListInvoicesResponse,
  CreateInvoiceResponse,
  UpdateInvoiceResponse,
  FinalizeInvoiceResponse,
  VoidInvoiceResponse,
  CreateCreditNoteResponse,
  RecordPaymentResponse,
  PaymentLinkResult,
  CreatePaymentLinkResponse,
  AddLineItemRequest,
  UpdateLineItemRequest,
  LineItemResponse,
  InvoiceStatusDisplay,
} from './invoice-data';

// Customer data
export { CustomerType, customerApiHelper } from './customer-data';
export type {
  Customer,
  CustomerWithStats,
  CreateCustomerRequest,
  UpdateCustomerRequest,
  ImportFromStudentRequest,
  ImportFromBenefactorRequest,
  GetCustomerResponse,
  ListCustomersResponse,
  CreateCustomerResponse,
  UpdateCustomerResponse,
  ImportCustomerResponse,
} from './customer-data';

// Product data
export {
  ProductType,
  formatPrice,
  formatTaxRate,
  productApiHelper,
} from './product-data';
export type {
  Product,
  ProductCategory,
  ProductWithStats,
  CreateProductRequest,
  UpdateProductRequest,
  CreateCategoryRequest,
  UpdateCategoryRequest,
  GetProductResponse,
  ListProductsResponse,
  CreateProductResponse,
  UpdateProductResponse,
  GetCategoryResponse,
  ListCategoriesResponse,
  CreateCategoryResponse,
  UpdateCategoryResponse,
} from './product-data';

// Recurring data - TEMPORARILY DISABLED
// NOTE: Recurring invoices feature temporarily disabled - will be re-enabled later
// export {
//   RecurrenceFrequency,
//   RecurringScheduleStatus,
//   getFrequencyLabel,
//   getStatusLabel,
//   STATUS_COLORS,
//   recurringApiHelper,
// } from './recurring-data';
// export type {
//   RecurringScheduleItem,
//   RecurringSchedule,
//   RecurringScheduleWithRelations,
//   CreateRecurringScheduleRequest,
//   UpdateRecurringScheduleRequest,
//   ListRecurringSchedulesResponse,
//   GenerateInvoiceResponse,
// } from './recurring-data';

// Branding data
export {
  DEFAULT_BRANDING,
  PAYPAL_MODE_OPTIONS,
  brandingApiHelper,
} from './branding-data';
export type {
  BusinessBranding,
  PaymentSettings,
  UpdateBrandingRequest,
  UpdatePaymentSettingsRequest,
  GetBrandingResponse,
  UpdateBrandingResponse,
  GetPaymentSettingsResponse,
  UpdatePaymentSettingsResponse,
} from './branding-data';

// Business data
export { businessApiHelper } from './business-data';
export type {
  Business,
  InvoiceDefaultsData,
  UpdateBusinessRequest,
  GetBusinessResponse,
  UpdateBusinessResponse,
} from './business-data';

// Sender Preset data
export { senderPresetApiHelper } from './sender-preset-data';
export type {
  SenderPreset,
  SenderOption,
  CreateSenderPresetRequest,
  UpdateSenderPresetRequest,
  GetSenderPresetResponse,
  ListSenderPresetsResponse,
  ListSenderOptionsResponse,
  CreateSenderPresetResponse,
  UpdateSenderPresetResponse,
} from './sender-preset-data';

// Bank Account Preset data
export { bankAccountPresetApiHelper } from './bank-account-preset-data';
export type {
  BankAccountPreset,
  BankAccountOption,
  CreateBankAccountPresetRequest,
  UpdateBankAccountPresetRequest,
  GetBankAccountPresetResponse,
  ListBankAccountPresetsResponse,
  ListBankAccountOptionsResponse,
  CreateBankAccountPresetResponse,
  UpdateBankAccountPresetResponse,
} from './bank-account-preset-data';
