'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import {
  PiFileText,
  PiMagnifyingGlass,
  PiX,
  PiCaretDown,
  PiFolder,
  PiStar,
  PiStarFill,
} from 'react-icons/pi';
import cn from '@/utils/class-names';
import { Popover } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';

/**
 * Email template type
 */
export interface EmailTemplate {
  id: string;
  name: string;
  subject?: string;
  body: string;
  category: string;
  isFavorite?: boolean;
  /** Preview text (first few words of body) */
  preview?: string;
}

/**
 * Template category type
 */
export interface TemplateCategory {
  id: string;
  name: string;
  count: number;
}

interface TemplateSelectorProps {
  /** Available templates */
  templates: EmailTemplate[];
  /** Available categories */
  categories?: TemplateCategory[];
  /** Callback when template is selected */
  onSelect: (template: EmailTemplate) => void;
  /** Loading state */
  isLoading?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** CSS class name */
  className?: string;
  /** Button variant */
  variant?: 'button' | 'icon';
  /** Callback to toggle favorite */
  onToggleFavorite?: (templateId: string) => void;
}

/**
 * Template item component
 */
function TemplateItem({
  template,
  onSelect,
  onToggleFavorite,
  isHighlighted,
  addFavoriteLabel,
  removeFavoriteLabel,
}: {
  template: EmailTemplate;
  onSelect: () => void;
  onToggleFavorite?: () => void;
  isHighlighted: boolean;
  addFavoriteLabel: string;
  removeFavoriteLabel: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      className={cn(
        'group flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
        isHighlighted ? 'bg-primary/10' : 'hover:bg-gray-100'
      )}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.15 }}
    >
      {/* Icon */}
      <div
        className={cn(
          'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg',
          'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
        )}
      >
        <PiFileText className="h-5 w-5" />
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium text-gray-900">
            {template.name}
          </span>
          {template.isFavorite && (
            <PiStarFill className="h-3.5 w-3.5 flex-shrink-0 text-yellow-500" />
          )}
        </div>
        {template.subject && (
          <div className="truncate text-sm text-gray-600">
            {template.subject}
          </div>
        )}
        {template.preview && (
          <div className="mt-0.5 truncate text-xs text-gray-400">
            {template.preview}
          </div>
        )}
      </div>

      {/* Favorite toggle */}
      {onToggleFavorite && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          className={cn(
            'flex-shrink-0 rounded-md p-1.5 opacity-0 transition-opacity group-hover:opacity-100',
            template.isFavorite
              ? 'text-yellow-500 hover:bg-yellow-50'
              : 'text-gray-400 hover:bg-gray-200 hover:text-gray-600'
          )}
          title={template.isFavorite ? removeFavoriteLabel : addFavoriteLabel}
        >
          {template.isFavorite ? (
            <PiStarFill className="h-4 w-4" />
          ) : (
            <PiStar className="h-4 w-4" />
          )}
        </button>
      )}
    </motion.button>
  );
}

/**
 * Template selector content
 */
