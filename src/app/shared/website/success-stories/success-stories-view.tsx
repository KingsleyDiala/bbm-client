'use client';

import { useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button } from 'rizzui';
import { PiPlusBold, PiStar, PiStarFill } from 'react-icons/pi';
import PencilIcon from '@/components/icons/pencil';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import DeletePopover from '@/app/shared/delete-popover';
import {
  websiteApi,
  TWebsiteSuccessStory,
} from '@/data/api/helper/fahrschule/website';
import ControlledTable from '@/components/controlled-table';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useTranslations } from 'next-intl';
import SuccessStoryForm from './success-story-form';

const QUERY_KEY = ['website-success-stories'];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((star) =>
        star <= rating ? (
          <PiStarFill key={star} className="h-4 w-4 text-amber-500" />
        ) : (
          <PiStar key={star} className="h-4 w-4 text-gray-300" />
        )
      )}
    </div>
  );
}

export default function SuccessStoriesView() {
  const t = useTranslations('website');
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useStackedModal();

  const pageHeader = {
    title: t('successStories.title'),
    breadcrumb: [
      { name: t('common.breadcrumb.website'), href: routes.website.index },
      { name: t('successStories.breadcrumb') },
    ],
  };

  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await websiteApi.getSuccessStories();
      return response.data.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => websiteApi.deleteSuccessStory(id),
    onSuccess: (response) => {
      toast.success(
        response.data.message || t('successStories.toast.deleted')
      );
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || t('common.toast.deleteError')
      );
    },
  });

  const handleCreate = useCallback(() => {
    openModal(
      <SuccessStoryForm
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
    (item: TWebsiteSuccessStory) => {
      openModal(
        <SuccessStoryForm
          story={item}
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

  const columns = useMemo(
    () => [
      {
        title: t('successStories.fields.photo'),
        dataIndex: 'image',
        key: 'image',
        width: 80,
        render: (image: TWebsiteSuccessStory['image']) =>
          image?.url ? (
            <img
              src={image.url}
              alt=""
              className="h-10 w-10 rounded-lg object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
              --
            </div>
          ),
      },
      {
        title: t('successStories.fields.quote'),
        dataIndex: 'quote',
        key: 'quote',
        width: 350,
        render: (text: string) => (
          <span className="line-clamp-2">{text}</span>
        ),
      },
      {
        title: t('successStories.fields.className'),
        dataIndex: 'class_name',
        key: 'class_name',
        width: 120,
        render: (className: string | null) =>
          className ? (
            <span className="rounded-md bg-gray-100 px-2 py-0.5 text-sm font-medium text-gray-700">
              {className}
            </span>
          ) : (
            <span className="text-gray-400">--</span>
          ),
      },
      {
        title: t('successStories.fields.rating'),
        dataIndex: 'rating',
        key: 'rating',
        width: 120,
        render: (rating: number | null) =>
          rating ? (
            <StarRating rating={rating} />
          ) : (
            <span className="text-gray-400">--</span>
          ),
      },
      {
        title: t('successStories.fields.active'),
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
        render: (_: string, row: TWebsiteSuccessStory) => (
          <div className="flex items-center justify-end gap-3 pe-4">
            <Tooltip
              size="sm"
              content={() => t('common.actions.edit')}
              placement="top"
              color="invert"
            >
              <ActionIcon
                tag="span"
                size="sm"
                variant="outline"
                className="hover:text-gray-700"
                onClick={() => handleEdit(row)}
              >
                <PencilIcon className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
            <DeletePopover
              title={t('successStories.confirmDelete')}
              description={t('successStories.confirmDelete')}
              onClick={() => deleteMutation.mutate(row.id)}
            />
          </div>
        ),
      },
    ],
    [handleEdit, deleteMutation, t]
  );

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="flex items-center gap-3">
          <Button color="primary" onClick={handleCreate}>
            <PiPlusBold className="me-1.5 h-4 w-4" />
            {t('successStories.addStory')}
          </Button>
        </div>
      </PageHeader>

      <ControlledTable
        scroll={{ x: 900 }}
        variant="modern"
        data={data || []}
        columns={columns as any}
        isLoading={isLoading}
        className="mt-4"
        showLoadingText={true}
      />
    </>
  );
}
