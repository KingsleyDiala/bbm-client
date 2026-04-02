'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Badge, Title, Input, Textarea } from 'rizzui';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import PencilIcon from '@/components/icons/pencil';
import SelectDropdown from '@/components/ui/select-dropdown';
import { Text } from '@/components/ui/text';
import {
  PiArrowSquareOutBold,
  PiFloppyDiskBold,
  PiXBold,
  PiPlusBold,
  PiCaretDownBold,
} from 'react-icons/pi';
import {
  websiteApi,
  TWebsiteContentBlock,
} from '@/data/api/helper/fahrschule/website';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import cn from '@/utils/class-names';
import { useTranslations } from 'next-intl';
import AvatarUpload from '@/components/ui/file-upload/avatar-upload';
import { uploadApi } from '@/data/api/upload-api';
import Image from 'next/image';
import CarouselSlidesEditor from './carousel-slides-editor';

const QUERY_KEY = ['website-content'];

const PAGE_KEYS = [
  'homepage',
  'courses',
  'team',
  'locations',
  'contact',
  'faq',
] as const;
const LANGUAGE_KEYS = ['de', 'en', 'ar', 'uk', 'fr'] as const;

// Predefined sections per page — defines what the admin can edit
type SectionDef = {
  key: string;
  fields: string[];
  /** Enable image upload for this section */
  hasImage?: boolean;
  /** Crop aspect ratio (width/height) for the image. E.g. 16/9 = 1.78, 21/9 = 2.33 */
  imageAspectRatio?: number;
  /** Target output width in px */
  imageOutputWidth?: number;
  /** Show carousel slide manager instead of single image */
  isCarousel?: boolean;
};

// Aspect ratios matching the actual website hero layouts:
// Full-width hero banner (~1920x500): 3.84:1
// Compact hero banner (~1920x350): 5.5:1
// Homepage hero (taller, two-column): 16:9
// CTA banner (wide): 4:1
const HERO_RATIO = 1920 / 500;     // ~3.84 — full-width dark hero
const COMPACT_HERO_RATIO = 1920 / 350; // ~5.5 — compact legal/registration hero
const CTA_RATIO = 1920 / 480;      // ~4 — CTA banner sections
const HOMEPAGE_HERO_RATIO = 16 / 9; // homepage is taller with two-column layout

const PAGE_SECTIONS: Record<string, SectionDef[]> = {
  homepage: [
    { key: 'hero', fields: ['cta_text', 'cta_link'], hasImage: false, isCarousel: true, imageAspectRatio: HOMEPAGE_HERO_RATIO, imageOutputWidth: 1920 },
    { key: 'why_us', fields: ['title', 'subtitle'] },
    { key: 'benefits', fields: ['title', 'subtitle'] },
    { key: 'courses_preview', fields: ['title', 'subtitle'] },
    { key: 'testimonials', fields: ['title', 'subtitle'] },
    { key: 'cta_banner', fields: ['title', 'subtitle', 'cta_text', 'cta_link'], hasImage: true, imageAspectRatio: CTA_RATIO, imageOutputWidth: 1920 },
  ],
  courses: [
    { key: 'hero', fields: ['title', 'subtitle'], hasImage: true, imageAspectRatio: HERO_RATIO, imageOutputWidth: 1920 },
    { key: 'intro', fields: ['title', 'description'] },
  ],
  team: [
    { key: 'hero', fields: ['title', 'subtitle'], hasImage: true, imageAspectRatio: HERO_RATIO, imageOutputWidth: 1920 },
    { key: 'intro', fields: ['title', 'description'] },
  ],
  locations: [
    { key: 'hero', fields: ['title', 'subtitle'], hasImage: true, imageAspectRatio: HERO_RATIO, imageOutputWidth: 1920 },
    { key: 'cta', fields: ['title', 'subtitle', 'cta_text', 'cta_link'], hasImage: true, imageAspectRatio: CTA_RATIO, imageOutputWidth: 1920 },
  ],
  contact: [
    { key: 'hero', fields: ['title', 'subtitle'], hasImage: true, imageAspectRatio: HERO_RATIO, imageOutputWidth: 1920 },
  ],
  faq: [
    { key: 'hero', fields: ['title', 'subtitle'], hasImage: true, imageAspectRatio: HERO_RATIO, imageOutputWidth: 1920 },
  ],
};

