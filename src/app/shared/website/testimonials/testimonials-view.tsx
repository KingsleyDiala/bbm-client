'use client';

import { useCallback, useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button } from 'rizzui';
import { PiPlusBold, PiTrashBold, PiPencilBold, PiStar, PiStarFill } from 'react-icons/pi';
import { websiteApi, TWebsiteTestimonial } from '@/data/api/helper/fahrschule/website';
import ControlledTable from '@/components/controlled-table';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import TestimonialForm from './testimonial-form';

const QUERY_KEY = ['website-testimonials'];

const pageHeader = {
  title: 'Website Bewertungen',
  breadcrumb: [
    { name: 'Website', href: routes.website.index },
    { name: 'Bewertungen' },
  ],
};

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
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useStackedModal();
  const [language, setLanguage] = useState('de');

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
      toast.success(response.data.message || 'Bewertung gelöscht');
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Fehler beim Löschen');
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
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: 180,
    },
    {
      title: 'Bewertung',
      dataIndex: 'rating',
      key: 'rating',
      width: 120,
      render: (rating: number) => <StarRating rating={rating} />,
    },
    {
      title: 'Inhalt',
      dataIndex: 'content',
      key: 'content',
      width: 350,
      render: (text: string) => <span className="line-clamp-2">{text}</span>,
    },
    {
      title: 'Kurs',
      dataIndex: 'course_name',
      key: 'course_name',
      width: 120,
    },
    {
      title: 'Aktiv',
      dataIndex: 'is_active',
      key: 'is_active',
      width: 80,
      render: (active: boolean) => (
        <span className={active ? 'text-green-600' : 'text-gray-400'}>
          {active ? 'Ja' : 'Nein'}
        </span>
      ),
    },
    {
      title: '',
      dataIndex: 'id',
      key: 'actions',
      width: 100,
      render: (_: string, row: TWebsiteTestimonial) => (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => handleEdit(row)}>
            <PiPencilBold className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            color="danger"
            onClick={() => {
              if (confirm('Bewertung wirklich löschen?')) {
                deleteMutation.mutate(row.id);
              }
            }}
          >
            <PiTrashBold className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ], [handleEdit, deleteMutation]);

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="flex items-center gap-3">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="de">Deutsch</option>
            <option value="en">English</option>
            <option value="ar">العربية</option>
            <option value="uk">Українська</option>
            <option value="fr">Français</option>
          </select>
          <Button onClick={handleCreate}>
            <PiPlusBold className="me-1.5 h-4 w-4" />
            Bewertung erstellen
          </Button>
        </div>
      </PageHeader>

      <ControlledTable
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
