'use client';

import { useMemo, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Text, Badge } from 'rizzui';
import { PiPlusBold, PiTrash, PiPencil, PiImage, PiEye, PiEyeSlash } from 'react-icons/pi';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import {
  websiteApi,
  TWebsiteCarouselSlide,
} from '@/data/api/helper/fahrschule/website';
import { useTranslations } from 'next-intl';
import DeletePopover from '@/app/shared/delete-popover';
import CarouselSlideForm from './carousel-slide-form';
import cn from '@/utils/class-names';

const QUERY_KEY = ['website-carousel-slides'];

type SlideGroup = {
  imageId: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
  slides: TWebsiteCarouselSlide[];
};

/** Group slides by image_id — all languages of the same slide share the same image */
function groupSlidesByImage(slides: TWebsiteCarouselSlide[]): SlideGroup[] {
  const map = new Map<string, TWebsiteCarouselSlide[]>();
  for (const s of slides) {
    const key = s.image_id;
    const arr = map.get(key) ?? [];
    arr.push(s);
    map.set(key, arr);
  }
  return Array.from(map.values())
    .map((groupSlides) => ({
      imageId: groupSlides[0].image_id,
      imageUrl: groupSlides[0].image?.url || '',
      sortOrder: groupSlides[0].sort_order,
      isActive: groupSlides[0].is_active,
      slides: groupSlides.sort((a, b) => a.language.localeCompare(b.language)),
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export default function CarouselView() {
  const t = useTranslations('website');
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useStackedModal();

  const pageHeader = {
    title: t('carousel.title'),
    breadcrumb: [
      { name: t('common.breadcrumb.website'), href: routes.website.index },
      { name: t('carousel.breadcrumb') },
    ],
  };

  const { data: slidesData, isLoading } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await websiteApi.getCarouselSlides();
      return response.data.data;
    },
  });

  const slideGroups = useMemo(
    () => groupSlidesByImage(slidesData || []),
    [slidesData]
  );

  const deleteMutation = useMutation({
    mutationFn: async (slides: TWebsiteCarouselSlide[]) => {
      await Promise.all(slides.map((s) => websiteApi.deleteCarouselSlide(s.id)));
    },
    onSuccess: () => {
      toast.success(t('carousel.toast.deleted'));
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.toast.deleteError'));
    },
  });

  const handleCreate = useCallback(() => {
    openModal(
      <CarouselSlideForm
        onClose={closeModal}
        onSuccess={() => {
          closeModal();
          queryClient.invalidateQueries({ queryKey: QUERY_KEY });
        }}
      />,
      { size: 'lg' }
    );
  }, [openModal, closeModal, queryClient]);

  const handleEdit = useCallback(
    (group: SlideGroup) => {
      openModal(
        <CarouselSlideForm
          existingSlides={group.slides}
          onClose={closeModal}
          onSuccess={() => {
            closeModal();
            queryClient.invalidateQueries({ queryKey: QUERY_KEY });
          }}
        />,
        { size: 'lg' }
      );
    },
    [openModal, closeModal, queryClient]
  );

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <Button color="primary" onClick={handleCreate}>
          <PiPlusBold className="me-1.5 h-4 w-4" />
          {t('carousel.addSlide')}
        </Button>
      </PageHeader>

      <div className="mt-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Text className="text-gray-400">{t('carousel.loading')}</Text>
          </div>
        ) : slideGroups.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 py-20">
            <PiImage className="mb-3 h-10 w-10 text-gray-300" />
            <Text className="text-gray-500">{t('carousel.empty')}</Text>
            <Button color="primary" className="mt-4" onClick={handleCreate}>
              <PiPlusBold className="me-1.5 h-4 w-4" />
              {t('carousel.addSlide')}
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {slideGroups.map((group) => (
              <SlideCard
                key={group.imageId}
                group={group}
                onEdit={() => handleEdit(group)}
                onDelete={() => deleteMutation.mutate(group.slides)}
                t={t}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

// ============================================================
// Slide Card
// ============================================================

function SlideCard({
  group,
  onEdit,
  onDelete,
  t,
}: {
  group: SlideGroup;
  onEdit: () => void;
  onDelete: () => void;
  t: ReturnType<typeof useTranslations>;
}) {
  const deSlide = group.slides.find((s) => s.language === 'de');
  const title = deSlide?.title || group.slides[0]?.title || '--';
  const languages = group.slides.map((s) => s.language);

  return (
    <div className="group overflow-hidden rounded-xl border border-gray-200 bg-gray-0 transition-shadow hover:shadow-md">
      {/* Image preview */}
      <div className="relative aspect-[16/9] overflow-hidden bg-gray-100">
        {group.imageUrl ? (
          <img
            src={group.imageUrl}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <PiImage className="h-10 w-10 text-gray-300" />
          </div>
        )}
        {/* Status badge */}
        <div className="absolute left-3 top-3">
          {group.isActive ? (
            <Badge className="bg-green-500/90 text-gray-0" renderAsDot={false}>
              <PiEye className="me-1 h-3 w-3" />
              {t('carousel.active')}
            </Badge>
          ) : (
            <Badge className="bg-gray-500/90 text-gray-0" renderAsDot={false}>
              <PiEyeSlash className="me-1 h-3 w-3" />
              {t('carousel.inactive')}
            </Badge>
          )}
        </div>
        {/* Sort order */}
        <div className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-gray-1000/60 text-xs font-bold text-gray-0">
          {group.sortOrder}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <Text className="mb-1 text-sm font-semibold text-gray-900 line-clamp-1">
          {title}
        </Text>

        {/* Language badges */}
        <div className="mb-3 flex flex-wrap gap-1">
          {languages.map((lang) => (
            <span
              key={lang}
              className="rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium uppercase text-gray-600"
            >
              {lang}
            </span>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            onClick={onEdit}
          >
            <PiPencil className="me-1 h-3.5 w-3.5" />
            {t('common.actions.edit')}
          </Button>
          <DeletePopover
            title={t('carousel.confirmDelete')}
            description={t('carousel.confirmDelete')}
            onClick={onDelete}
          />
        </div>
      </div>
    </div>
  );
}
