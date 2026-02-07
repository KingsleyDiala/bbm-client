'use client';

import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import { routes } from '@/config/routes';
import { ActionIcon } from '@/components/ui/action-icon';
import { Button, Input, Text } from 'rizzui';
import {
  PiArrowLeft,
  PiPaperPlaneTilt,
  PiTrash,
  PiX,
  PiFileText,
} from 'react-icons/pi';
import { RichTextEditor } from '@/app/shared/email/compose/rich-text-editor';
import { SchedulePicker } from '@/app/shared/email/compose/schedule-picker';
import {
  AttachmentPreview,
  type EmailAttachment,
} from '@/app/shared/email/compose/attachment-preview';
import {
  useSendEmail,
  useSaveDraft,
  useScheduleEmail as useScheduleEmailCompose,
} from '@/hooks/api/use-email-compose';
import {
  useScheduledEmail,
  useUpdateScheduledEmail,
} from '@/hooks/api/use-scheduled-emails';
import { useEmailAccounts } from '@/hooks/api/use-email-accounts';

// Validation schema factory - takes translation function as parameter
const createComposeSchema = (t: (key: string) => string) =>
  z.object({
    to: z
      .string()
      .min(1, t('validation.recipientRequired'))
      .email(t('validation.invalidEmail')),
    cc: z
      .string()
      .email(t('validation.invalidEmail'))
      .optional()
      .or(z.literal('')),
    bcc: z
      .string()
      .email(t('validation.invalidEmail'))
      .optional()
      .or(z.literal('')),
    subject: z.string().min(1, t('validation.subjectRequired')),
  });

type ComposeFormData = z.infer<ReturnType<typeof createComposeSchema>>;

/**
 * Email Compose Page
 *
 * Allows users to compose and send new emails, or edit scheduled emails.
 * For mobile devices, this is a full-page view.
 */