function TemplateSelectorContent({
  templates,
  categories = [],
  onSelect,
  onToggleFavorite,
  isLoading = false,
}: {
  templates: EmailTemplate[];
  categories?: TemplateCategory[];
  onSelect: (template: EmailTemplate) => void;
  onToggleFavorite?: (templateId: string) => void;
  isLoading?: boolean;
}) {
  const t = useTranslations('email');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  // Filter templates
  const filteredTemplates = useMemo(() => {
    let result = templates;

    // Filter by category
    if (selectedCategory) {
      result = result.filter((tmpl) => tmpl.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (tmpl) =>
          tmpl.name.toLowerCase().includes(query) ||
          (tmpl.subject && tmpl.subject.toLowerCase().includes(query)) ||
          (tmpl.preview && tmpl.preview.toLowerCase().includes(query))
      );
    }

    // Sort favorites first
    return result.sort((a, b) => {
      if (a.isFavorite && !b.isFavorite) return -1;
      if (!a.isFavorite && b.isFavorite) return 1;
      return 0;
    });
  }, [templates, selectedCategory, searchQuery]);

  // Build categories with counts
  const allCategories = useMemo(() => {
    if (categories.length > 0) return categories;

    // Build from templates
    const categoryMap = new Map<string, number>();
    templates.forEach((tmpl) => {
      categoryMap.set(tmpl.category, (categoryMap.get(tmpl.category) || 0) + 1);
    });

    return Array.from(categoryMap.entries()).map(([id, count]) => ({
      id,
      name: id,
      count,
    }));
  }, [templates, categories]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < filteredTemplates.length - 1 ? prev + 1 : prev
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : -1));
      } else if (e.key === 'Enter' && highlightedIndex >= 0) {
        e.preventDefault();
        const template = filteredTemplates[highlightedIndex];
        if (template) {
          onSelect(template);
        }
      }
    },
    [filteredTemplates, highlightedIndex, onSelect]
  );

  return (
    <div className="w-96" onKeyDown={handleKeyDown}>
      {/* Search */}
      <div className="relative mb-3">
        <PiMagnifyingGlass className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setHighlightedIndex(-1);
          }}
          placeholder={t('templates.searchPlaceholder')}
          className={cn(
            'w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-8 text-sm',
            'focus:border-primary focus:bg-gray-0 focus:outline-none focus:ring-1 focus:ring-primary/30'
          )}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
          >
            <PiX className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Category tabs */}
      {allCategories.length > 1 && (
        <div className="mb-3 flex gap-1 overflow-x-auto border-b border-gray-200 pb-2">
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className={cn(
              'flex-shrink-0 rounded-md px-3 py-1.5 text-sm transition-colors',
              selectedCategory === null
                ? 'bg-primary/10 font-medium text-primary'
                : 'text-gray-600 hover:bg-gray-100'
            )}
          >
            {t('templates.allCount', { count: templates.length })}
          </button>
          {allCategories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setSelectedCategory(category.id)}
              className={cn(
                'flex-shrink-0 rounded-md px-3 py-1.5 text-sm transition-colors',
                selectedCategory === category.id
                  ? 'bg-primary/10 font-medium text-primary'
                  : 'text-gray-600 hover:bg-gray-100'
              )}
            >
              {category.name} ({category.count})
            </button>
          ))}
        </div>
      )}

      {/* Template list */}
      <div className="max-h-80 overflow-y-auto">
        {isLoading ? (
          <div className="py-8 text-center text-sm text-gray-500">
            {t('templates.loading')}
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="py-8 text-center">
            <PiFolder className="mx-auto mb-2 h-10 w-10 text-gray-300" />
            <div className="text-sm text-gray-500">
              {searchQuery
                ? t('templates.noFound')
                : t('templates.noTemplates')}
            </div>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            <div className="space-y-1">
              {filteredTemplates.map((template, index) => (
                <TemplateItem
                  key={template.id}
                  template={template}
                  onSelect={() => onSelect(template)}
                  onToggleFavorite={
                    onToggleFavorite
                      ? () => onToggleFavorite(template.id)
                      : undefined
                  }
                  isHighlighted={index === highlightedIndex}
                  addFavoriteLabel={t('templates.addFavorite')}
                  removeFavoriteLabel={t('templates.removeFavorite')}
                />
              ))}
            </div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

/**
 * TemplateSelector - Dropdown to select and insert email templates
 */
export function TemplateSelector({
  templates,
  categories,
  onSelect,
  isLoading = false,
  disabled = false,
  className,
  variant = 'button',
  onToggleFavorite,
}: TemplateSelectorProps) {
  const t = useTranslations('email.compose');
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = useCallback(
    (template: EmailTemplate) => {
      onSelect(template);
      setIsOpen(false);
    },
    [onSelect]
  );

  return (
    <div className={cn('relative', className)}>
      <Popover
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        placement="top-start"
        content={() => (
          <TemplateSelectorContent
            templates={templates}
            categories={categories}
            onSelect={handleSelect}
            onToggleFavorite={onToggleFavorite}
            isLoading={isLoading}
          />
        )}
        className="z-50 p-4"
      >
        {variant === 'icon' ? (
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            disabled={disabled}
            className={cn(
              'flex items-center justify-center rounded-md p-1.5 text-gray-500 transition-colors',
              'hover:bg-gray-100 hover:text-gray-700',
              disabled && 'cursor-not-allowed opacity-50'
            )}
            title={t('insertTemplate')}
          >
            <PiFileText className="h-4 w-4" />
          </button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsOpen(!isOpen)}
            disabled={disabled}
            className="gap-1.5"
          >
            <PiFileText className="h-4 w-4" />
            <span>{t('insertTemplate')}</span>
            <PiCaretDown
              className={cn(
                'h-3.5 w-3.5 transition-transform',
                isOpen && 'rotate-180'
              )}
            />
          </Button>
        )}
      </Popover>
    </div>
  );
}

export default TemplateSelector;
