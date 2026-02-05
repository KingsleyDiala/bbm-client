/**
 * Shared Email Types
 *
 * This file re-exports types from the email API and provides additional
 * UI-specific types for the email module.
 */

// Re-export all types from the email API
export type {
  // Core email types
  TEmail,
  TEmailFolder,
  TEmailStatus,
  TEmailPriority,
  TEmailAttachment,
  TEmailRecipient,
  TEmailFilters,
  TEmailSearchParams,
  // Label types
  TEmailLabel,
  TCreateLabelData,
  TUpdateLabelData,
  // Template types
  TEmailTemplate,
  TCreateTemplateData,
  TUpdateTemplateData,
  // Account types
  TEmailAccount,
  TEmailProvider,
  TEmailAccountStatus,
  TCreateEmailAccountData,
  TUpdateEmailAccountData,
  // Scheduled email types
  TScheduledEmail,
  TScheduledEmailStatus,
  TScheduleEmailData,
  TUpdateScheduledEmailData,
  // Response types
  ApiResponse,
  PaginatedResponse,
  TEmailStatsResponse,
  TConnectionTestResponse,
} from '@/data/api/email/email-api';

// =============================================================================
// UI-SPECIFIC TYPES
// =============================================================================

/**
 * Email folder enum for type-safe folder operations
 */
export const EmailFolder = {
  INBOX: 'INBOX',
  SENT: 'SENT',
  DRAFTS: 'DRAFTS',
  TRASH: 'TRASH',
  SPAM: 'SPAM',
  ARCHIVE: 'ARCHIVE',
} as const;

/**
 * Email status enum
 */
export const EmailStatus = {
  READ: 'READ',
  UNREAD: 'UNREAD',
} as const;

/**
 * Email priority enum
 */
export const EmailPriority = {
  LOW: 'LOW',
  NORMAL: 'NORMAL',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
} as const;

/**
 * Scheduled email status enum
 */
export const ScheduledEmailStatus = {
  PENDING: 'PENDING',
  SENT: 'SENT',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
} as const;

/**
 * Email list item for UI display
 */
export interface TEmailListItem {
  id: string;
  from: {
    name: string;
    email: string;
    avatar?: string;
  };
  subject: string;
  preview: string;
  date: Date;
  isRead: boolean;
  isStarred: boolean;
  hasAttachment: boolean;
  labels?: string[];
}

/**
 * Email draft for UI operations
 */
export interface TEmailDraft {
  id?: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  body_html: string;
  body_text?: string;
  attachments?: File[];
  reply_to_email_id?: string;
  is_reply?: boolean;
  is_forward?: boolean;
}

/**
 * Compose email form data
 */
export interface TComposeFormData {
  to: string[];
  cc: string[];
  bcc: string[];
  subject: string;
  body_html: string;
  body_text?: string;
  attachments: File[];
  scheduled_for?: string;
}

/**
 * Email sidebar folder item
 */
export interface TSidebarFolder {
  id: string;
  name: string;
  icon: React.ReactNode;
  count?: number;
  color?: string;
}

/**
 * Email sidebar label item
 */
export interface TSidebarLabel {
  id: string;
  name: string;
  color: string;
  count?: number;
}

/**
 * Email preview state
 */
export interface TEmailPreviewState {
  emailId: string | null;
  isLoading: boolean;
  error: string | null;
}

/**
 * Email list filter state
 */
export interface TEmailListFilterState {
  folder?: string;
  labelId?: string;
  isStarred?: boolean;
  isUnread?: boolean;
  searchQuery?: string;
  sortBy?: 'date' | 'subject' | 'from';
  sortOrder?: 'asc' | 'desc';
}

/**
 * Email compose mode
 */
export type TComposeMode = 'new' | 'reply' | 'reply-all' | 'forward';

/**
 * Email action type for batch operations
 */
export type TEmailAction =
  | 'mark-read'
  | 'mark-unread'
  | 'star'
  | 'unstar'
  | 'archive'
  | 'delete'
  | 'move-to-folder'
  | 'add-label'
  | 'remove-label';

/**
 * Email provider display info
 */
export interface TEmailProviderInfo {
  id: string;
  name: string;
  icon?: string;
  imapHost: string;
  imapPort: number;
  smtpHost: string;
  smtpPort: number;
  usesSsl: boolean;
}

/**
 * Predefined email providers
 */
export const EMAIL_PROVIDERS: TEmailProviderInfo[] = [
  {
    id: 'gmail',
    name: 'Gmail',
    imapHost: 'imap.gmail.com',
    imapPort: 993,
    smtpHost: 'smtp.gmail.com',
    smtpPort: 587,
    usesSsl: true,
  },
  {
    id: 'outlook',
    name: 'Outlook / Microsoft 365',
    imapHost: 'outlook.office365.com',
    imapPort: 993,
    smtpHost: 'smtp.office365.com',
    smtpPort: 587,
    usesSsl: true,
  },
  {
    id: 'yahoo',
    name: 'Yahoo Mail',
    imapHost: 'imap.mail.yahoo.com',
    imapPort: 993,
    smtpHost: 'smtp.mail.yahoo.com',
    smtpPort: 587,
    usesSsl: true,
  },
  {
    id: 'icloud',
    name: 'iCloud',
    imapHost: 'imap.mail.me.com',
    imapPort: 993,
    smtpHost: 'smtp.mail.me.com',
    smtpPort: 587,
    usesSsl: true,
  },
  {
    id: 'custom',
    name: 'Custom / Other',
    imapHost: '',
    imapPort: 993,
    smtpHost: '',
    smtpPort: 587,
    usesSsl: true,
  },
];

/**
 * Label color presets
 */
export const LABEL_COLORS = [
  { name: 'blue', value: 'bg-blue-500' },
  { name: 'green', value: 'bg-green-500' },
  { name: 'red', value: 'bg-red-500' },
  { name: 'yellow', value: 'bg-yellow-500' },
  { name: 'purple', value: 'bg-purple-500' },
  { name: 'pink', value: 'bg-pink-500' },
  { name: 'orange', value: 'bg-orange-500' },
  { name: 'teal', value: 'bg-teal-500' },
  { name: 'indigo', value: 'bg-indigo-500' },
  { name: 'gray', value: 'bg-gray-500' },
] as const;

export type TLabelColor = (typeof LABEL_COLORS)[number]['value'];
