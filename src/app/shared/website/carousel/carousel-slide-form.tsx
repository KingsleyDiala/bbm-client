'use client';

import { useState, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Input, Button, Switch, Title, ActionIcon, Text } from 'rizzui';
import { PiXBold } from 'react-icons/pi';
import {
  websiteApi,
  TWebsiteCarouselSlide,
} from '@/data/api/helper/fahrschule/website';
import { uploadApi } from '@/data/api/upload-api';
import AvatarUpload from '@/components/ui/file-upload/avatar-upload';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';

const LANGUAGES = ['de', 'en', 'ar', 'uk', 'fr'] as const;
type Language = (typeof LANGUAGES)[number];

const LANGUAGE_LABELS: Record<Language, string> = {
  de: 'Deutsch',
  en: 'English',
  ar: 'العربية',
  uk: 'Українська',
  fr: 'Français',
};

interface CarouselSlideFormProps {
  /** Existing slides grouped by image (all languages for same slide group) */
  existingSlides?: TWebsiteCarouselSlide[];
  onClose: () => void;
  onSuccess: () => void;
}

export default function CarouselSlideForm({
  existingSlides,
  onClose,
  onSuccess,
}: CarouselSlideFormProps) {
  const t = useTranslations('website');
  const isEditing = !!existingSlides && existingSlides.length > 0;
  const [activeLanguage, setActiveLanguage] = useState<Language>('de');

  // Get existing data keyed by language
  const existingByLang = useMemo(() => {
    const map: Partial<Record<Language, TWebsiteCarouselSlide>> = {};
    existingSlides?.forEach((s) => {
      map[s.language as Language] = s;
    });
    return map;
  }, [existingSlides]);

  const existingImage = existingSlides?.[0]?.image;
  const existingSortOrder = existingSlides?.[0]?.sort_order ?? 0;
  const existingIsActive = existingSlides?.[0]?.is_active ?? true;

  const schema = useMemo(
    () =>
      z.object({
        photo: z.any(),
        sort_order: z.number().int().min(0),
        is_active: z.boolean(),
        // Per-language fields
        ...Object.fromEntries(
          LANGUAGES.flatMap((lang) => [
            [`title_${lang}`, lang === 'de' ? z.string().min(1, 'Titel ist erforderlich') : z.string()],
            [`subtitle_${lang}`, z.string().optional()],
          ])
        ),
      }),
    []
  );

  type FormValues = z.infer<typeof schema>;

  const defaultValues: Record<string, any> = {
    photo: existingImage?.url || null,
    sort_order: existingSortOrder,
    is_active: existingIsActive,
  };

  LANGUAGES.forEach((lang) => {
    defaultValues[`title_${lang}`] = existingByLang[lang]?.title || '';
    defaultValues[`subtitle_${lang}`] = existingByLang[lang]?.subtitle || '';
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors, isValid },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues,
  });

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      // 1. Handle image upload
      let imageId = existingSlides?.[0]?.image_id;
      const photo = values.photo;

      if (photo instanceof File) {
        const uploadResponse = await uploadApi.uploadFile(photo);
        imageId = uploadResponse.data.file.id;
      }

      if (!imageId) {
        throw new Error('Image is required');
      }

      // 2. Create/update slides for each language that has a title
      const promises = LANGUAGES.map(async (lang) => {
        const title = values[`title_${lang}`] as string;
        if (!title?.trim()) {
          // If editing and this language existed, delete it
          const existing = existingByLang[lang];
          if (existing) {
            await websiteApi.deleteCarouselSlide(existing.id);
          }
          return;
        }

        const data = {
          language: lang,
          title: title.trim(),
          subtitle: (values[`subtitle_${lang}`] as string)?.trim() || null,
          image_id: imageId!,
          sort_order: values.sort_order,
          is_active: values.is_active,
        };

        const existing = existingByLang[lang];
        if (existing) {
          return websiteApi.updateCarouselSlide(existing.id, data);
        } else {
          return websiteApi.createCarouselSlide(data);
        }
      });

      await Promise.all(promises);
    },
    onSuccess: () => {
      toast.success(
        isEditing
          ? t('carousel.toast.updated')
          : t('carousel.toast.created')
      );
      onSuccess();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || error.message || t('common.toast.saveError'));
    },
  });

  const onSubmit = () => {
    handleSubmit((data) => mutation.mutate(data))();
  };

  // Count languages with titles filled
  const filledLanguages = LANGUAGES.filter(
    (lang) => (watch(`title_${lang}`) as string)?.trim()
  ).length;

  return (
    <div className="flex max-h-[85vh] flex-col">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <Title as="h3">
          {isEditing ? t('carousel.editSlide') : t('carousel.addSlide')}
        </Title>
        <ActionIcon variant="outline" onClick={onClose}>
          <PiXBold className="h-4 w-4" />
        </ActionIcon>
      </div>

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 overflow-y-auto pb-4">
          <div className="flex flex-col gap-5">
            {/* Image Upload — shared across all languages */}
            <div>
              <Text className="mb-2 text-sm font-medium text-gray-900">
                {t('carousel.fields.image')} <span className="text-red-500">*</span>
              </Text>
              <Controller
                name="photo"
                control={control}
                render={({ field }) => (
                  <AvatarUpload
                    value={field.value}
                    onChange={field.onChange}
                    size="xl"
                    enableCrop
                    cropAspectRatio={16 / 9}
                    cropOutputWidth={1920}
                  />
                )}
              />
              <Text className="mt-1 text-xs text-gray-500">
                {t('carousel.fields.imageHelp')}
              </Text>
            </div>

            {/* Language Tabs */}
            <div>
              <Text className="mb-2 text-sm font-medium text-gray-900">
                {t('carousel.fields.content')}{' '}
                <span className="text-xs font-normal text-gray-500">
                  ({filledLanguages}/{LANGUAGES.length})
                </span>
              </Text>
              <div className="mb-3 flex flex-wrap gap-1.5">
                {LANGUAGES.map((lang) => {
                  const hasTitle = !!(watch(`title_${lang}`) as string)?.trim();
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setActiveLanguage(lang)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all',
                        activeLanguage === lang
                          ? 'bg-primary text-gray-0 ring-2 ring-primary/30'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
                        hasTitle && activeLanguage !== lang && 'ring-1 ring-green-500/50'
                      )}
                    >
                      {LANGUAGE_LABELS[lang]}
                      {hasTitle && activeLanguage !== lang && (
                        <span className="size-1.5 rounded-full bg-green-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Per-language fields */}
              {LANGUAGES.map((lang) => (
                <div
                  key={lang}
                  className={cn(
                    'flex flex-col gap-3',
                    activeLanguage !== lang && 'hidden'
                  )}
                >
                  <Input
                    color="primary"
                    label={`${t('carousel.fields.title')} (${LANGUAGE_LABELS[lang]})${lang === 'de' ? ' *' : ''}`}
                    placeholder={t('carousel.fields.titlePlaceholder')}
                    {...register(`title_${lang}`)}
                    error={errors[`title_${lang}`]?.message as string}
                  />
                  <Input
                    color="primary"
                    label={`${t('carousel.fields.subtitle')} (${LANGUAGE_LABELS[lang]})`}
                    placeholder={t('carousel.fields.subtitlePlaceholder')}
                    {...register(`subtitle_${lang}`)}
                  />
                </div>
              ))}
            </div>

            {/* Sort order + Active */}
            <div className="flex items-center gap-4">
              <div className="w-32">
                <Input
                  color="primary"
                  label={t('carousel.fields.sortOrder')}
                  type="number"
                  min={0}
                  {...register('sort_order', { valueAsNumber: true })}
                />
              </div>
              <Switch
                color="primary"
                label={t('carousel.fields.active')}
                checked={watch('is_active')}
                onChange={(e) =>
                  setValue('is_active', (e.target as HTMLInputElement).checked, { shouldDirty: true })
                }
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            {t('common.actions.cancel')}
          </Button>
          <Button
            type="button"
            color="primary"
            onClick={onSubmit}
            isLoading={mutation.isPending}
            disabled={mutation.isPending}
          >
            {isEditing ? t('common.actions.save') : t('common.actions.create')}
          </Button>
        </div>
      </div>
    </div>
  );
}