export default function EmailComposePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useTranslations('email');

  // Check if we're editing a scheduled email
  const editId = searchParams.get('edit');
  const isEditMode = Boolean(editId);

  // Fetch scheduled email if editing
  const { data: scheduledEmail, isLoading: isLoadingScheduled } =
    useScheduledEmail(editId || undefined);

  // Fetch email accounts
  const { data: accounts } = useEmailAccounts();
  const defaultAccountId = accounts?.[0]?.id;

  // State
  const [showCc, setShowCc] = useState(false);
  const [showBcc, setShowBcc] = useState(false);
  const [attachments, setAttachments] = useState<EmailAttachment[]>([]);
  const [existingAttachmentIds, setExistingAttachmentIds] = useState<string[]>(
    []
  ); // Track IDs of existing server attachments to keep
  const [bodyHtml, setBodyHtml] = useState('');
  const [scheduledAt, setScheduledAt] = useState<Date | null>(null);
  const [bodyError, setBodyError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Use the email compose hooks
  const { sendEmail, isSending } = useSendEmail();
  const { saveDraft, isSaving: isSavingDraft } = useSaveDraft();
  const { scheduleEmail, isScheduling } = useScheduleEmailCompose();
  const { mutateAsync: updateScheduledEmail, isPending: isUpdating } =
    useUpdateScheduledEmail();

  // Create schema with translations - memoize to avoid recreation on every render
  const composeSchema = useMemo(() => createComposeSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isDirty },
    reset,
    setValue,
    watch,
    getValues,
  } = useForm<ComposeFormData>({
    resolver: zodResolver(composeSchema),
    mode: 'onChange', // Enable validation on change
    defaultValues: {
      to: '',
      cc: '',
      bcc: '',
      subject: '',
    },
  });

  // Load scheduled email data when available
  useEffect(() => {
    if (scheduledEmail) {
      // Populate form fields
      setValue('to', scheduledEmail.to_addresses?.[0] || '');
      setValue('cc', scheduledEmail.cc_addresses?.[0] || '');
      setValue('bcc', scheduledEmail.bcc_addresses?.[0] || '');
      setValue('subject', scheduledEmail.subject);
      setBodyHtml(scheduledEmail.body_html || '');
      setScheduledAt(new Date(scheduledEmail.scheduled_for));

      // Show CC/BCC if they have values
      if (scheduledEmail.cc_addresses?.length) setShowCc(true);
      if (scheduledEmail.bcc_addresses?.length) setShowBcc(true);

      // Load existing attachments (Note: these are server attachments, not File objects)
      if (scheduledEmail.attachments && scheduledEmail.attachments.length > 0) {
        const existingAttachments: EmailAttachment[] =
          scheduledEmail.attachments.map((att) => ({
            id: att.id,
            // Create a dummy File object for display purposes
            file: new File([], att.filename, { type: att.content_type }),
            name: att.filename,
            size: att.size,
            type: att.content_type,
            // No preview URL for existing attachments
          }));
        setAttachments(existingAttachments);
        setExistingAttachmentIds(scheduledEmail.attachments.map((a) => a.id));
      }
    }
  }, [scheduledEmail, setValue]);

  // Load template from localStorage if coming from template selection
  useEffect(() => {
    const selectedTemplate = localStorage.getItem('selectedTemplate');
    if (selectedTemplate) {
      try {
        const template = JSON.parse(selectedTemplate) as {
          id: string;
          name: string;
          subject?: string;
          body_html?: string;
        };
        // Apply template to form
        setValue('subject', template.subject || '');
        setBodyHtml(template.body_html || '');
        // Clear from localStorage after applying
        localStorage.removeItem('selectedTemplate');
      } catch (error) {
        console.error('Failed to load template:', error);
      }
    }
  }, [setValue]);

  const handleBack = useCallback(() => {
    // Clean up object URLs
    attachments.forEach((a) => {
      if (a.previewUrl) URL.revokeObjectURL(a.previewUrl);
    });
    router.back();
  }, [router, attachments]);

  const handleAttachClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      if (files.length > 0) {
        const newAttachments: EmailAttachment[] = files.map((file) => ({
          id: crypto.randomUUID(),
          file,
          name: file.name,
          size: file.size,
          type: file.type,
          previewUrl: file.type.startsWith('image/')
            ? URL.createObjectURL(file)
            : undefined,
        }));
        setAttachments((prev) => [...prev, ...newAttachments]);
      }
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    []
  );

  const handleRemoveAttachment = useCallback((id: string) => {
    setAttachments((prev) => {
      const attachment = prev.find((a) => a.id === id);
      if (attachment?.previewUrl) {
        URL.revokeObjectURL(attachment.previewUrl);
      }
      return prev.filter((a) => a.id !== id);
    });

    // If this was an existing server attachment, remove it from the keep list
    setExistingAttachmentIds((prev) =>
      prev.filter((existingId) => existingId !== id)
    );
  }, []);

  // Watch form values for change detection
  const formValues = watch();

  // Check if body content is valid
  const isBodyValid = useMemo(() => {
    const trimmedBody = bodyHtml.trim();
    return trimmedBody !== '' && trimmedBody !== '<p></p>';
  }, [bodyHtml]);

  // Check if form has actual changes in edit mode, or has content in create mode
  const hasChanges = useMemo(() => {
    if (!isEditMode || !scheduledEmail) {
      // In create mode, check if form has any content or just being filled
      return isDirty || attachments.length > 0 || bodyHtml.trim() !== '';
    }

    // Check form field changes
    const toChanged =
      formValues.to !== (scheduledEmail.to_addresses?.[0] || '');
    const ccChanged =
      formValues.cc !== (scheduledEmail.cc_addresses?.[0] || '');
    const bccChanged =
      formValues.bcc !== (scheduledEmail.bcc_addresses?.[0] || '');
    const subjectChanged = formValues.subject !== scheduledEmail.subject;
    const bodyChanged = bodyHtml !== (scheduledEmail.body_html || '');

    // Check attachment changes
    const originalAttachmentIds =
      scheduledEmail.attachments?.map((a) => a.id) || [];
    const currentAttachmentIds = existingAttachmentIds;
    const hasNewAttachments = attachments.some(
      (a) => !existingAttachmentIds.includes(a.id)
    );
    const hasRemovedAttachments =
      originalAttachmentIds.length !== currentAttachmentIds.length;

    // Check schedule time changes
    const scheduleChanged =
      scheduledAt?.toISOString() !==
      new Date(scheduledEmail.scheduled_for).toISOString();

    return (
      toChanged ||
      ccChanged ||
      bccChanged ||
      subjectChanged ||
      bodyChanged ||
      hasNewAttachments ||
      hasRemovedAttachments ||
      scheduleChanged
    );
  }, [
    isEditMode,
    scheduledEmail,
    formValues,
    bodyHtml,
    attachments,
    existingAttachmentIds,
    scheduledAt,
    isDirty,
  ]);

  // Determine if form is valid and ready to submit
  const isFormValid = isValid && isBodyValid;
  const canSubmit = isFormValid && hasChanges;

  const onSubmit = async (data: ComposeFormData) => {
    // Validate email account ID
    if (!defaultAccountId) {
      console.error('No email account available');
      setBodyError(t('errors.noEmailAccount'));
      return;
    }

    // Validate body
    const trimmedBody = bodyHtml.trim();
    if (!trimmedBody || trimmedBody === '<p></p>') {
      setBodyError(t('validation.messageRequired'));
      return;
    }
    setBodyError(null);

    try {
      const emailData = {
        email_account_id: defaultAccountId,
        to: [data.to],
        cc: data.cc ? [data.cc] : undefined,
        bcc: data.bcc ? [data.bcc] : undefined,
        subject: data.subject,
        body_html: bodyHtml,
        attachments:
          attachments.length > 0 ? attachments.map((a) => a.file) : undefined,
      };

      if (isEditMode && editId) {
        // Update scheduled email
        // Separate new attachments (File objects) from existing ones
        const newAttachments = attachments
          .filter((a) => !existingAttachmentIds.includes(a.id))
          .map((a) => a.file);

        await updateScheduledEmail({
          id: editId,
          data: {
            to: emailData.to,
            cc: emailData.cc,
            bcc: emailData.bcc,
            subject: emailData.subject,
            body_html: emailData.body_html,
            scheduled_for: scheduledAt?.toISOString(),
            attachments: newAttachments.length > 0 ? newAttachments : undefined,
            keep_attachment_ids: existingAttachmentIds,
          },
        });
      } else if (scheduledAt) {
        // Schedule new email
        await scheduleEmail({
          ...emailData,
          scheduled_for: scheduledAt.toISOString(),
        });
      } else {
        // Send immediately
        await sendEmail(emailData);
      }

      // Clean up object URLs
      attachments.forEach((a) => {
        if (a.previewUrl) URL.revokeObjectURL(a.previewUrl);
      });

      router.push(
        isEditMode || scheduledAt ? routes.email.scheduled : routes.email.home
      );
    } catch (error) {
      // Error is already handled by the hooks (shows feedback modal)
      console.error('Error processing email:', error);
    }
  };

  const handleSaveDraft = async () => {
    // Use react-hook-form's getValues instead of DOM queries
    const formValues = getValues();

    try {
      await saveDraft({
        to: formValues.to ? [formValues.to] : undefined,
        cc: formValues.cc ? [formValues.cc] : undefined,
        bcc: formValues.bcc ? [formValues.bcc] : undefined,
        subject: formValues.subject || undefined,
        body_html: bodyHtml || undefined,
        attachments:
          attachments.length > 0 ? attachments.map((a) => a.file) : undefined,
      });

      // Clean up object URLs
      attachments.forEach((a) => {
        if (a.previewUrl) URL.revokeObjectURL(a.previewUrl);
      });

      router.push(routes.email.drafts);
    } catch (error) {
      // Error is already handled by the hook (shows feedback modal)
      console.error('Error saving draft:', error);
    }
  };

  const handleDiscard = useCallback(() => {
    // Clean up object URLs
    attachments.forEach((a) => {
      if (a.previewUrl) URL.revokeObjectURL(a.previewUrl);
    });
    reset();
    setAttachments([]);
    setBodyHtml('');
    setScheduledAt(null);
    router.push(routes.email.home);
  }, [reset, router, attachments]);

  const isSubmitting = isSending || isScheduling || isUpdating;

  // Show loading state while fetching scheduled email
  if (isEditMode && isLoadingScheduled) {
    return (
      <div className="flex h-[calc(100vh-180px)] items-center justify-center">
        <Text className="text-gray-500">{t('loading')}</Text>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="flex h-[calc(100vh-180px)] flex-col rounded-lg border border-gray-200 bg-gray-0"
    >
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <ActionIcon
            variant="text"
            size="sm"
            onClick={handleBack}
            className="text-gray-600 hover:text-gray-900"
          >
            <PiArrowLeft className="h-5 w-5" />
          </ActionIcon>
          <h2 className="text-lg font-semibold text-gray-900">
            {isEditMode ? t('compose.editScheduled') : t('compose.newEmail')}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <ActionIcon
            variant="text"
            size="sm"
            onClick={handleDiscard}
            title={t('compose.discard')}
            className="text-gray-500 hover:text-red-600"
          >
            <PiTrash className="h-4 w-4" />
          </ActionIcon>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-1 flex-col overflow-hidden"
      >
        <div className="flex flex-1 flex-col overflow-auto">
          {/* Recipients */}
          <div className="border-b border-gray-200 px-4 py-2">
            <div className="flex items-center gap-2">
              <label className="w-12 text-sm text-gray-500">
                {t('compose.to')}:
              </label>
              <Input
                color="primary"
                {...register('to')}
                type="email"
                placeholder={t('compose.recipientPlaceholder')}
                className="flex-1"
                inputClassName="border-0 focus:ring-0 px-2"
                error={errors.to?.message}
              />
              <div className="flex gap-1">
                {!showCc && (
                  <button
                    type="button"
                    onClick={() => setShowCc(true)}
                    className="text-sm text-gray-500 hover:text-primary"
                  >
                    {t('compose.cc')}
                  </button>
                )}
                {!showBcc && (
                  <button
                    type="button"
                    onClick={() => setShowBcc(true)}
                    className="text-sm text-gray-500 hover:text-primary"
                  >
                    {t('compose.bcc')}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* CC */}
          {showCc && (
            <div className="border-b border-gray-200 px-4 py-2">
              <div className="flex items-center gap-2">
                <label className="w-12 text-sm text-gray-500">
                  {t('compose.cc')}:
                </label>
                <Input
                  color="primary"
                  {...register('cc')}
                  type="email"
                  placeholder={t('compose.ccPlaceholder')}
                  className="flex-1"
                  inputClassName="border-0 focus:ring-0 px-2"
                  error={errors.cc?.message}
                />
                <ActionIcon
                  variant="text"
                  size="sm"
                  onClick={() => setShowCc(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <PiX className="h-4 w-4" />
                </ActionIcon>
              </div>
            </div>
          )}

          {/* BCC */}
          {showBcc && (
            <div className="border-b border-gray-200 px-4 py-2">
              <div className="flex items-center gap-2">
                <label className="w-12 text-sm text-gray-500">
                  {t('compose.bcc')}:
                </label>
                <Input
                  color="primary"
                  {...register('bcc')}
                  type="email"
                  placeholder={t('compose.bccPlaceholder')}
                  className="flex-1"
                  inputClassName="border-0 focus:ring-0 px-2"
                  error={errors.bcc?.message}
                />
                <ActionIcon
                  variant="text"
                  size="sm"
                  onClick={() => setShowBcc(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <PiX className="h-4 w-4" />
                </ActionIcon>
              </div>
            </div>
          )}

          {/* Subject */}
          <div className="border-b border-gray-200 px-4 py-2">
            <Input
              color="primary"
              {...register('subject')}
              placeholder={t('compose.subject')}
              className="w-full"
              inputClassName="border-0 focus:ring-0 px-2 font-medium"
              error={errors.subject?.message}
            />
          </div>

          {/* Rich Text Editor */}
          <div className="flex flex-1 flex-col px-4 py-3">
            <RichTextEditor
              placeholder={t('compose.body')}
              initialContent={bodyHtml}
              onChange={setBodyHtml}
              minHeight="200px"
              disabled={isSubmitting}
              onAttachClick={handleAttachClick}
            />
            {bodyError && (
              <Text className="mt-1 text-sm text-red-500">{bodyError}</Text>
            )}
          </div>

          {/* Attachments */}
          {attachments.length > 0 && (
            <div className="border-t border-gray-200 px-4 py-3">
              <AttachmentPreview
                attachments={attachments}
                onRemove={handleRemoveAttachment}
                disabled={isSubmitting}
              />
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
          <div className="flex items-center gap-2">
            {/* Schedule Picker */}
            {!isEditMode && (
              <SchedulePicker
                value={scheduledAt}
                onChange={setScheduledAt}
                disabled={isSubmitting}
              />
            )}

            {/* Templates - Navigate to dedicated page */}
            {!isEditMode && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  router.push(`${routes.email.templates}?mode=select`)
                }
                className="gap-1.5"
                title={t('compose.insertTemplate')}
              >
                <PiFileText className="h-4 w-4" />
                <span>{t('compose.useTemplate')}</span>
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isEditMode && (
              <Button
                type="button"
                variant="outline"
                onClick={handleSaveDraft}
                isLoading={isSavingDraft}
                disabled={isSubmitting || !isDirty}
              >
                {t('compose.saveDraft')}
              </Button>
            )}
            <Button
              color="primary"
              type="submit"
              isLoading={isSubmitting}
              disabled={isSavingDraft || !canSubmit}
            >
              <PiPaperPlaneTilt className="me-2 h-4 w-4" />
              {isEditMode
                ? t('compose.updateScheduled')
                : scheduledAt
                ? t('compose.sendScheduled')
                : t('compose.send')}
            </Button>
          </div>
        </div>
      </form>
    </motion.div>
  );
}
