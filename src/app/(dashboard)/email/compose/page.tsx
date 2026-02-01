'use client';

import { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import { routes } from '@/config/routes';
import { ActionIcon } from '@/components/ui/action-icon';
import { Button, Input, Text, Textarea } from 'rizzui';
import {
  PiArrowLeft,
  PiPaperPlaneTilt,
  PiPaperclip,
  PiTrash,
  PiX,
} from 'react-icons/pi';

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
    body: z.string().min(1, t('validation.messageRequired')),
  });

type ComposeFormData = z.infer<ReturnType<typeof createComposeSchema>>;

/**
 * Email Compose Page
 *
 * Allows users to compose and send new emails.
 * For mobile devices, this is a full-page view.
 */
export default function EmailComposePage() {
  const router = useRouter();
  const t = useTranslations('email');
  const [showCc, setShowCc] = useState(false);
  const [showBcc, setShowBcc] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  // Create schema with translations - memoize to avoid recreation on every render
  const composeSchema = useMemo(() => createComposeSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ComposeFormData>({
    resolver: zodResolver(composeSchema),
    defaultValues: {
      to: '',
      cc: '',
      bcc: '',
      subject: '',
      body: '',
    },
  });

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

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
    setIsSending(true);
    try {
      // TODO: Implement send email API call
      console.log('Sending email:', data, attachments);
      // await sendEmail(data, attachments);
      router.push(routes.email.home);
    } catch (error) {
      console.error('Error sending email:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleSaveDraft = async () => {
    setIsSavingDraft(true);
    try {
      // TODO: Implement save draft API call
      console.log('Saving draft...');
      router.push(routes.email.drafts);
    } catch (error) {
      console.error('Error saving draft:', error);
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleDiscard = useCallback(() => {
    reset();
    setAttachments([]);
    router.push(routes.email.home);
  }, [reset, router]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="flex h-[calc(100vh-180px)] flex-col rounded-lg border border-gray-200 bg-gray-0"
    >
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
            {t('compose.newEmail')}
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
        <div className="flex-1 overflow-auto">
          {/* Recipients */}
          <div className="border-b border-gray-200 px-4 py-2">
            <div className="flex items-center gap-2">
              <label className="w-12 text-sm text-gray-500">
                {t('compose.to')}:
              </label>
              <Input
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
            <div className="border-b border-gray-200 px-4 py-2">
              <div className="flex items-center gap-2">
                <label className="w-12 text-sm text-gray-500">
                  {t('compose.cc')}:
                </label>
                <Input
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
            <div className="border-b border-gray-200 px-4 py-2">
              <div className="flex items-center gap-2">
                <label className="w-12 text-sm text-gray-500">
                  {t('compose.bcc')}:
                </label>
                <Input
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
          <div className="border-b border-gray-200 px-4 py-2">
            <Input
              {...register('subject')}
              placeholder={t('compose.subject')}
              className="w-full"
              inputClassName="border-0 focus:ring-0 px-0 font-medium"
              error={errors.subject?.message}
            />
          </div>

          {/* Body */}
          <div className="flex-1 px-4 py-3">
            <Textarea
              {...register('body')}
              placeholder={t('compose.body')}
              className="h-full min-h-[300px] w-full"
              textareaClassName="border-0 focus:ring-0 px-0 resize-none"
              error={errors.body?.message}
            />
          </div>

          {/* Attachments */}
          {attachments.length > 0 && (
            <div className="border-t border-gray-200 px-4 py-3">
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
        <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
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
    </motion.div>
  );
}
