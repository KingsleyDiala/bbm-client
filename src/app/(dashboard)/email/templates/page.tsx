'use client';

import { useState, useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useSetAtom } from 'jotai';
import { motion } from 'framer-motion';
import { selectedEmailTemplateAtom } from '@/store/email-template-atom';
import { Spinner } from '@heroui/react';
import cn from '@/utils/class-names';
import { routes } from '@/config/routes';
import { ActionIcon } from '@/components/ui/action-icon';
import { Badge } from '@/components/ui/badge';
import { Button, Input } from 'rizzui';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import {
  useEmailTemplates,
  useDeleteEmailTemplate,
} from '@/hooks/api/use-email-templates';
import { TEmailTemplate } from '@/data/api/email';
import { TemplateFormModal } from '@/app/shared/email/templates/template-form-modal';
import { DeleteTemplateModal } from '@/app/shared/email/templates/delete-template-modal';
import {
  PiArrowLeft,
  PiPlus,
  PiPencil,
  PiTrash,
  PiFileText,
  PiWarningCircle,
  PiMagnifyingGlass,
} from 'react-icons/pi';

// Category color mapping
const categoryColors: Record<string, { bg: string; text: string }> = {
  general: { bg: 'bg-blue-100', text: 'text-blue-700' },
  invoices: { bg: 'bg-green-100', text: 'text-green-700' },
  reminders: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  notifications: { bg: 'bg-purple-100', text: 'text-purple-700' },
};

interface TemplateCardProps {
  template: TEmailTemplate;
  onEdit: () => void;
  onDelete: () => void;
  onSelect?: () => void;
  isSelectionMode?: boolean;
}

