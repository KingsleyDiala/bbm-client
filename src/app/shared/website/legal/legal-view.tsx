'use client';

import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Input } from 'rizzui';
import { Text } from '@/components/ui/text';
import { PiFloppyDiskBold } from 'react-icons/pi';
import { websiteApi, TWebsiteLegalPage } from '@/data/api/helper/fahrschule/website';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import cn from '@/utils/class-names';
import { SimpleEditor } from '@/components/tiptap-templates/simple/simple-editor';
import SelectDropdown from '@/components/ui/select-dropdown';
import { useTranslations } from 'next-intl';

const QUERY_KEY = ['website-legal'];

const SLUG_KEYS = ['impressum', 'datenschutz'] as const;
const LANGUAGE_KEYS = ['de', 'en', 'ar', 'uk', 'fr'] as const;

export default function WebsiteLegalView() {
  const t = useTranslations('website');
  const queryClient = useQueryClient();
  const [activeSlug, setActiveSlug] = useState('impressum');
  const [activeLanguage, setActiveLanguage] = useState('de');
  const [editorContent, setEditorContent] = useState('');
  const [title, setTitle] = useState('');
  const originalContent = useRef('');
  const originalTitle = useRef('');

  const pageHeader = {
    title: t('legal.title'),
    breadcrumb: [
      { name: t('common.breadcrumb.website'), href: routes.website.index },
      { name: t('legal.breadcrumb') },
    ],
  };

  const { data: pages } = useQuery({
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

  // Sync local state when data loads or tab changes
  useEffect(() => {
    const pageTitle = currentPage?.title || '';
    const c = currentPage?.content || '';
    setTitle(pageTitle);
    setEditorContent(c);
    originalTitle.current = pageTitle;
    originalContent.current = c;
  }, [currentPage?.id, currentPage?.title, currentPage?.content]);

  // Track if there are unsaved changes
  const hasChanges = title !== originalTitle.current || editorContent !== originalContent.current;

  // Update local state when page changes
  const handlePageChange = (slug: string, lang: string) => {
    setActiveSlug(slug);
    setActiveLanguage(lang);
    const page = pages?.find(
      (p: TWebsiteLegalPage) => p.slug === slug && p.language === lang
    );
    const pageTitle = page?.title || '';
    const c = page?.content || '';
    setTitle(pageTitle);
    setEditorContent(c);
    originalTitle.current = pageTitle;
    originalContent.current = c;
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
      toast.success(response.data.message || t('legal.toast.saved'));
      originalTitle.current = title;
      originalContent.current = editorContent;
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('legal.toast.saveError'));
    },
  });

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />

      {/* Slug Tabs — Stammdaten style */}
      <div className="sticky top-[62px] z-20 -mx-4 -mt-4 border-b border-gray-200 bg-gray-0 px-4 py-0 font-medium text-gray-500 sm:-mt-2 md:-mx-5 md:px-5 lg:-mx-8 lg:mt-0 lg:px-8 xl:-mx-6 xl:px-6 2xl:top-20 3xl:-mx-[33px] 3xl:px-[33px] 4xl:-mx-10 4xl:px-10">
        <div className="flex h-[52px] items-start overflow-hidden">
          <div className="-mb-7 flex w-full gap-3 overflow-x-auto scroll-smooth pb-7 md:gap-5 lg:gap-8">
            {SLUG_KEYS.map((slugKey) => {
              const isActive = activeSlug === slugKey;
              return (
                <button
                  key={slugKey}
                  onClick={() => handlePageChange(slugKey, activeLanguage)}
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
                    {t(`legal.pages.${slugKey}`)}
                  </Text>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Language selector */}
      <div className="mt-5 mb-6">
        <SelectDropdown
          name="language"
          options={LANGUAGE_KEYS.map((k) => ({ name: t(`languages.${k}`), value: k }))}
          value={activeLanguage}
          onChange={(val) => handlePageChange(activeSlug, val as string)}
          className="w-48"
        />
      </div>

      {/* Editor */}
      <div className="space-y-4">
        <Input
          color="primary"
          label={t('legal.fields.pageTitle')}
          placeholder={t(`legal.placeholders.${activeSlug as typeof SLUG_KEYS[number]}`)}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div>
          <label className="mb-1.5 block text-sm font-medium">{t('legal.fields.content')}</label>
          <div className="min-h-[400px] rounded-lg border border-gray-200">
            <SimpleEditor
              key={`${activeSlug}-${activeLanguage}-${currentPage?.id || 'new'}`}
              content={currentPage?.content || ''}
              onChange={(content) => {
                const val = typeof content === 'string' ? content : JSON.stringify(content);
                setEditorContent(val);
              }}
              outputFormat="html"
              enableInsertMenu
              enableFormatMenu
              enableTableControls
              enableWordCount
              enableSlashCommands
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            color="primary"
            onClick={() => upsertMutation.mutate()}
            isLoading={upsertMutation.isPending}
            disabled={!hasChanges}
          >
            <PiFloppyDiskBold className="me-1.5 h-4 w-4" />
            {t('legal.actions.save')}
          </Button>
        </div>
      </div>
    </>
  );
}
