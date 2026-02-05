/**
 * Email Module Exports
 *
 * This is the main entry point for all email-related components, hooks, and types.
 * Import from '@/app/shared/email' for a cleaner import path.
 */

// Types
export * from './types';

// Layout Components
export {
  EmailLayout,
  useEmailLayout,
  EmailSidebar,
  MobileDrawer,
} from './layout';
export type {
  EmailLayoutProps,
  EmailSidebarProps,
  EmailFolder,
  EmailLabel,
  MobileDrawerProps,
} from './layout';
export { EmailList as LayoutEmailList } from './layout';
export type { EmailListProps as LayoutEmailListProps, EmailItem as LayoutEmailItem } from './layout';

// List Components
export {
  EmailItem,
  EmailItemSkeleton,
  EmailListSkeleton,
  EmailFilters,
  EmailList,
} from './list';
export type {
  EmailItemData,
  EmailItemProps,
  EmailItemSkeletonProps,
  EmailListSkeletonProps,
  EmailFiltersProps,
  SortOption,
  ReadFilter,
  EmailListProps,
} from './list';

// Preview Components
export {
  EmailPreview,
  EmailHeader,
  EmailBody,
  EmailAttachments,
  InlineReply,
} from './preview';
export type {
  EmailPreviewProps,
  Email,
  EmailHeaderProps,
  EmailBodyProps,
  EmailSender,
  EmailAttachmentsProps,
  Attachment,
  InlineReplyProps,
} from './preview';

// Compose Components
export {
  ComposeModal,
  ComposeModalContent,
  ComposeForm,
  RecipientInput,
  AttachmentPreview,
  SchedulePicker,
  EmojiPicker,
  TemplateSelector,
} from './compose';
export type {
  OriginalEmail,
  ComposeMode,
  EmailDraft,
  EmailRecipient,
  SuggestedContact,
  EmailAttachment as ComposeEmailAttachment,
  EmailTemplate,
  TemplateCategory,
} from './compose';

// Attachment Components
export {
  AttachmentCard,
  AttachmentsModal,
  formatFileSize,
  getFileIcon,
  getFileExtension,
  isImageMimeType,
  isDocumentMimeType,
} from './attachments';
export type { AttachmentCardProps } from './attachments';

// Label Components
export { AddLabelModal } from './labels';

// Settings Components
export { EmailAccountFormModal } from './settings';

// Template Components
export { TemplateFormModal } from './templates';