function TemplateCard({
  template,
  onEdit,
  onDelete,
  onSelect,
  isSelectionMode,
}: TemplateCardProps) {
  const t = useTranslations('email');
  const categoryStyle =
    categoryColors[template.category || 'general'] || categoryColors.general;

  // Get preview text from body
  const previewText = useMemo(() => {
    if (!template.body_html && !template.body_text) return '';
    const text =
      template.body_text || template.body_html?.replace(/<[^>]*>/g, '') || '';
    return text.length > 100 ? text.substring(0, 100) + '...' : text;
  }, [template.body_html, template.body_text]);

  return (
    <div
      className={cn(
        'rounded-lg border border-gray-200 bg-gray-0 p-4 transition-shadow',
        isSelectionMode
          ? 'cursor-pointer hover:border-primary hover:shadow-md'
          : 'hover:shadow-md'
      )}
      onClick={isSelectionMode ? onSelect : undefined}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-gray-900">{template.name}</h3>
            <Badge
              size="sm"
              variant="flat"
              className={cn(categoryStyle.bg, categoryStyle.text)}
            >
              {t(`templates.categories.${template.category || 'general'}`)}
            </Badge>
          </div>
          <p className="mt-1 text-sm font-medium text-gray-700">
            {template.subject}
          </p>
          {previewText && (
            <p className="mt-2 text-sm text-gray-500">{previewText}</p>
          )}
        </div>

        {isSelectionMode ? (
          <Button
            color="primary"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onSelect?.();
            }}
          >
            {t('templates.useTemplate')}
          </Button>
        ) : (
          <div className="flex items-center gap-1">
            <ActionIcon
              variant="text"
              size="sm"
              onClick={onEdit}
              title={t('templates.editTemplate')}
              className="text-gray-400 hover:text-gray-600"
            >
              <PiPencil className="h-4 w-4" />
            </ActionIcon>
            <ActionIcon
              variant="text"
              size="sm"
              onClick={onDelete}
              title={t('templates.deleteTemplate')}
              className="text-gray-400 hover:text-red-600"
            >
              <PiTrash className="h-4 w-4" />
            </ActionIcon>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Email Templates Page
 *
 * Allows users to:
 * - View all email templates
 * - Search and filter templates by category
 * - Create new templates
 * - Edit existing templates
 * - Delete templates
 */
export default function EmailTemplatesPage() {
  const router = useRouter();
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const { openModal, closeModal } = useStackedModal();
  const setSelectedTemplate = useSetAtom(selectedEmailTemplateAtom);

  // Check if in selection mode (coming from compose)
  const searchParams = useSearchParams();
  const isSelectionMode = searchParams.get('mode') === 'select';

  // State for filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Fetch templates
  const {
    data: templates,
    isLoading,
    error,
  } = useEmailTemplates(
    selectedCategory ? { category: selectedCategory } : undefined
  );

  // Mutations
  const deleteTemplate = useDeleteEmailTemplate();

  // Filter templates based on search query
  const filteredTemplates = useMemo(() => {
    if (!templates) return [];
    if (!searchQuery.trim()) return templates;

    const query = searchQuery.toLowerCase();
    return templates.filter(
      (template) =>
        template.name.toLowerCase().includes(query) ||
        template.subject.toLowerCase().includes(query) ||
        template.body_text?.toLowerCase().includes(query) ||
        template.body_html?.toLowerCase().includes(query)
    );
  }, [templates, searchQuery]);

  // Group templates by category for count display
  const categoryCounts = useMemo(() => {
    if (!templates) return { all: 0 };
    const counts: Record<string, number> = { all: templates.length };
    templates.forEach((template) => {
      const category = template.category || 'general';
      counts[category] = (counts[category] || 0) + 1;
    });
    return counts;
  }, [templates]);

  // Handle template selection (when in selection mode)
  const handleSelectTemplate = useCallback(
    (template: TEmailTemplate) => {
      // Store selected template in Jotai atom for compose form to pick up
      setSelectedTemplate({
        id: template.id,
        name: template.name,
        subject: template.subject,
        body_html: template.body_html,
      });
      // Navigate back to compose
      router.push(routes.email.compose);
    },
    [router, setSelectedTemplate]
  );

  const handleAddTemplate = useCallback(() => {
    openModal(<TemplateFormModal onClose={closeModal} />, { size: '4xl' });
  }, [openModal, closeModal]);

  const handleEditTemplate = useCallback(
    (template: TEmailTemplate) => {
      openModal(
        <TemplateFormModal template={template} onClose={closeModal} />,
        { size: '4xl' }
      );
    },
    [openModal, closeModal]
  );

  const handleDeleteTemplate = useCallback(
    (template: TEmailTemplate) => {
      openModal(
        <DeleteTemplateModal
          templateName={template.name}
          onConfirm={async () => {
            await new Promise<void>((resolve, reject) => {
              deleteTemplate.mutate(template.id, {
                onSuccess: () => {
                  closeModal();
                  resolve();
                },
                onError: (error) => {
                  reject(error);
                },
              });
            });
          }}
          onClose={closeModal}
        />,
        { size: 'md' }
      );
    },
    [openModal, closeModal, deleteTemplate]
  );

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-180px)] items-center justify-center">
        <Spinner color="primary" size="lg" variant="dots" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[calc(100vh-180px)] flex-col items-center justify-center gap-4">
        <PiWarningCircle className="h-12 w-12 text-red-500" />
        <p className="text-gray-500">{t('errors.loadFailed')}</p>
        <Button
          onClick={() => router.push(routes.email.home)}
          variant="outline"
        >
          {tCommon('back')}
        </Button>
      </div>
    );
  }

  const categories = ['general', 'invoices', 'reminders', 'notifications'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="min-h-[calc(100vh-180px)] rounded-lg border border-gray-200 bg-gray-0"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <ActionIcon
            variant="text"
            size="sm"
            onClick={() =>
              router.push(
                isSelectionMode ? routes.email.compose : routes.email.home
              )
            }
            className="text-gray-600 hover:text-gray-900"
          >
            <PiArrowLeft className="h-5 w-5" />
          </ActionIcon>
          <h1 className="text-xl font-semibold text-gray-900">
            {isSelectionMode
              ? t('templates.selectTemplate')
              : t('templates.title')}
          </h1>
        </div>
        {!isSelectionMode && (
          <Button color="primary" onClick={handleAddTemplate}>
            <PiPlus className="me-2 h-4 w-4" />
            {t('templates.addTemplate')}
          </Button>
        )}
      </div>

      {/* Search and Filter Bar */}
      <div className="border-b border-gray-200 px-6 py-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Search */}
          <div className="relative w-full sm:w-80">
            <PiMagnifyingGlass className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              color="primary"
              placeholder={t('templates.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={selectedCategory === null ? 'solid' : 'outline'}
              color={selectedCategory === null ? 'primary' : 'DEFAULT'}
              onClick={() => setSelectedCategory(null)}
            >
              {t('templates.allCount', { count: categoryCounts.all })}
            </Button>
            {categories.map((category) => (
              <Button
                key={category}
                size="sm"
                variant={selectedCategory === category ? 'solid' : 'outline'}
                color={selectedCategory === category ? 'primary' : 'DEFAULT'}
                onClick={() =>
                  setSelectedCategory(
                    selectedCategory === category ? null : category
                  )
                }
              >
                {t(`templates.categories.${category}`)}
                {categoryCounts[category]
                  ? ` (${categoryCounts[category]})`
                  : ''}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Templates List */}
      <div className="p-6">
        {filteredTemplates && filteredTemplates.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onEdit={() => handleEditTemplate(template)}
                onDelete={() => handleDeleteTemplate(template)}
                onSelect={() => handleSelectTemplate(template)}
                isSelectionMode={isSelectionMode}
              />
            ))}
          </div>
        ) : templates && templates.length > 0 ? (
          // Has templates but filter shows none
          <div className="flex flex-col items-center justify-center py-16">
            <PiMagnifyingGlass className="mb-4 h-16 w-16 text-gray-300" />
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              {t('templates.noFound')}
            </h3>
            <p className="mb-6 text-center text-gray-500">
              {t('templates.searchPlaceholder')}
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory(null);
              }}
            >
              {tCommon('clearFilters')}
            </Button>
          </div>
        ) : (
          // No templates at all
          <div className="flex flex-col items-center justify-center py-16">
            <PiFileText className="mb-4 h-16 w-16 text-gray-300" />
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              {t('templates.noTemplates')}
            </h3>
            <p className="mb-6 text-center text-gray-500">
              {t('templates.addTemplate')}
            </p>
            <Button color="primary" onClick={handleAddTemplate}>
              <PiPlus className="me-2 h-4 w-4" />
              {t('templates.addTemplate')}
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
