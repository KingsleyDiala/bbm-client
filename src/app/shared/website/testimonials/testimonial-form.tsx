'use client';

import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Input, Textarea, Button, Switch, Title, ActionIcon } from 'rizzui';
import { PiXBold } from 'react-icons/pi';
import {
  websiteApi,
  TWebsiteTestimonial,
} from '@/data/api/helper/fahrschule/website';
import { useTranslations } from 'next-intl';

interface TestimonialFormProps {
  testimonial?: TWebsiteTestimonial;
  language: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function TestimonialForm({
  testimonial,
  language,
  onClose,
  onSuccess,
}: TestimonialFormProps) {
  const t = useTranslations('website');
  const isEditing = !!testimonial;

  const testimonialSchema = useMemo(
    () =>
      z.object({
        name: z
          .string()
          .min(
            1,
            t('common.validation.required', {
              field: t('testimonials.fields.name'),
            })
          ),
        content: z
          .string()
          .min(
            1,
            t('common.validation.required', {
              field: t('testimonials.fields.content'),
            })
          ),
        rating: z.number().int().min(1).max(5),
        course_name: z.string().optional().nullable(),
        is_active: z.boolean().optional(),
        sort_order: z.number().int().min(0).optional(),
      }),
    [t]
  );

  type FormValues = z.infer<typeof testimonialSchema>;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(testimonialSchema),
    defaultValues: {
      name: testimonial?.name || '',
      content: testimonial?.content || '',
      rating: testimonial?.rating ?? 5,
      course_name: testimonial?.course_name || '',
      is_active: testimonial?.is_active ?? true,
      sort_order: testimonial?.sort_order ?? 0,
    },
  });

  const mutation = useMutation({
    mutationFn: (values: FormValues) => {
      if (isEditing) {
        return websiteApi.updateTestimonial(testimonial.id, {
          ...values,
          language,
        });
      }
      return websiteApi.createTestimonial({ ...values, language });
    },
    onSuccess: (response) => {
      toast.success(
        response.data.message ||
          (isEditing
            ? t('testimonials.toast.updated')
            : t('testimonials.toast.created'))
      );
      onSuccess();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.toast.saveError'));
    },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <Title as="h3">
          {isEditing ? t('testimonials.edit') : t('testimonials.create')}
        </Title>
        <ActionIcon variant="outline" onClick={onClose}>
          <PiXBold className="h-4 w-4" />
        </ActionIcon>
      </div>

      <form
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="space-y-4"
      >
        <Input
          color="primary"
          label={t('testimonials.fields.name')}
          placeholder={t('testimonials.placeholders.name')}
          {...register('name')}
          error={errors.name?.message}
        />

        <Textarea
          color="primary"
          label={t('testimonials.fields.content')}
          placeholder={t('testimonials.placeholders.content')}
          rows={4}
          {...register('content')}
          error={errors.content?.message}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            color="primary"
            label={t('testimonials.fields.ratingRange')}
            type="number"
            min={1}
            max={5}
            {...register('rating', { valueAsNumber: true })}
            error={errors.rating?.message}
          />
          <Input
            color="primary"
            label={t('testimonials.fields.courseName')}
            placeholder={t('testimonials.placeholders.courseName')}
            {...register('course_name')}
          />
        </div>

        <Input
          color="primary"
          label={t('testimonials.fields.sortOrder')}
          type="number"
          {...register('sort_order', { valueAsNumber: true })}
        />

        <Switch
          color="primary"
          label={t('testimonials.fields.active')}
          checked={watch('is_active')}
          onChange={(e) =>
            setValue('is_active', (e.target as HTMLInputElement).checked)
          }
        />

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={onClose}>
            {t('common.actions.cancel')}
          </Button>
          <Button type="submit" color="primary" isLoading={mutation.isPending}>
            {isEditing ? t('common.actions.save') : t('common.actions.create')}
          </Button>
        </div>
      </form>
    </div>
  );
}
