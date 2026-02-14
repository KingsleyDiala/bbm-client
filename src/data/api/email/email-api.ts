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
  email_account_id: string;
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
  // Separate SSL settings for IMAP and SMTP
  imap_ssl?: boolean;
  smtp_ssl?: boolean;
  /** @deprecated Use imap_ssl and smtp_ssl instead */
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
  // Separate SSL settings for IMAP and SMTP
  imap_ssl?: boolean;
  smtp_ssl?: boolean;
  /** @deprecated Use imap_ssl and smtp_ssl instead */
  use_ssl?: boolean;
  is_default?: boolean;
}

// Scheduled Email types
export type TScheduledEmailStatus = 'PENDING' | 'SENT' | 'FAILED' | 'CANCELLED';

export interface TScheduledEmail {
  id: string;
  email_account_id: string;
  to_addresses: string[];
  cc_addresses?: string[];
  bcc_addresses?: string[];
  subject: string;
  body_text?: string;
  body_html?: string;
  scheduled_for: string;
  status: TScheduledEmailStatus;
  sent_at?: string;
  error_message?: string;
  attachments?: TEmailAttachment[];
  created_at: string;
  updated_at: string;
}

export interface TScheduleEmailData {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  body_html: string;
  body_text?: string;
  scheduled_for: string;
  attachments?: File[];
}

export interface TUpdateScheduledEmailData {
  to?: string[];
  cc?: string[];
  bcc?: string[];
  subject?: string;
  body_html?: string;
  body_text?: string;
  scheduled_for?: string;
}

// Filter and pagination types
export interface TEmailFilters {
  email_account_id?: string;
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

export interface TEmailStats {
  inbox: number;
  unread: number;
  starred: number;
  sent: number;
  drafts: number;
  trash: number;
  spam: number;
}

export interface TEmailStatsResponse {
  success: boolean;
  data: TEmailStats;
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
  getStats: async (emailAccountId?: string): Promise<AxiosResponse<TEmailStatsResponse>> => {
    const response = await accountApi.get(
      '/email/stats',
      emailAccountId ? { email_account_id: emailAccountId } : undefined
    );
    return response;
  },