function SectionEditor({
  section,
  block,
  activePage,
  activeLanguage,
  t,
}: {
  section: SectionDef;
  block?: TWebsiteContentBlock;
  activePage: string;
  activeLanguage: string;
  t: (key: string, values?: Record<string, string>) => string;
}) {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [imageFile, setImageFile] = useState<File | string | undefined>(undefined);

  const startEditing = () => {
    const initial: Record<string, string> = {};
    section.fields.forEach((field) => {
      initial[field] = (block?.content as Record<string, string>)?.[field] || '';
    });
    setFormData(initial);
    setImageFile(block?.image?.url || undefined);
    setIsEditing(true);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      let imageId: string | null = block?.image_id || null;

      // Upload new image if a file was selected
      if (imageFile instanceof File) {
        const uploadResponse = await uploadApi.uploadFile(imageFile);
        imageId = uploadResponse.data.file.id;

        // Delete old image after successful upload
        if (block?.image_id && block.image_id !== imageId) {
          uploadApi.deleteFile(block.image_id).catch(() => {});
        }
      } else if (imageFile === undefined && block?.image_id) {
        // Image was cleared
        uploadApi.deleteFile(block.image_id).catch(() => {});
        imageId = null;
      }

      return websiteApi.upsertContent({
        page: activePage,
        section: section.key,
        language: activeLanguage,
        content: formData,
        image_id: imageId,
      });
    },
    onSuccess: (response) => {
      toast.success(
        response.data.message || t('content.toast.saved')
      );
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      setIsEditing(false);
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || t('content.toast.saveError')
      );
    },
  });

  const hasContent = block && Object.keys(block.content || {}).length > 0;

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200">
      {/* Collapsible header */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setIsOpen(!isOpen); }}
        className="flex w-full cursor-pointer items-center justify-between p-4 text-left transition-colors hover:bg-gray-50"
      >
        <div className="flex items-center gap-3">
          <motion.span
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <PiCaretDownBold className="h-4 w-4 text-gray-500" />
          </motion.span>
          <Title as="h5" className="capitalize">
            {t(`content.sections.${section.key}`)}
          </Title>
          {!hasContent && (
            <Badge variant="flat" color="danger">
              {t('content.status.empty')}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          {!isEditing && (
            <Tooltip
              size="sm"
              content={() => hasContent ? t('content.actions.edit') : t('content.actions.addContent')}
              placement="top"
              color="invert"
            >
            <ActionIcon
              tag="span"
              size="sm"
              variant="outline"
              className="hover:text-gray-700"
              onClick={(e) => {
                e.stopPropagation();
                startEditing();
                setIsOpen(true);
              }}
            >
              {hasContent ? (
                <PencilIcon className="h-4 w-4" />
              ) : (
                <PiPlusBold className="h-4 w-4" />
              )}
            </ActionIcon>
            </Tooltip>
          )}
        </div>
      </div>

      {/* Animated collapsible content */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="border-t border-gray-200 p-5">

      {/* Carousel slide manager for hero sections */}
      {section.isCarousel && (
        <div className="mb-5">
          <CarouselSlidesEditor
            activeLanguage={activeLanguage}
            imageAspectRatio={section.imageAspectRatio}
            imageOutputWidth={section.imageOutputWidth}
          />
        </div>
      )}

      {isEditing ? (
        <div className="space-y-3">
          {/* Image upload (if section supports it) */}
          {section.hasImage && (
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                {t('content.fields.image')}
              </label>
              <div className="flex items-start gap-4">
                <AvatarUpload
                  value={imageFile}
                  onChange={setImageFile}
                  size="lg"
                  enableCrop
                  cropAspectRatio={section.imageAspectRatio}
                  cropOutputWidth={section.imageOutputWidth}
                />
                {typeof imageFile === 'string' && imageFile && (
                  <div className="relative h-24 w-40 overflow-hidden rounded-lg border">
                    <Image
                      src={imageFile}
                      alt="Section image"
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
              </div>
              <p className="mt-1 text-xs text-gray-400">
                {t('content.fields.imageHint', {
                  ratio: section.imageAspectRatio
                    ? `${Math.round(section.imageAspectRatio * 100) / 100}:1`
                    : 'frei',
                })}
              </p>
            </div>
          )}

          {section.fields.map((field) => {
            const isLongField = ['description', 'subtitle', 'opening_hours'].includes(field);
            return (
              <div key={field}>
                <label className="mb-1 block text-sm font-medium text-gray-700 capitalize">
                  {t(`content.fields.${field}`)}
                </label>
                {isLongField ? (
                  <Textarea color="primary"
                    value={formData[field] || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        [field]: e.target.value,
                      }))
                    }
                    rows={3}
                    placeholder={t(`content.fields.${field}`)}
                  />
                ) : (
                  <Input color="primary"
                    value={formData[field] || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        [field]: e.target.value,
                      }))
                    }
                    placeholder={t(`content.fields.${field}`)}
                  />
                )}
              </div>
            );
          })}
          <div className="flex gap-2 pt-2">
            <Button
              size="sm"
              color="primary"
              onClick={() => saveMutation.mutate()}
              isLoading={saveMutation.isPending}
            >
              <PiFloppyDiskBold className="me-1 h-4 w-4" />
              {t('content.actions.save')}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsEditing(false)}
            >
              <PiXBold className="me-1 h-4 w-4" />
              {t('content.actions.cancel')}
            </Button>
          </div>
        </div>
      ) : hasContent || block?.image ? (
        <div className="grid gap-2">
          {block?.image?.url && (
            <div className="relative mb-2 h-32 w-56 overflow-hidden rounded-lg border">
              <Image src={block.image.url} alt="Section image" fill className="object-cover" />
            </div>
          )}
          {section.fields.map((field) => {
            const value = (block?.content as Record<string, string>)?.[field];
            if (!value) return null;
            return (
              <div key={field} className="flex gap-2 text-sm">
                <span className="min-w-[100px] font-medium capitalize text-gray-500">
                  {t(`content.fields.${field}`)}:
                </span>
                <span className="text-gray-700">{value}</span>
              </div>
            );
          })}
        </div>
      ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function WebsiteContentView() {
  const t = useTranslations('website');
  const [activePage, setActivePage] = useState('homepage');
  const [activeLanguage, setActiveLanguage] = useState('de');

  const pageHeader = {
    title: t('content.title'),
    breadcrumb: [
      { name: t('common.breadcrumb.website'), href: routes.website.index },
      { name: t('content.breadcrumb') },
    ],
  };

  const { data: blocks, isLoading } = useQuery({
    queryKey: [...QUERY_KEY, activePage, activeLanguage],
    queryFn: async () => {
      const response = await websiteApi.getContent(activePage, activeLanguage);
      return response.data.data as TWebsiteContentBlock[];
    },
  });

  // Map existing blocks by section key for quick lookup
  const blocksBySection = (blocks || []).reduce(
    (acc, block) => {
      acc[block.section] = block;
      return acc;
    },
    {} as Record<string, TWebsiteContentBlock>
  );

  const sections = PAGE_SECTIONS[activePage] || [];

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <Button
          variant="outline"
          onClick={() => window.open(process.env.NEXT_PUBLIC_WEBSITE_URL || 'http://localhost:3100', '_blank')}
        >
          <PiArrowSquareOutBold className="me-1.5 h-4 w-4" />
          {t('content.actions.preview')}
        </Button>
      </PageHeader>

      {/* Page Tabs */}
      <div className="sticky top-[62px] z-20 -mx-4 -mt-4 border-b border-gray-200 bg-gray-0 px-4 py-0 font-medium text-gray-500 sm:-mt-2 md:-mx-5 md:px-5 lg:-mx-8 lg:mt-0 lg:px-8 xl:-mx-6 xl:px-6 2xl:top-20 3xl:-mx-[33px] 3xl:px-[33px] 4xl:-mx-10 4xl:px-10">
        <div className="flex h-[52px] items-start overflow-hidden">
          <div className="-mb-7 flex w-full gap-3 overflow-x-auto scroll-smooth pb-7 md:gap-5 lg:gap-8">
            {PAGE_KEYS.map((pageKey) => {
              const isActive = activePage === pageKey;
              return (
                <button
                  key={pageKey}
                  onClick={() => setActivePage(pageKey)}
                  className={cn(
                    'group relative cursor-pointer whitespace-nowrap py-2.5 font-medium text-gray-500 before:absolute before:bottom-0 before:left-0 before:z-[1] before:h-0.5 before:bg-gray-1000 before:transition-all hover:text-gray-900',
                    isActive
                      ? 'before:visible before:w-full before:bg-primary before:opacity-100'
                      : 'before:invisible before:w-0 before:opacity-0'
                  )}
                >
                  <Text
                    as="span"
                    className="inline-flex rounded-md px-2.5 py-1.5 transition-all duration-200 group-hover:bg-gray-100/70"
                  >
                    {t(`content.pages.${pageKey}`)}
                  </Text>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Language Selector */}
      <div className="mt-5 mb-6">
        <SelectDropdown
          name="language"
          label={t('content.fields.language')}
          options={LANGUAGE_KEYS.map((k) => ({ name: t(`languages.${k}`), value: k }))}
          value={activeLanguage}
          onChange={(val) => setActiveLanguage(val as string)}
          className="w-48"
        />
      </div>

      {/* Section Editors */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-primary" />
        </div>
      ) : (
        <div className="space-y-4">
          {sections.map((section) => (
            <SectionEditor
              key={section.key}
              section={section}
              block={blocksBySection[section.key]}
              activePage={activePage}
              activeLanguage={activeLanguage}
              t={t}
            />
          ))}
        </div>
      )}
    </>
  );
}
