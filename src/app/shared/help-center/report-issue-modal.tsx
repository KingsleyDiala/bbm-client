'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input, Textarea, Button } from 'rizzui';
import Select from '@/components/ui/select-dropdown';
import cn from '@/utils/class-names';
import { PiPaperclip, PiX, PiCheckCircle } from 'react-icons/pi';
import {
  useCreateIssueReport,
  type IssueCategory,
  type IssuePriority,
} from '@/hooks/use-issue-reports';

const supportTicketSchema = z.object({
  title: z.string().min(5, 'Subject must be at least 5 characters').max(200),
  category: z.enum(['BUG', 'FEATURE_REQUEST', 'UI_UX', 'PERFORMANCE']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  description: z.string().min(20, 'Description must be at least 20 characters'),
});

type SupportTicketFormData = z.infer<typeof supportTicketSchema>;

interface ReportIssueModalProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export default function ReportIssueModal({
  onClose,
  onSuccess,
}: ReportIssueModalProps) {
  const t = useTranslations('helpCenter');
  const [screenshots, setScreenshots] = useState<File[]>([]);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const createIssueReport = useCreateIssueReport();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<SupportTicketFormData>({
    resolver: zodResolver(supportTicketSchema),
    defaultValues: {
      category: 'BUG',
      priority: 'MEDIUM',
    },
  });

  const categoryOptions = [
    { value: 'BUG', name: t('support.categories.bug') },
    { value: 'FEATURE_REQUEST', name: t('support.categories.feature') },
    { value: 'UI_UX', name: t('support.categories.question') },
    { value: 'PERFORMANCE', name: t('support.categories.other') },
  ];

  const priorityOptions = [
    { value: 'LOW', name: t('support.priorities.low') },
    { value: 'MEDIUM', name: t('support.priorities.medium') },
    { value: 'HIGH', name: t('support.priorities.high') },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter((file) => {
      const isImage = file.type.startsWith('image/');
      const isUnderLimit = file.size <= 5 * 1024 * 1024; // 5MB
      return isImage && isUnderLimit;
    });

    setScreenshots((prev) => {
      const combined = [...prev, ...validFiles];
      return combined.slice(0, 5); // Max 5 files
    });
  };

  const removeScreenshot = (index: number) => {
    setScreenshots((prev) => prev.filter((_, i) => i !== index));
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
    });
  };

  const onSubmit = async (data: SupportTicketFormData) => {
    // Convert screenshots to base64
    const screenshotData = await Promise.all(
      screenshots.map(async (file) => ({
        base64: await fileToBase64(file),
        filename: file.name,
      }))
    );

    // Get browser info for device_info
    const deviceInfo = {
      model: navigator.userAgent,
      osName: navigator.platform,
      osVersion: navigator.userAgent,
      appVersion: '1.0.0',
      platform: 'web' as const,
    };

    createIssueReport.mutate(
      {
        title: data.title,
        description: data.description,
        category: data.category as IssueCategory,
        priority: data.priority as IssuePriority,
        screenshots: screenshotData.length > 0 ? screenshotData : undefined,
        device_info: deviceInfo,
        user_context: {
          currentScreen: window.location.pathname,
        },
      },
      {
        onSuccess: (response) => {
          setTicketId(response.data.jira_ticket_key || response.data.id);
          setIsSuccess(true);
          onSuccess?.();
        },
      }
    );
  };

  // Success state
  if (isSuccess) {
    return (
      <div>
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <PiCheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="mb-3 text-xl font-bold text-gray-900">
            {t('support.success.title')}
          </h2>
          <p className="mb-4 max-w-md text-gray-600">
            {t('support.success.message')}
          </p>
          {ticketId && (
            <p className="mb-6 text-sm text-gray-500">
              {t('support.success.ticketId')}: <strong>{ticketId}</strong>
            </p>
          )}
          <Button variant="outline" onClick={onClose}>
            {t('support.success.backToHelp')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-2 text-lg font-semibold text-gray-900">
        {t('support.reportIssue')}
      </h2>
      <p className="mb-6 text-sm text-gray-500">{t('support.subtitle')}</p>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        {/* Subject */}
        <Input
          color="primary"
          label={t('support.form.subject')}
          placeholder={t('support.form.subjectPlaceholder')}
          {...register('title')}
          error={errors.title?.message}
        />

        {/* Category and Priority */}
        <div className="grid gap-5 sm:grid-cols-2">
          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <Select
                name="category"
                label={t('support.form.category')}
                placeholder={t('support.form.categoryPlaceholder')}
                options={categoryOptions}
                value={field.value}
                onChange={(value) =>
                  field.onChange(Array.isArray(value) ? value[0] : value)
                }
                errorMessage={errors.category?.message}
              />
            )}
          />

          <Controller
            name="priority"
            control={control}
            render={({ field }) => (
              <Select
                name="priority"
                label={t('support.form.priority')}
                placeholder={t('support.form.priorityPlaceholder')}
                options={priorityOptions}
                value={field.value}
                onChange={(value) =>
                  field.onChange(Array.isArray(value) ? value[0] : value)
                }
                errorMessage={errors.priority?.message}
              />
            )}
          />
        </div>

        {/* Description */}
        <Textarea
          color="primary"
          label={t('support.form.description')}
          placeholder={t('support.form.descriptionPlaceholder')}
          rows={5}
          {...register('description')}
          error={errors.description?.message}
        />

        {/* Attachments */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-900">
            {t('support.form.attachments')}
          </label>
          <p className="mb-3 text-xs text-gray-500">
            {t('support.form.attachmentsHint')}
          </p>

          {/* File Input */}
          <label
            className={cn(
              'flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 p-4',
              'transition-colors hover:border-primary hover:bg-gray-50',
              screenshots.length >= 5 && 'cursor-not-allowed opacity-50'
            )}
          >
            <PiPaperclip className="h-5 w-5 text-gray-400" />
            <span className="text-sm text-gray-600">
              {screenshots.length >= 5
                ? 'Maximum files reached'
                : 'Click to attach files'}
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
              disabled={screenshots.length >= 5}
            />
          </label>

          {/* Screenshot Previews */}
          {screenshots.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {screenshots.map((file, index) => (
                <div
                  key={index}
                  className="relative rounded-lg border border-gray-200 p-2"
                >
                  <span className="text-xs text-gray-600">{file.name}</span>
                  <button
                    type="button"
                    onClick={() => removeScreenshot(index)}
                    className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-gray-0"
                  >
                    <PiX className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button
            color={'primary'}
            type="submit"
            isLoading={createIssueReport.isPending}
          >
            {createIssueReport.isPending
              ? t('support.form.submitting')
              : t('support.form.submit')}
          </Button>
        </div>
      </form>
    </div>
  );
}
