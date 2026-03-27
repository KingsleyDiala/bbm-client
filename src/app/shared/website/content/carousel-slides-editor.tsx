'use client';

import { useMemo, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Text, Badge } from 'rizzui';
import {
  PiPlusBold,
  PiImage,
  PiEye,
  PiEyeSlash,
  PiPencil,
} from 'react-icons/pi';
import {
  websiteApi,
  TWebsiteCarouselSlide,
} from '@/data/api/helper/fahrschule/website';
import { useTranslations } from 'next-intl';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import DeletePopover from '@/app/shared/delete-popover';
import CarouselSlideForm from '@/app/shared/website/carousel/carousel-slide-form';
import cn from '@/utils/class-names';
import Image from 'next/image';

const CAROUSEL_QUERY_KEY = ['website-carousel-slides'];

type SlideGroup = {
  imageId: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
  slides: TWebsiteCarouselSlide[];
};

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

interface CarouselSlidesEditorProps {
  activeLanguage: string;
  imageAspectRatio?: number;
  imageOutputWidth?: number;
}

export default function CarouselSlidesEditor({
  activeLanguage,
  imageAspectRatio,
  imageOutputWidth,
}: CarouselSlidesEditorProps) {
  const t = useTranslations('website');
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useStackedModal();

  const { data: slidesData, isLoading } = useQuery({
    queryKey: CAROUSEL_QUERY_KEY,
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
      queryClient.invalidateQueries({ queryKey: CAROUSEL_QUERY_KEY });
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
          queryClient.invalidateQueries({ queryKey: CAROUSEL_QUERY_KEY });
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
            queryClient.invalidateQueries({ queryKey: CAROUSEL_QUERY_KEY });
          }}
        />,
        { size: 'lg' }
      );
    },
    [openModal, closeModal, queryClient]
  );

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <Text className="text-sm font-semibold text-gray-900">
          {t('carousel.title')}
        </Text>
        <Button size="sm" color="primary" onClick={handleCreate}>
          <PiPlusBold className="me-1 h-3.5 w-3.5" />
          {t('carousel.addSlide')}
        </Button>
      </div>

      {isLoading ? (
        <Text className="py-4 text-center text-sm text-gray-400">
          {t('carousel.loading')}
        </Text>
      ) : slideGroups.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 py-8">
          <PiImage className="mb-2 h-8 w-8 text-gray-300" />
          <Text className="text-sm text-gray-500">{t('carousel.empty')}</Text>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {slideGroups.map((group) => {
            const langSlide = group.slides.find((s) => s.language === activeLanguage);
            const deSlide = group.slides.find((s) => s.language === 'de');
            const displaySlide = langSlide || deSlide || group.slides[0];
            const languages = group.slides.map((s) => s.language);

            return (
              <div
                key={group.imageId}
                className="flex items-center gap-3 rounded-lg border border-gray-200 p-2 transition-colors hover:bg-gray-50"
              >
                {/* Thumbnail */}
                <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-md bg-gray-100">
                  {group.imageUrl ? (
                    <Image
                      src={group.imageUrl}
                      alt={displaySlide?.title || ''}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <PiImage className="h-5 w-5 text-gray-300" />
                    </div>
                  )}
                  {/* Sort badge */}
                  <span className="absolute bottom-0.5 right-0.5 flex h-5 w-5 items-center justify-center rounded bg-gray-1000/60 text-[10px] font-bold text-gray-0">
                    {group.sortOrder}
                  </span>
                </div>

                {/* Content */}
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <Text className="truncate text-sm font-medium text-gray-900">
                    {displaySlide?.title || '--'}
                  </Text>
                  <div className="flex items-center gap-1.5">
                    {/* Active/Inactive */}
                    {group.isActive ? (
                      <PiEye className="h-3 w-3 text-green-500" />
                    ) : (
                      <PiEyeSlash className="h-3 w-3 text-gray-400" />
                    )}
                    {/* Language badges */}
                    {languages.map((lang) => (
                      <span
                        key={lang}
                        className={cn(
                          'rounded px-1 py-px text-[9px] font-medium uppercase',
                          lang === activeLanguage
                            ? 'bg-primary/10 text-primary'
                            : 'bg-gray-100 text-gray-500'
                        )}
                      >
                        {lang}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    size="sm"
                    variant="text"
                    className="p-1.5"
                    onClick={() => handleEdit(group)}
                  >
                    <PiPencil className="h-4 w-4" />
                  </Button>
                  <DeletePopover
                    title={t('carousel.confirmDelete')}
                    description={t('carousel.confirmDelete')}
                    onClick={() => deleteMutation.mutate(group.slides)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
