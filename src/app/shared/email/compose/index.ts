/**
 * Email Compose Components
 *
 * A collection of components for composing emails with features like:
 * - Rich text editing with Tiptap
 * - Recipient input with chips and autocomplete
 * - File attachments with preview
 * - Schedule send functionality
 * - Emoji picker
 * - Email templates
 *
 * @example
 * ```tsx
 * import {
 *   ComposeModal,
 *   ComposeForm,
 *   RecipientInput,
 *   AttachmentPreview,
 *   SchedulePicker,
 *   EmojiPicker,
 *   TemplateSelector,
 * } from '@/app/shared/email/compose';
 *
 * // Using with stacked modal
 * const { openModal, closeModal } = useStackedModal();
 *
 * openModal(
 *   <ComposeModalContent
 *     mode="new"
 *     onSend={async (draft) => {
 *       await sendEmail(draft);
 *     }}
 *     onClose={closeModal}
 *   />,
 *   { size: 'full', className: 'p-0 max-w-none' }
 * );
 * ```
 */

// Main compose components
export { ComposeModal, ComposeModalContent } from './compose-modal';
export type { OriginalEmail } from './compose-modal';

export { ComposeForm } from './compose-form';
export type { ComposeMode, EmailDraft } from './compose-form';

// Input components
export { RecipientInput } from './recipient-input';
export type { EmailRecipient, SuggestedContact } from './recipient-input';

export { AttachmentPreview } from './attachment-preview';
export type { EmailAttachment } from './attachment-preview';

// Toolbar components
export { SchedulePicker } from './schedule-picker';
export { EmojiPicker } from './emoji-picker';
export { TemplateSelector } from './template-selector';
export type { EmailTemplate, TemplateCategory } from './template-selector';
