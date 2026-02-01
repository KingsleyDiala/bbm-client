import { accountApi } from '@/utils/api-core';
import { AxiosResponse } from 'axios';

// =============================================================================
// TYPE DEFINITIONS
// =============================================================================

// Email types
export type TEmailFolder =
  | 'INBOX'
  | 'SENT'
  | 'DRAFTS'
  | 'TRASH'
  | 'SPAM'
  | 'ARCHIVE';

export type TEmailStatus = 'READ' | 'UNREAD';

export type TEmailPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

export interface TEmailAttachment {
  id: string;
  filename: string;
  mime_type: string;
  size: number;
  url?: string;
}

export interface TEmailRecipient {
  email: string;
  name?: string;
}

export interface TEmail {
  id: string;
  account_id: string;
  message_id?: string;
  thread_id?: string;
  folder: TEmailFolder;
  from: TEmailRecipient;
  to: TEmailRecipient[];
  cc?: TEmailRecipient[];
  bcc?: TEmailRecipient[];
  reply_to?: TEmailRecipient;
  subject: string;
  body_text?: string;
  body_html?: string;
  snippet?: string;
  status: TEmailStatus;
  priority: TEmailPriority;
  is_starred: boolean;
  has_attachments: boolean;
  attachments?: TEmailAttachment[];
  labels?: TEmailLabel[];
  sent_at?: string;
  received_at?: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
}

// Email Label types
export interface TEmailLabel {
  id: string;
  name: string;
  color?: string;
  is_system: boolean;
  email_count?: number;
  created_at: string;
  updated_at: string;
}

export interface TCreateLabelData {
  name: string;
  color?: string;
}

export interface TUpdateLabelData {
  name?: string;
  color?: string;
}

// Email Template types
export interface TEmailTemplate {
  id: string;
  name: string;
  subject: string;
  body_text?: string;
  body_html?: string;
  is_active: boolean;
  variables?: string[];
  category?: string;
  created_at: string;
  updated_at: string;
}

export interface TCreateTemplateData {
  name: string;
  subject: string;
  body_text?: string;
  body_html?: string;
  is_active?: boolean;
  category?: string;
}

export interface TUpdateTemplateData {
  name?: string;
  subject?: string;
  body_text?: string;
  body_html?: string;
  is_active?: boolean;
  category?: string;
}

// Email Account types (admin)
export type TEmailProvider = 'IMAP' | 'GMAIL' | 'OUTLOOK' | 'SMTP';

export type TEmailAccountStatus = 'ACTIVE' | 'INACTIVE' | 'ERROR' | 'PENDING';