  /**
   * Mark email as read
   */
  markAsRead: async (
    id: string
  ): Promise<AxiosResponse<ApiResponse<TEmail>>> => {
    const response = await accountApi.patch(`/email/messages/${id}`, {
      is_read: true,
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
      is_read: false,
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
  ): Promise<
    AxiosResponse<
      ApiResponse<{
        folder: string;
        synced: number;
        errors: string[];
        lastUid?: number;
      }>
    >
  > => {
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

  // ---------------------------------------------------------------------------
  // Compose Operations (Send & Draft)
  // ---------------------------------------------------------------------------

  /**
   * Send an email
   * Supports FormData for file attachments
   */
  sendEmail: async (data: {
    email_account_id: string;
    to: string[];
    cc?: string[];
    bcc?: string[];
    subject: string;
    body_html: string;
    body_text?: string;
    attachments?: File[];
  }): Promise<AxiosResponse<ApiResponse<TEmail>>> => {
    // Use FormData if there are attachments
    if (data.attachments && data.attachments.length > 0) {
      const formData = new FormData();
      formData.append('email_account_id', data.email_account_id);
      formData.append('to', JSON.stringify(data.to));
      if (data.cc && data.cc.length > 0) {
        formData.append('cc', JSON.stringify(data.cc));
      }
      if (data.bcc && data.bcc.length > 0) {
        formData.append('bcc', JSON.stringify(data.bcc));
      }
      formData.append('subject', data.subject);
      formData.append('body_html', data.body_html);
      if (data.body_text) {
        formData.append('body_text', data.body_text);
      }
      data.attachments.forEach((file) => {
        formData.append('attachments', file);
      });

      const response = await accountApi.post('/email/send', formData);
      return response;
    }

    // Regular JSON request without attachments
    const response = await accountApi.post('/email/send', {
      email_account_id: data.email_account_id,
      to: data.to,
      cc: data.cc,
      bcc: data.bcc,
      subject: data.subject,
      body_html: data.body_html,
      body_text: data.body_text,
    });
    return response;
  },

  /**
   * Save a new draft
   * Supports FormData for file attachments
   */
  saveDraft: async (data: {
    to?: string[];
    cc?: string[];
    bcc?: string[];
    subject?: string;
    body_html?: string;
    body_text?: string;
    attachments?: File[];
  }): Promise<AxiosResponse<ApiResponse<TEmail>>> => {
    // Use FormData if there are attachments
    if (data.attachments && data.attachments.length > 0) {
      const formData = new FormData();
      if (data.to && data.to.length > 0) {
        formData.append('to', JSON.stringify(data.to));
      }
      if (data.cc && data.cc.length > 0) {
        formData.append('cc', JSON.stringify(data.cc));
      }
      if (data.bcc && data.bcc.length > 0) {
        formData.append('bcc', JSON.stringify(data.bcc));
      }
      if (data.subject) {
        formData.append('subject', data.subject);
      }
      if (data.body_html) {
        formData.append('body_html', data.body_html);
      }
      if (data.body_text) {
        formData.append('body_text', data.body_text);
      }
      data.attachments.forEach((file) => {
        formData.append('attachments', file);
      });

      const response = await accountApi.post('/email/drafts', formData);
      return response;
    }

    // Regular JSON request without attachments
    const response = await accountApi.post('/email/drafts', {
      to: data.to,
      cc: data.cc,
      bcc: data.bcc,
      subject: data.subject,
      body_html: data.body_html,
      body_text: data.body_text,
    });
    return response;
  },

  /**
   * Update an existing draft
   * Supports FormData for file attachments
   */
  updateDraft: async (
    id: string,
    data: {
      to?: string[];
      cc?: string[];
      bcc?: string[];
      subject?: string;
      body_html?: string;
      body_text?: string;
      attachments?: File[];
    }
  ): Promise<AxiosResponse<ApiResponse<TEmail>>> => {
    // Use FormData if there are attachments
    if (data.attachments && data.attachments.length > 0) {
      const formData = new FormData();
      if (data.to && data.to.length > 0) {
        formData.append('to', JSON.stringify(data.to));
      }
      if (data.cc && data.cc.length > 0) {
        formData.append('cc', JSON.stringify(data.cc));
      }
      if (data.bcc && data.bcc.length > 0) {
        formData.append('bcc', JSON.stringify(data.bcc));
      }
      if (data.subject) {
        formData.append('subject', data.subject);
      }
      if (data.body_html) {
        formData.append('body_html', data.body_html);
      }
      if (data.body_text) {
        formData.append('body_text', data.body_text);
      }
      data.attachments.forEach((file) => {
        formData.append('attachments', file);
      });

      const response = await accountApi.patch(`/email/drafts/${id}`, formData);
      return response;
    }

    // Regular JSON request without attachments
    const response = await accountApi.patch(`/email/drafts/${id}`, {
      to: data.to,
      cc: data.cc,
      bcc: data.bcc,
      subject: data.subject,
      body_html: data.body_html,
      body_text: data.body_text,
    });
    return response;
  },

  // ---------------------------------------------------------------------------
  // Draft Operations
  // ---------------------------------------------------------------------------

  /**
   * Get all drafts
   */
  getDrafts: async (
    filters?: TEmailFilters
  ): Promise<AxiosResponse<PaginatedResponse<TEmail>>> => {
    const response = await accountApi.get('/email/drafts', filters);
    return response;
  },

  /**
   * Get a single draft by ID
   */
  getDraft: async (id: string): Promise<AxiosResponse<ApiResponse<TEmail>>> => {
    const response = await accountApi.get(`/email/drafts/${id}`);
    return response;
  },

  /**
   * Delete a draft
   */
  deleteDraft: async (id: string): Promise<AxiosResponse<ApiResponse<null>>> => {
    const response = await accountApi.delete(`/email/drafts/${id}`);
    return response;
  },

  /**
   * Send a draft (converts draft to sent email)
   */
  sendDraft: async (
    id: string
  ): Promise<AxiosResponse<ApiResponse<TEmail>>> => {
    const response = await accountApi.post(`/email/drafts/${id}/send`);
    return response;
  },

  // ---------------------------------------------------------------------------
  // Scheduled Email Operations
  // ---------------------------------------------------------------------------

  /**
   * Get all scheduled emails
   */
  getScheduledEmails: async (
    filters?: TEmailFilters
  ): Promise<AxiosResponse<PaginatedResponse<TScheduledEmail>>> => {
    const response = await accountApi.get('/email/scheduled', filters);
    return response;
  },

  /**
   * Get a single scheduled email by ID
   */
  getScheduledEmail: async (
    id: string
  ): Promise<AxiosResponse<ApiResponse<TScheduledEmail>>> => {
    const response = await accountApi.get(`/email/scheduled/${id}`);
    return response;
  },

  /**
   * Schedule an email for later sending
   */
  scheduleEmail: async (data: {
    email_account_id: string;
    to: string[];
    cc?: string[];
    bcc?: string[];
    subject: string;
    body_html: string;
    body_text?: string;
    scheduled_for: string;
    attachments?: File[];
  }): Promise<AxiosResponse<ApiResponse<TScheduledEmail>>> => {
    // Use FormData if there are attachments
    if (data.attachments && data.attachments.length > 0) {
      const formData = new FormData();
      formData.append('email_account_id', data.email_account_id);
      formData.append('to', JSON.stringify(data.to));
      if (data.cc && data.cc.length > 0) {
        formData.append('cc', JSON.stringify(data.cc));
      }
      if (data.bcc && data.bcc.length > 0) {
        formData.append('bcc', JSON.stringify(data.bcc));
      }
      formData.append('subject', data.subject);
      formData.append('body_html', data.body_html);
      if (data.body_text) {
        formData.append('body_text', data.body_text);
      }
      formData.append('scheduled_for', data.scheduled_for);
      data.attachments.forEach((file) => {
        formData.append('attachments', file);
      });

      const response = await accountApi.post('/email/schedule', formData);
      return response;
    }

    const response = await accountApi.post('/email/schedule', {
      email_account_id: data.email_account_id,
      to: data.to,
      cc: data.cc,
      bcc: data.bcc,
      subject: data.subject,
      body_html: data.body_html,
      body_text: data.body_text,
      scheduled_for: data.scheduled_for,
    });
    return response;
  },

  /**
   * Update a scheduled email
   * Supports FormData for file attachments
   */
  updateScheduledEmail: async (
    id: string,
    data: {
      to?: string[];
      cc?: string[];
      bcc?: string[];
      subject?: string;
      body_html?: string;
      body_text?: string;
      scheduled_for?: string;
      attachments?: File[];
      /** IDs of existing attachments to keep */
      keep_attachment_ids?: string[];
    }
  ): Promise<AxiosResponse<ApiResponse<TScheduledEmail>>> => {
    // Use FormData if there are new attachments or we need to specify which to keep
    if (
      (data.attachments && data.attachments.length > 0) ||
      data.keep_attachment_ids !== undefined
    ) {
      const formData = new FormData();

      if (data.to) formData.append('to', JSON.stringify(data.to));
      if (data.cc) formData.append('cc', JSON.stringify(data.cc));
      if (data.bcc) formData.append('bcc', JSON.stringify(data.bcc));
      if (data.subject) formData.append('subject', data.subject);
      if (data.body_html) formData.append('body_html', data.body_html);
      if (data.body_text) formData.append('body_text', data.body_text);
      if (data.scheduled_for) formData.append('scheduled_for', data.scheduled_for);

      // Add keep_attachment_ids if specified (always send, even if empty array)
      if (data.keep_attachment_ids !== undefined) {
        formData.append(
          'keep_attachment_ids',
          JSON.stringify(data.keep_attachment_ids)
        );
      }

      // Add new attachments
      if (data.attachments && data.attachments.length > 0) {
        data.attachments.forEach((file) => {
          formData.append('attachments', file);
        });
      }

      const response = await accountApi.patch(
        `/email/scheduled/${id}`,
        formData
      );
      return response;
    }

    // Regular JSON request without attachments
    const response = await accountApi.patch(`/email/scheduled/${id}`, data);
    return response;
  },

  /**
   * Cancel a scheduled email
   */
  cancelScheduledEmail: async (
    id: string
  ): Promise<AxiosResponse<ApiResponse<null>>> => {
    const response = await accountApi.delete(`/email/scheduled/${id}`);
    return response;
  },

  // ---------------------------------------------------------------------------
  // Reply & Forward Operations
  // ---------------------------------------------------------------------------

  /**
   * Reply to an email
   */
  replyToEmail: async (
    id: string,
    data: {
      body_html: string;
      body_text?: string;
      cc?: string[];
      bcc?: string[];
      attachments?: File[];
    }
  ): Promise<AxiosResponse<ApiResponse<TEmail>>> => {
    // Use FormData if there are attachments
    if (data.attachments && data.attachments.length > 0) {
      const formData = new FormData();
      formData.append('body_html', data.body_html);
      if (data.body_text) {
        formData.append('body_text', data.body_text);
      }
      if (data.cc && data.cc.length > 0) {
        formData.append('cc', JSON.stringify(data.cc));
      }
      if (data.bcc && data.bcc.length > 0) {
        formData.append('bcc', JSON.stringify(data.bcc));
      }
      data.attachments.forEach((file) => {
        formData.append('attachments', file);
      });

      const response = await accountApi.post(
        `/email/messages/${id}/reply`,
        formData
      );
      return response;
    }

    const response = await accountApi.post(`/email/messages/${id}/reply`, {
      body_html: data.body_html,
      body_text: data.body_text,
      cc: data.cc,
      bcc: data.bcc,
    });
    return response;
  },

  /**
   * Forward an email
   */
  forwardEmail: async (
    id: string,
    data: {
      to: string[];
      body_html?: string;
      body_text?: string;
      cc?: string[];
      bcc?: string[];
      attachments?: File[];
    }
  ): Promise<AxiosResponse<ApiResponse<TEmail>>> => {
    // Use FormData if there are attachments
    if (data.attachments && data.attachments.length > 0) {
      const formData = new FormData();
      formData.append('to', JSON.stringify(data.to));
      if (data.body_html) {
        formData.append('body_html', data.body_html);
      }
      if (data.body_text) {
        formData.append('body_text', data.body_text);
      }
      if (data.cc && data.cc.length > 0) {
        formData.append('cc', JSON.stringify(data.cc));
      }
      if (data.bcc && data.bcc.length > 0) {
        formData.append('bcc', JSON.stringify(data.bcc));
      }
      data.attachments.forEach((file) => {
        formData.append('attachments', file);
      });

      const response = await accountApi.post(
        `/email/messages/${id}/forward`,
        formData
      );
      return response;
    }

    const response = await accountApi.post(`/email/messages/${id}/forward`, {
      to: data.to,
      body_html: data.body_html,
      body_text: data.body_text,
      cc: data.cc,
      bcc: data.bcc,
    });
    return response;
  },

  // ---------------------------------------------------------------------------
  // Attachment Operations
  // ---------------------------------------------------------------------------

  /**
   * Upload attachments (returns temporary IDs for use in compose)
   */
  uploadAttachment: async (
    file: File
  ): Promise<AxiosResponse<ApiResponse<TEmailAttachment>>> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await accountApi.post(
      '/email/attachments/upload',
      formData
    );
    return response;
  },

  /**
   * Get all attachments for an email
   */
  getAttachments: async (
    emailId: string
  ): Promise<AxiosResponse<ApiResponse<TEmailAttachment[]>>> => {
    const response = await accountApi.get(
      `/email/messages/${emailId}/attachments`
    );
    return response;
  },

  /**
   * Get a single attachment by ID
   */
  getAttachment: async (
    attachmentId: string
  ): Promise<AxiosResponse<ApiResponse<TEmailAttachment>>> => {
    const response = await accountApi.get(
      `/email/attachments/${attachmentId}`
    );
    return response;
  },

  /**
   * Download an attachment (returns blob)
   * First fetches the pre-signed download URL from the API, then downloads the file
   */
  downloadAttachment: async (attachmentId: string): Promise<AxiosResponse<Blob>> => {
    // Get the pre-signed download URL from our API
    const urlResponse = await accountApi.get(`/email/attachments/${attachmentId}/download`);
    const downloadUrl = urlResponse.data?.data?.url;

    if (!downloadUrl) {
      throw new Error('Download URL not available');
    }

    // Fetch the actual file from the pre-signed URL
    const response = await fetch(downloadUrl);
    if (!response.ok) {
      throw new Error(`Failed to download attachment: ${response.statusText}`);
    }

    const blob = await response.blob();

    // Return in AxiosResponse-like format for compatibility
    return {
      data: blob,
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as any,
    };
  },

  /**
   * Delete a temporary attachment (before email is sent)
   */
  deleteAttachment: async (
    attachmentId: string
  ): Promise<AxiosResponse<ApiResponse<null>>> => {
    const response = await accountApi.delete(
      `/email/attachments/${attachmentId}`
    );
    return response;
  },
};

export default emailApi;
