// Email API exports
export {
  emailApi,
  default,
  // Email types
  type TEmail,
  type TEmailFolder,
  type TEmailStatus,
  type TEmailPriority,
  type TEmailAttachment,
  type TEmailRecipient,
  type TEmailFilters,
  type TEmailSearchParams,
  // Label types
  type TEmailLabel,
  type TCreateLabelData,
  type TUpdateLabelData,
  // Template types
  type TEmailTemplate,
  type TCreateTemplateData,
  type TUpdateTemplateData,
  // Account types
  type TEmailAccount,
  type TEmailProvider,
  type TEmailAccountStatus,
  type TCreateEmailAccountData,
  type TUpdateEmailAccountData,
  // Response types
  type ApiResponse,
  type PaginatedResponse,
  type TEmailStatsResponse,
  type TConnectionTestResponse,
} from './email-api';
