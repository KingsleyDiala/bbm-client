'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Badge, Title } from 'rizzui';
import { PiFloppyDiskBold, PiArrowSquareOutBold, PiCheckCircleBold } from 'react-icons/pi';
import { websiteApi, TWebsiteContentBlock } from '@/data/api/helper/fahrschule/website';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';

const QUERY_KEY = ['website-content'];

const PAGES = [
  { key: 'homepage', label: 'Startseite' },
  { key: 'courses', label: 'Führerscheine' },
  { key: 'team', label: 'Team' },
  { key: 'locations', label: 'Standorte' },
  { key: 'contact', label: 'Kontakt' },
  { key: 'faq', label: 'FAQ' },
];

const LANGUAGES = [
  { key: 'de', label: 'Deutsch' },
  { key: 'en', label: 'English' },
  { key: 'ar', label: 'العربية' },
  { key: 'uk', label: 'Українська' },
  { key: 'fr', label: 'Français' },
];

const pageHeader = {
  title: 'Website-Inhalte',
  breadcrumb: [
    { name: 'Website', href: routes.website.index },
    { name: 'Inhalte' },
  ],
};

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, 'success' | 'warning' | 'secondary'> = {
    PUBLISHED: 'success',
    DRAFT: 'warning',
    ARCHIVED: 'secondary',
  };
  const labels: Record<string, string> = {
    PUBLISHED: 'Veröffentlicht',
    DRAFT: 'Entwurf',
    ARCHIVED: 'Archiviert',
  };
  return <Badge variant="flat" color={colors[status] || 'secondary'}>{labels[status] || status}</Badge>;
}

export default function WebsiteContentView() {
  const queryClient = useQueryClient();
  const [activePage, setActivePage] = useState('homepage');
  const [activeLanguage, setActiveLanguage] = useState('de');

  const { data: blocks, isLoading } = useQuery({
    queryKey: [...QUERY_KEY, activePage, activeLanguage],
    queryFn: async () => {
      const response = await websiteApi.getContent(activePage, activeLanguage);
      return response.data.data;
    },
  });

  const publishMutation = useMutation({
    mutationFn: (id: string) => websiteApi.publishContent(id),
    onSuccess: (response) => {
      toast.success(response.data.message || 'Inhalt veröffentlicht');
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Fehler beim Veröffentlichen');
    },
  });

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <Button variant="outline" onClick={() => window.open('http://localhost:3100', '_blank')}>
          <PiArrowSquareOutBold className="me-1.5 h-4 w-4" />
          Website-Vorschau
        </Button>
      </PageHeader>

      {/* Page Tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {PAGES.map((page) => (
          <Button
            key={page.key}
            variant={activePage === page.key ? 'solid' : 'outline'}
            size="sm"
            onClick={() => setActivePage(page.key)}
          >
            {page.label}
          </Button>
        ))}
      </div>

      {/* Language Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {LANGUAGES.map((lang) => (
          <Button
            key={lang.key}
            variant={activeLanguage === lang.key ? 'solid' : 'outline'}
            size="sm"
            color="secondary"
            onClick={() => setActiveLanguage(lang.key)}
          >
            {lang.label}
          </Button>
        ))}
      </div>

      {/* Content Blocks */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-primary" />
        </div>
      ) : blocks && blocks.length > 0 ? (
        <div className="space-y-4">
          {blocks.map((block: TWebsiteContentBlock) => (
            <div
              key={block.id}
              className="rounded-lg border border-gray-200 p-5"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Title as="h5" className="capitalize">
                    {block.section.replace(/_/g, ' ')}
                  </Title>
                  <StatusBadge status={block.status} />
                </div>
                <div className="flex gap-2">
                  {block.status === 'DRAFT' && (
                    <Button
                      size="sm"
                      onClick={() => publishMutation.mutate(block.id)}
                      isLoading={publishMutation.isPending}
                    >
                      <PiCheckCircleBold className="me-1 h-4 w-4" />
                      Veröffentlichen
                    </Button>
                  )}
                </div>
              </div>
              <pre className="rounded-md bg-gray-100 p-3 text-xs text-gray-600 overflow-auto max-h-40">
                {JSON.stringify(block.content, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center">
          <p className="text-gray-500">
            Noch keine Inhalte für &quot;{PAGES.find(p => p.key === activePage)?.label}&quot; ({activeLanguage.toUpperCase()}).
          </p>
          <p className="mt-2 text-sm text-gray-400">
            Inhalte werden automatisch erstellt, wenn die Website mit dem CMS verbunden ist.
          </p>
        </div>
      )}
    </>
  );
}
