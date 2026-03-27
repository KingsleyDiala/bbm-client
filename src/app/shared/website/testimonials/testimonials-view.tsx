'use client';

import { useCallback, useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button } from 'rizzui';
import { PiPlusBold, PiStar, PiStarFill } from 'react-icons/pi';
import PencilIcon from '@/components/icons/pencil';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import DeletePopover from '@/app/shared/delete-popover';
import { websiteApi, TWebsiteTestimonial } from '@/data/api/helper/fahrschule/website';
import ControlledTable from '@/components/controlled-table';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useTranslations } from 'next-intl';
import SelectDropdown from '@/components/ui/select-dropdown';
import TestimonialForm from './testimonial-form';

const QUERY_KEY = ['website-testimonials'];
const LANGUAGE_KEYS = ['de', 'en', 'ar', 'uk', 'fr'] as const;

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((star) => (
        star <= rating
          ? <PiStarFill key={star} className="h-4 w-4 text-amber-500" />
          : <PiStar key={star} className="h-4 w-4 text-gray-300" />
      ))}
    </div>
  );
}

export default function WebsiteTestimonialsView() {
  const t = useTranslations('website');
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useStackedModal();
  const [language, setLanguage] = useState('de');

  const pageHeader = {
    title: t('testimonials.title'),
    breadcrumb: [
      { name: t('common.breadcrumb.website'), href: routes.website.index },
      { name: t('testimonials.breadcrumb') },
    ],
  };

  const { data, isLoading } = useQuery({
    queryKey: [...QUERY_KEY, language],
    queryFn: async () => {
      const response = await websiteApi.getTestimonials({ language });
      return response.data.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => websiteApi.deleteTestimonial(id),
    onSuccess: (response) => {
      toast.success(response.data.message || t('testimonials.toast.deleted'));
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.toast.deleteError'));
    },
  });

  const handleCreate = useCallback(() => {
    openModal(
      <TestimonialForm
        language={language}
        onClose={closeModal}
        onSuccess={() => {
          closeModal();
          queryClient.invalidateQueries({ queryKey: QUERY_KEY });
        }}
      />,
      { size: 'lg' }
    );
  }, [language, openModal, closeModal, queryClient]);

  const handleEdit = useCallback((item: TWebsiteTestimonial) => {
    openModal(
      <TestimonialForm
        testimonial={item}
        language={language}
        onClose={closeModal}
        onSuccess={() => {
          closeModal();
          queryClient.invalidateQueries({ queryKey: QUERY_KEY });
        }}
      />,
      { size: 'lg' }
    );
  }, [language, openModal, closeModal, queryClient]);

  const columns = useMemo(() => [
    {
      title: t('testimonials.fields.name'),
      dataIndex: 'name',
      key: 'name',
      width: 180,
    },
    {
      title: t('testimonials.fields.rating'),
      dataIndex: 'rating',
      key: 'rating',
      width: 120,
      render: (rating: number) => <StarRating rating={rating} />,
    },
    {
      title: t('testimonials.fields.content'),
      dataIndex: 'content',
      key: 'content',
      width: 350,
      render: (text: string) => <span className="line-clamp-2">{text}</span>,
    },
    {
      title: t('testimonials.fields.courseName'),
      dataIndex: 'course_name',
      key: 'course_name',
      width: 120,
    },
    {
      title: t('testimonials.fields.active'),
      dataIndex: 'is_active',
      key: 'is_active',
      width: 80,
      render: (active: boolean) => (
        <span className={active ? 'text-green-600' : 'text-gray-400'}>
          {active ? t('common.boolean.yes') : t('common.boolean.no')}
        </span>
      ),
    },
    {
      title: <></>,
      dataIndex: 'id',
      key: 'actions',
      width: 100,
      render: (_: string, row: TWebsiteTestimonial) => (
        <div className="flex items-center justify-end gap-3 pe-4">
          <Tooltip size="sm" content={() => t('common.actions.edit')} placement="top" color="invert">
            <ActionIcon tag="span" size="sm" variant="outline" className="hover:text-gray-700" onClick={() => handleEdit(row)}>
              <PencilIcon className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
          <DeletePopover
            title={t('testimonials.confirmDelete')}
            description={t('testimonials.confirmDelete')}
            onClick={() => deleteMutation.mutate(row.id)}
          />
        </div>
      ),
    },
  ], [handleEdit, deleteMutation, t]);

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="flex items-center gap-3">
          <SelectDropdown
            name="language"
            options={LANGUAGE_KEYS.map((k) => ({ name: t(`languages.${k}`), value: k }))}
            value={language}
            onChange={(val) => setLanguage(val as string)}
            className="w-40"
          />
          <Button color="primary" onClick={handleCreate}>
            <PiPlusBold className="me-1.5 h-4 w-4" />
            {t('testimonials.create')}
          </Button>
        </div>
      </PageHeader>

      <ControlledTable
        scroll={{ x: 900 }}
        variant="modern"
        data={data || []}
        columns={columns}
        isLoading={isLoading}
        className="mt-4"
        showLoadingText={true}
      />
    </>
  );
}
