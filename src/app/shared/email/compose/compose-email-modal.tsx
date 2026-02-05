'use client';

import { useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import { ActionIcon } from '@/components/ui/action-icon';
import { Button, Input, Text, Textarea } from 'rizzui';
import { PiPaperPlaneTilt, PiPaperclip, PiX } from 'react-icons/pi';
import { useSendEmail, useSaveDraft } from '@/hooks/api/use-email-compose';

type ComposeFormData = z.infer<ReturnType<typeof createComposeSchema>>;

// Create validation schema with translations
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
    body: z.string().min(1, t('validation.messageRequired')),
  });
}

interface ComposeEmailModalProps {
  onClose: () => void;
  replyTo?: {
    email: string;
    subject: string;
    body?: string;
  };
}

export function ComposeEmailModal({
  onClose,
  replyTo,
}: ComposeEmailModalProps) {
  const t = useTranslations('email');
  const [showCc, setShowCc] = useState(false);
  const [showBcc, setShowBcc] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);

  // Use the email compose hooks
  const { sendEmail, isSending } = useSendEmail();
  const { saveDraft, isSaving: isSavingDraft } = useSaveDraft();

  const composeSchema = createComposeSchema(t);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    getValues,
  } = useForm<ComposeFormData>({
    resolver: zodResolver(composeSchema),
    defaultValues: {
      to: replyTo?.email || '',
      cc: '',
      bcc: '',
      subject: replyTo?.subject ? `Re: ${replyTo.subject}` : '',
      body: replyTo?.body ? `\n\n---\n${replyTo.body}` : '',
    },
  });

  const handleAddAttachment = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.onchange = (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (files) {
        setAttachments((prev) => [...prev, ...Array.from(files)]);
      }
    };
    input.click();
  }, []);

  const handleRemoveAttachment = useCallback((index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const onSubmit = async (data: ComposeFormData) => {
    try {
      // Convert plain text body to HTML for the API
      const bodyHtml = data.body.replace(/\n/g, '<br>');

      await sendEmail({
        to: [data.to],
        cc: data.cc ? [data.cc] : undefined,
        bcc: data.bcc ? [data.bcc] : undefined,
        subject: data.subject,
        body_html: bodyHtml,
        body_text: data.body,
        attachments: attachments.length > 0 ? attachments : undefined,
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
      // Convert plain text body to HTML for the API
      const bodyHtml = formValues.body
        ? formValues.body.replace(/\n/g, '<br>')
        : undefined;

      await saveDraft({
        to: formValues.to ? [formValues.to] : undefined,
        cc: formValues.cc ? [formValues.cc] : undefined,
        bcc: formValues.bcc ? [formValues.bcc] : undefined,
        subject: formValues.subject || undefined,
        body_html: bodyHtml,
        body_text: formValues.body || undefined,
        attachments: attachments.length > 0 ? attachments : undefined,
      });

      onClose();
    } catch (error) {
      // Error is already handled by the hook (shows feedback modal)
      console.error('Error saving draft:', error);
    }
  };

  const handleDiscard = useCallback(() => {
    reset();
    setAttachments([]);
    onClose();
  }, [reset, onClose]);

  return (
    <div className="flex max-h-[85vh] flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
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
                inputClassName="border-0 focus:ring-0 px-0"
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
                  inputClassName="border-0 focus:ring-0 px-0"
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
                  inputClassName="border-0 focus:ring-0 px-0"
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
              inputClassName="border-0 focus:ring-0 px-0 font-medium"
              error={errors.subject?.message}
            />
          </div>

          {/* Body */}
          <div className="px-6 py-4">
            <Textarea
              color="primary"
              {...register('body')}
              placeholder={t('compose.body')}
              className="w-full"
              textareaClassName="border-0 focus:ring-0 px-0 resize-none min-h-[200px]"
              error={errors.body?.message}
            />
          </div>

          {/* Attachments */}
          {attachments.length > 0 && (
            <div className="border-t border-gray-200 px-6 py-4">
              <Text className="mb-2 text-sm font-medium text-gray-700">
                {t('compose.attachmentsCount', { count: attachments.length })}
              </Text>
              <div className="flex flex-wrap gap-2">
                {attachments.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2"
                  >
                    <PiPaperclip className="h-4 w-4 text-gray-500" />
                    <div className="min-w-0">
                      <p className="truncate text-sm text-gray-700">
                        {file.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                    <ActionIcon
                      variant="text"
                      size="sm"
                      onClick={() => handleRemoveAttachment(index)}
                      className="text-gray-400 hover:text-red-600"
                    >
                      <PiX className="h-3 w-3" />
                    </ActionIcon>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <ActionIcon
              variant="outline"
              size="sm"
              onClick={handleAddAttachment}
              title={t('compose.addAttachment')}
              className="text-gray-500 hover:text-gray-700"
            >
              <PiPaperclip className="h-4 w-4" />
            </ActionIcon>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleSaveDraft}
              isLoading={isSavingDraft}
              disabled={isSending}
            >
              {t('compose.saveDraft')}
            </Button>
            <Button
              color="primary"
              type="submit"
              isLoading={isSending}
              disabled={isSavingDraft}
            >
              <PiPaperPlaneTilt className="me-2 h-4 w-4" />
              {t('compose.send')}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default ComposeEmailModal;
