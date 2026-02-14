'use client';

import { useState, useCallback, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import { ActionIcon } from '@/components/ui/action-icon';
import { Button, Input, Text } from 'rizzui';
import { PiPaperPlaneTilt, PiX } from 'react-icons/pi';
import {
  useSendEmail,
  useSaveDraft,
  useScheduleEmail,
} from '@/hooks/api/use-email-compose';
import { useEmailTemplates } from '@/hooks/api/use-email-templates';
import { RichTextEditor } from './rich-text-editor';
import { SchedulePicker } from './schedule-picker';
import { AttachmentPreview, type EmailAttachment } from './attachment-preview';
import { TemplateSelector, type EmailTemplate } from './template-selector';

type ComposeFormData = z.infer<ReturnType<typeof createComposeSchema>>;

// Create validation schema with translations (body removed since editor manages it)
function createComposeSchema(t: (key: string) => string) {
  return z.object({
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
}

interface ComposeEmailModalProps {
  onClose: () => void;
  /** Email account ID required for sending and scheduling */
  emailAccountId: string;
  replyTo?: {
    email: string;
    subject: string;
    body?: string;
  };
}

export function ComposeEmailModal({
  onClose,
  emailAccountId,
  replyTo,
}: ComposeEmailModalProps) {
  const t = useTranslations('email');
  const [showCc, setShowCc] = useState(false);
  const [showBcc, setShowBcc] = useState(false);
  const [attachments, setAttachments] = useState<EmailAttachment[]>([]);
  const [bodyHtml, setBodyHtml] = useState(
    replyTo?.body ? `<p><br></p><hr><p>${replyTo.body}</p>` : ''
  );
  const [scheduledAt, setScheduledAt] = useState<Date | null>(null);
  const [bodyError, setBodyError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch templates
  const { data: templatesData, isLoading: isLoadingTemplates } = useEmailTemplates();
  const templates: EmailTemplate[] =
    templatesData?.map((t) => ({
      id: t.id,
      name: t.name,
      subject: t.subject || '',
      body: t.body_html || '',
      category: t.category || 'general',
    })) || [];

  // Use the email compose hooks
  const { sendEmail, isSending } = useSendEmail();
  const { saveDraft, isSaving: isSavingDraft } = useSaveDraft();
  const { scheduleEmail, isScheduling } = useScheduleEmail();

  const composeSchema = createComposeSchema(t);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    getValues,
    setValue,
  } = useForm<ComposeFormData>({
    resolver: zodResolver(composeSchema),
    defaultValues: {
      to: replyTo?.email || '',
      cc: '',
      bcc: '',
      subject: replyTo?.subject ? `Re: ${replyTo.subject}` : '',
    },
  });

  // Handle attachment upload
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
  }, []);

  // Handle template selection
  const handleSelectTemplate = useCallback(
    (template: EmailTemplate) => {
      // Set subject if not already set
      if (template.subject && !getValues('subject')) {
        setValue('subject', template.subject);
      }
      // Set body
      setBodyHtml(template.body);
    },
    [getValues, setValue]
  );

  const onSubmit = async (data: ComposeFormData) => {
    // Validate email account ID
    if (!emailAccountId) {
      console.error('Email account ID is missing');
      setBodyError('Email account ID is required');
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
        email_account_id: emailAccountId,
        to: [data.to],
        cc: data.cc ? [data.cc] : undefined,
        bcc: data.bcc ? [data.bcc] : undefined,
        subject: data.subject,
        body_html: bodyHtml,
        attachments:
          attachments.length > 0 ? attachments.map((a) => a.file) : undefined,
      };

      // Schedule or send immediately
      if (scheduledAt) {
        await scheduleEmail({
          ...emailData,
          scheduled_for: scheduledAt.toISOString(),
        });
      } else {
        await sendEmail(emailData);
      }

      // Clean up object URLs
      attachments.forEach((a) => {
        if (a.previewUrl) URL.revokeObjectURL(a.previewUrl);
      });

      onClose();
    } catch (error) {
      // Error is already handled by the hook (shows feedback modal)
      console.error('Error sending email:', error);
    }
  };

  const handleSaveDraft = async () => {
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

      onClose();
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
    onClose();
  }, [reset, onClose, attachments]);

  const isSubmitting = isSending || isScheduling;

  return (
    <div className="flex max-h-[85vh] flex-col">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          {t('compose.newEmail')}
        </h2>
        <ActionIcon
          variant="text"
          size="sm"
          onClick={handleDiscard}
          title={t('compose.close')}
          className="text-gray-500 hover:text-gray-700"
        >
          <PiX className="h-5 w-5" />
        </ActionIcon>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-1 flex-col overflow-hidden"
      >
        <div className="flex-1 overflow-auto">
          {/* Recipients */}
          <div className="border-b border-gray-200 px-6 py-3">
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
            <div className="border-b border-gray-200 px-6 py-3">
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
            <div className="border-b border-gray-200 px-6 py-3">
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
          <div className="border-b border-gray-200 px-6 py-3">
            <Input
              color="primary"
              {...register('subject')}
              placeholder={t('compose.subject')}
              className="w-full"
              inputClassName="border-0 px-2 focus:ring-0 px-2 font-medium"
              error={errors.subject?.message}
            />
          </div>

          {/* Rich Text Editor */}
          <div className=" py-4">
            <RichTextEditor
              placeholder={t('compose.body')}
              initialContent={bodyHtml}
              onChange={setBodyHtml}
              minHeight="300px"
              disabled={isSubmitting}
              onAttachClick={handleAttachClick}
            />
            {bodyError && (
              <Text className="mt-1 text-sm text-red-500">{bodyError}</Text>
            )}
          </div>

          {/* Attachments */}
          {attachments.length > 0 && (
            <div className="border-t border-gray-200 px-6 py-4">
              <AttachmentPreview
                attachments={attachments}
                onRemove={handleRemoveAttachment}
                disabled={isSubmitting}
              />
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-gray-200 pt-4">
          <div className="flex items-center gap-2">
            {/* Template Selector */}
            <TemplateSelector
              templates={templates}
              onSelect={handleSelectTemplate}
              isLoading={isLoadingTemplates}
              disabled={isSubmitting}
              variant="button"
            />

            {/* Schedule Picker */}
            <SchedulePicker
              value={scheduledAt}
              onChange={setScheduledAt}
              disabled={isSubmitting}
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleSaveDraft}
              isLoading={isSavingDraft}
              disabled={isSubmitting}
            >
              {t('compose.saveDraft')}
            </Button>
            <Button
              color="primary"
              type="submit"
              isLoading={isSubmitting}
              disabled={isSavingDraft}
            >
              <PiPaperPlaneTilt className="me-2 h-4 w-4" />
              {scheduledAt ? t('compose.sendScheduled') : t('compose.send')}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default ComposeEmailModal;