export interface TEmailAccount {
  id: string;
  email: string;
  name?: string;
  provider: TEmailProvider;
  status: TEmailAccountStatus;
  is_default: boolean;
  last_sync_at?: string;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface TCreateEmailAccountData {
  email: string;
  name?: string;
  provider: TEmailProvider;
  // IMAP/SMTP settings
  imap_host?: string;
  imap_port?: number;
  smtp_host?: string;
  smtp_port?: number;
  username?: string;
  password?: string;
  use_ssl?: boolean;
  // OAuth settings (for Gmail/Outlook)
  oauth_token?: string;
  refresh_token?: string;
}

export interface TUpdateEmailAccountData {
  name?: string;
  imap_host?: string;
  imap_port?: number;
  smtp_host?: string;
  smtp_port?: number;
  username?: string;
  password?: string;
  use_ssl?: boolean;
  is_default?: boolean;
}

// Filter and pagination types
export interface TEmailFilters {
  folder?: TEmailFolder;
  status?: TEmailStatus;
  is_starred?: boolean;
  has_attachments?: boolean;
  label_ids?: string[];
  from_date?: string;
  to_date?: string;
  page?: number;
  limit?: number;
  sort_by?: 'received_at' | 'sent_at' | 'subject';
  sort_order?: 'asc' | 'desc';
}

export interface TEmailSearchParams {
  query: string;
  folder?: TEmailFolder;
  from?: string;
  to?: string;
  subject?: string;
  has_attachments?: boolean;
  from_date?: string;
  to_date?: string;
  page?: number;
  limit?: number;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message?: string;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
}

export interface TEmailStatsResponse {
  success: boolean;
  data: {
    inbox_count: number;
    unread_count: number;
    sent_count: number;
    draft_count: number;
    trash_count: number;
    spam_count: number;
  };
}

export interface TConnectionTestResponse {
  success: boolean;
  message: string;
  data?: {
    imap_connected: boolean;
    smtp_connected: boolean;
    errors?: string[];
  };
}

// =============================================================================
// EMAIL API FUNCTIONS
// =============================================================================

export const emailApi = {
  // ---------------------------------------------------------------------------
  // Email Operations
  // ---------------------------------------------------------------------------

  /**
   * Get all emails with optional filters
   */
  getAll: async (
    filters?: TEmailFilters
  ): Promise<AxiosResponse<PaginatedResponse<TEmail>>> => {
    const response = await accountApi.get('/email/messages', filters);
    return response;
  },

  /**
   * Get a single email by ID
   */
  getOne: async (id: string): Promise<AxiosResponse<ApiResponse<TEmail>>> => {
    const response = await accountApi.get(`/email/messages/${id}`);
    return response;
  },

  /**
   * Update an email (mark as read, star, move to folder, add labels)
   */
  update: async (
    id: string,
    data: {
      status?: TEmailStatus;
      is_starred?: boolean;
      folder?: TEmailFolder;
      label_ids?: string[];
    }
  ): Promise<AxiosResponse<ApiResponse<TEmail>>> => {
    const response = await accountApi.patch(`/email/messages/${id}`, data);
    return response;
  },

  /**
   * Delete an email (move to trash or permanently delete)
   */
  delete: async (
    id: string,
    permanent?: boolean
  ): Promise<AxiosResponse<ApiResponse<null>>> => {
    const response = await accountApi.delete(`/email/messages/${id}`, {
      params: { permanent },
    });
    return response;
  },

  /**
   * Bulk delete emails
   */
  bulkDelete: async (
    ids: string[],
    permanent?: boolean
  ): Promise<AxiosResponse<ApiResponse<{ count: number }>>> => {
    const response = await accountApi.delete('/email/messages/bulk', {
      data: { ids, permanent },
    });
    return response;
  },

  /**
   * Bulk update emails (mark as read/unread, star/unstar, move to folder)
   */
  bulkUpdate: async (
    ids: string[],
    data: {
      status?: TEmailStatus;
      is_starred?: boolean;
      folder?: TEmailFolder;
      label_ids?: string[];
    }
  ): Promise<AxiosResponse<ApiResponse<{ count: number }>>> => {
    const response = await accountApi.patch('/email/messages/bulk', {
      ids,
      ...data,
    });
    return response;
  },

  /**
   * Search emails
   */
  search: async (
    params: TEmailSearchParams
  ): Promise<AxiosResponse<PaginatedResponse<TEmail>>> => {
    const response = await accountApi.get('/email/search', params);
    return response;
  },

  /**
   * Get email statistics (counts per folder)
   */
  getStats: async (): Promise<AxiosResponse<TEmailStatsResponse>> => {
    const response = await accountApi.get('/email/stats');
    return response;
  },

  /**
   * Mark email as read
   */
  markAsRead: async (
    id: string
  ): Promise<AxiosResponse<ApiResponse<TEmail>>> => {
    const response = await accountApi.patch(`/email/messages/${id}`, {
      status: 'READ',
    });
    return response;
  },

  /**
   * Mark email as unread
   */
  markAsUnread: async (
    id: string
  ): Promise<AxiosResponse<ApiResponse<TEmail>>> => {
    const response = await accountApi.patch(`/email/messages/${id}`, {
      status: 'UNREAD',
    });
    return response;
  },

  /**
   * Mark all emails in a folder as read
   */
  markAllAsRead: async (
    folder?: TEmailFolder
  ): Promise<AxiosResponse<ApiResponse<{ count: number }>>> => {
    const response = await accountApi.post('/email/mark-all-read', { folder });
    return response;
  },

  /**
   * Star/unstar an email
   */
  toggleStar: async (
    id: string,
    is_starred: boolean
  ): Promise<AxiosResponse<ApiResponse<TEmail>>> => {
    const response = await accountApi.patch(`/email/messages/${id}`, {
      is_starred,
    });
    return response;
  },

  /**
   * Move email to a folder
   */
  moveToFolder: async (
    id: string,
    folder: TEmailFolder
  ): Promise<AxiosResponse<ApiResponse<TEmail>>> => {
    const response = await accountApi.patch(`/email/messages/${id}`, {
      folder,
    });
    return response;
  },

  // ---------------------------------------------------------------------------
  // Label Operations
  // ---------------------------------------------------------------------------

  /**
   * Get all email labels
   */
  getLabels: async (): Promise<AxiosResponse<ApiResponse<TEmailLabel[]>>> => {
    const response = await accountApi.get('/email/labels');
    return response;
  },

  /**
   * Get a single label by ID
   */
  getLabel: async (
    id: string
  ): Promise<AxiosResponse<ApiResponse<TEmailLabel>>> => {
    const response = await accountApi.get(`/email/labels/${id}`);
    return response;
  },

  /**
   * Create a new label
   */
  createLabel: async (
    data: TCreateLabelData
  ): Promise<AxiosResponse<ApiResponse<TEmailLabel>>> => {
    const response = await accountApi.post('/email/labels', data);
    return response;
  },

  /**
   * Update a label
   */
  updateLabel: async (
    id: string,
    data: TUpdateLabelData
  ): Promise<AxiosResponse<ApiResponse<TEmailLabel>>> => {
    const response = await accountApi.patch(`/email/labels/${id}`, data);
    return response;
  },

  /**
   * Delete a label
   */
  deleteLabel: async (
    id: string
  ): Promise<AxiosResponse<ApiResponse<null>>> => {
    const response = await accountApi.delete(`/email/labels/${id}`);
    return response;
  },

  /**
   * Add label to email
   */
  addLabelToEmail: async (
    emailId: string,
    labelId: string
  ): Promise<AxiosResponse<ApiResponse<TEmail>>> => {
    const response = await accountApi.post(
      `/email/messages/${emailId}/labels/${labelId}`
    );
    return response;
  },

  /**
   * Remove label from email
   */
  removeLabelFromEmail: async (
    emailId: string,
    labelId: string
  ): Promise<AxiosResponse<ApiResponse<TEmail>>> => {
    const response = await accountApi.delete(
      `/email/messages/${emailId}/labels/${labelId}`
    );
    return response;
  },

  // ---------------------------------------------------------------------------
  // Template Operations
  // ---------------------------------------------------------------------------

  /**
   * Get all email templates
   */
  getTemplates: async (params?: {
    category?: string;
    is_active?: boolean;
  }): Promise<AxiosResponse<ApiResponse<TEmailTemplate[]>>> => {
    const response = await accountApi.get('/email/templates', params);
    return response;
  },

  /**
   * Get a single template by ID
   */
  getTemplate: async (
    id: string
  ): Promise<AxiosResponse<ApiResponse<TEmailTemplate>>> => {
    const response = await accountApi.get(`/email/templates/${id}`);
    return response;
  },

  /**
   * Create a new template
   */
  createTemplate: async (
    data: TCreateTemplateData
  ): Promise<AxiosResponse<ApiResponse<TEmailTemplate>>> => {
    const response = await accountApi.post('/email/templates', data);
    return response;
  },

  /**
   * Update a template
   */
  updateTemplate: async (
    id: string,
    data: TUpdateTemplateData
  ): Promise<AxiosResponse<ApiResponse<TEmailTemplate>>> => {
    const response = await accountApi.patch(`/email/templates/${id}`, data);
    return response;
  },

  /**
   * Delete a template
   */
  deleteTemplate: async (
    id: string
  ): Promise<AxiosResponse<ApiResponse<null>>> => {
    const response = await accountApi.delete(`/email/templates/${id}`);
    return response;
  },

  /**
   * Preview a template with variables
   */
  previewTemplate: async (
    id: string,
    variables: Record<string, string>
  ): Promise<AxiosResponse<ApiResponse<{ subject: string; body: string }>>> => {
    const response = await accountApi.post(`/email/templates/${id}/preview`, {
      variables,
    });
    return response;
  },

  // ---------------------------------------------------------------------------
  // Account Operations (Admin)
  // ---------------------------------------------------------------------------

  /**
   * Get all email accounts
   */
  getAccounts: async (): Promise<
    AxiosResponse<ApiResponse<TEmailAccount[]>>
  > => {
    const response = await accountApi.get('/email/accounts');
    return response;
  },

  /**
   * Get a single email account by ID
   */
  getAccount: async (
    id: string
  ): Promise<AxiosResponse<ApiResponse<TEmailAccount>>> => {
    const response = await accountApi.get(`/email/accounts/${id}`);
    return response;
  },

  /**
   * Create a new email account
   */
  createAccount: async (
    data: TCreateEmailAccountData
  ): Promise<AxiosResponse<ApiResponse<TEmailAccount>>> => {
    const response = await accountApi.post('/email/accounts', data);
    return response;
  },

  /**
   * Update an email account
   */
  updateAccount: async (
    id: string,
    data: TUpdateEmailAccountData
  ): Promise<AxiosResponse<ApiResponse<TEmailAccount>>> => {
    const response = await accountApi.patch(`/email/accounts/${id}`, data);
    return response;
  },

  /**
   * Delete an email account
   */
  deleteAccount: async (
    id: string
  ): Promise<AxiosResponse<ApiResponse<null>>> => {
    const response = await accountApi.delete(`/email/accounts/${id}`);
    return response;
  },

  /**
   * Test email account connection
   */
  testConnection: async (
    id: string
  ): Promise<AxiosResponse<TConnectionTestResponse>> => {
    const response = await accountApi.post(`/email/accounts/${id}/test`);
    return response;
  },

  /**
   * Test connection with provided credentials (before saving)
   */
  testConnectionWithCredentials: async (
    data: TCreateEmailAccountData
  ): Promise<AxiosResponse<TConnectionTestResponse>> => {
    const response = await accountApi.post(
      '/email/accounts/test-connection',
      data
    );
    return response;
  },

  /**
   * Sync email account (trigger manual sync)
   */
  syncAccount: async (
    id: string
  ): Promise<AxiosResponse<ApiResponse<{ sync_started: boolean }>>> => {
    const response = await accountApi.post(`/email/accounts/${id}/sync`);
    return response;
  },

  /**
   * Set email account as default
   */
  setDefaultAccount: async (
    id: string
  ): Promise<AxiosResponse<ApiResponse<TEmailAccount>>> => {
    const response = await accountApi.patch(`/email/accounts/${id}`, {
      is_default: true,
    });
    return response;
  },
};

export default emailApi;
