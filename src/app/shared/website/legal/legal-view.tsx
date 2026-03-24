'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Badge, Input } from 'rizzui';
import { PiCheckCircleBold, PiFloppyDiskBold } from 'react-icons/pi';
import { websiteApi, TWebsiteLegalPage } from '@/data/api/helper/fahrschule/website';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import SimpleEditor from '@/components/tiptap-templates/simple/simple-editor';

const QUERY_KEY = ['website-legal'];

const SLUGS = [
  { key: 'impressum', label: 'Impressum' },
  { key: 'datenschutz', label: 'Datenschutz' },
];

const LANGUAGES = [
  { key: 'de', label: 'Deutsch' },
  { key: 'en', label: 'English' },
  { key: 'ar', label: 'العربية' },
  { key: 'uk', label: 'Українська' },
  { key: 'fr', label: 'Français' },
];

const pageHeader = {
  title: 'Rechtliche Seiten',
  breadcrumb: [
    { name: 'Website', href: routes.website.index },
    { name: 'Rechtliches' },
  ],
};

export default function WebsiteLegalView() {
  const queryClient = useQueryClient();
  const [activeSlug, setActiveSlug] = useState('impressum');
  const [activeLanguage, setActiveLanguage] = useState('de');
  const [editorContent, setEditorContent] = useState('');
  const [title, setTitle] = useState('');

  const { data: pages, isLoading } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await websiteApi.getLegalPages();
      return response.data.data;
    },
  });

  // Find current page
  const currentPage = pages?.find(
    (p: TWebsiteLegalPage) => p.slug === activeSlug && p.language === activeLanguage
  );

  // Update local state when page changes
  const handlePageChange = (slug: string, lang: string) => {
    setActiveSlug(slug);
    setActiveLanguage(lang);
    const page = pages?.find(
      (p: TWebsiteLegalPage) => p.slug === slug && p.language === lang
    );
    setTitle(page?.title || '');
    setEditorContent(page?.content || '');
  };

  const upsertMutation = useMutation({
    mutationFn: () =>
      websiteApi.upsertLegalPage({
        slug: activeSlug,
        language: activeLanguage,
        title,
        content: editorContent,
      }),
    onSuccess: (response) => {
      toast.success(response.data.message || 'Gespeichert');
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Fehler beim Speichern');
    },
  });

  const publishMutation = useMutation({
    mutationFn: () => {
      if (!currentPage?.id) {
        throw new Error('Seite muss zuerst gespeichert werden');
      }
      return websiteApi.publishLegalPage(currentPage.id);
    },
    onSuccess: (response) => {
      toast.success(response.data.message || 'Veröffentlicht');
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || error.message || 'Fehler');
    },
  });

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />

      {/* Slug Tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {SLUGS.map((slug) => (
          <Button
            key={slug.key}
            variant={activeSlug === slug.key ? 'solid' : 'outline'}
            size="sm"
            onClick={() => handlePageChange(slug.key, activeLanguage)}
          >
            {slug.label}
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
            onClick={() => handlePageChange(activeSlug, lang.key)}
          >
            {lang.label}
          </Button>
        ))}
      </div>

      {/* Status */}
      {currentPage && (
        <div className="mb-4">
          <Badge
            variant="flat"
            color={currentPage.status === 'PUBLISHED' ? 'success' : 'warning'}
          >
            {currentPage.status === 'PUBLISHED' ? 'Veröffentlicht' : 'Entwurf'}
          </Badge>
        </div>
      )}

      {/* Editor */}
      <div className="space-y-4">
        <Input
          label="Seitentitel"
          placeholder={activeSlug === 'impressum' ? 'Impressum' : 'Datenschutzerklärung'}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div>
          <label className="mb-1.5 block text-sm font-medium">Inhalt</label>
          <div className="min-h-[400px] rounded-lg border border-gray-200">
            <SimpleEditor
              content={currentPage?.content || ''}
              onChange={(html) => setEditorContent(html)}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={() => upsertMutation.mutate()}
            isLoading={upsertMutation.isPending}
          >
            <PiFloppyDiskBold className="me-1.5 h-4 w-4" />
            Entwurf speichern
          </Button>
          <Button
            variant="outline"
            onClick={() => publishMutation.mutate()}
            isLoading={publishMutation.isPending}
            disabled={!currentPage?.id}
          >
            <PiCheckCircleBold className="me-1.5 h-4 w-4" />
            Veröffentlichen
          </Button>
        </div>
      </div>
    </>
  );
}
