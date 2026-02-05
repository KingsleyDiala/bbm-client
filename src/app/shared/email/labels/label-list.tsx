'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@heroui/react';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import {
  useEmailLabels,
  useDeleteEmailLabel,
  useCreateEmailLabel,
  useUpdateEmailLabel,
} from '@/hooks/api/use-email-labels';
import { TEmailLabel } from '@/data/api/email';
import { LabelDot } from './label-dot';
import { LabelForm, LabelFormValues } from './label-form';
import {
  PiPlus,
  PiDotsThreeVertical,
  PiPencilSimple,
  PiTrash,
  PiWarningCircle,
  PiSpinner,
  PiTag,
  PiCaretRight,
} from 'react-icons/pi';

export interface LabelListItemProps {
  label: TEmailLabel;
  isActive: boolean;
  onClick: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function LabelListItem({
  label,
  isActive,
  onClick,
  onEdit,
  onDelete,
}: LabelListItemProps) {
  const t = useTranslations('email');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen(false);
    onEdit();
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen(false);
    onDelete();
  };

  return (
    <div
      className={cn(
        'group flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors',
        isActive
          ? 'bg-gray-100 text-gray-900'
          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
      )}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onClick();
        }
      }}
    >
      <div className="flex items-center gap-3">
        <LabelDot color={label.color} size="md" />
        <span className="font-medium">{label.name}</span>
      </div>

      <div className="flex items-center gap-1">
        {label.email_count !== undefined && label.email_count > 0 && (
          <Badge
            size="sm"
            variant="flat"
            className="min-w-[24px] justify-center bg-gray-200 text-gray-700"
          >
            {label.email_count}
          </Badge>
        )}

        {/* Context menu for non-system labels */}
        {!label.is_system && (
          <Popover
            placement="bottom-end"
            isOpen={isMenuOpen}
            onOpenChange={setIsMenuOpen}
          >
            <PopoverTrigger>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMenuOpen(!isMenuOpen);
                }}
                className={cn(
                  'rounded p-1 opacity-0 transition-opacity hover:bg-gray-200 group-hover:opacity-100',
                  isMenuOpen && 'opacity-100'
                )}
                aria-label={t('labels.moreOptions')}
              >
                <PiDotsThreeVertical className="h-4 w-4 text-gray-500" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-36 rounded-lg border border-gray-200 bg-gray-0 p-1 shadow-lg">
              <button
                onClick={handleEdit}
                className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
              >
                <PiPencilSimple className="h-4 w-4" />
                {t('labels.edit')}
              </button>
              <button
                onClick={handleDelete}
                className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
              >
                <PiTrash className="h-4 w-4" />
                {t('labels.delete')}
              </button>
            </PopoverContent>
          </Popover>
        )}
      </div>
    </div>
  );
}

export interface LabelListProps {
  /** Currently active/selected label ID */
  activeLabel?: string;
  /** Callback when a label is selected */
  onLabelSelect?: (labelId: string) => void;
  /** Callback when all labels option is selected */
  onClearLabel?: () => void;
  /** Whether to show the add label button */
  showAddButton?: boolean;
  /** Additional class names */
  className?: string;
  /** Whether to show as a collapsible section */
  collapsible?: boolean;
  /** Initial collapsed state */
  defaultCollapsed?: boolean;
  /** Email account ID for creating labels */
  emailAccountId?: string;
}

/**
 * LabelList - Displays a list of email labels in the sidebar
 *
 * Features:
 * - Shows all labels with colored dots
 * - Click to filter emails by label
 * - Right-click or menu button for edit/delete
 * - "+" button to add new label
 *
 * @example
 * <LabelList
 *   activeLabel={selectedLabelId}
 *   onLabelSelect={(id) => filterByLabel(id)}
 *   onClearLabel={() => clearLabelFilter()}
 * />
 */
export function LabelList({
  activeLabel,
  onLabelSelect,
  onClearLabel,
  showAddButton = true,
  className,
  collapsible = true,
  defaultCollapsed = false,
  emailAccountId,
}: LabelListProps) {
  const t = useTranslations('email');
  const { openModal, closeModal } = useStackedModal();
  const [isExpanded, setIsExpanded] = useState(!defaultCollapsed);

  // Fetch labels
  const { data: labels, isLoading, error } = useEmailLabels();

  // Mutations
  const createLabel = useCreateEmailLabel();
  const updateLabel = useUpdateEmailLabel();
  const deleteLabel = useDeleteEmailLabel();

  const handleAddLabel = useCallback(() => {
    if (!emailAccountId) {
      console.warn('No email account ID provided for creating labels');
      return;
    }
    openModal(
      <div className="p-1">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          {t('labels.createLabel')}
        </h2>
        <LabelForm
          onSubmit={(values: LabelFormValues) => {
            createLabel.mutate(
              {
                email_account_id: emailAccountId,
                ...values,
              },
              {
                onSuccess: () => closeModal(),
              }
            );
          }}
          onCancel={closeModal}
          isSubmitting={createLabel.isPending}
          submitLabel={t('common.create')}
        />
      </div>,
      { size: 'sm' }
    );
  }, [openModal, closeModal, createLabel, t, emailAccountId]);

  const handleEditLabel = useCallback(
    (label: TEmailLabel) => {
      openModal(
        <div className="p-1">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            {t('labels.editLabel')}
          </h2>
          <LabelForm
            initialValues={{
              name: label.name,
              color: label.color,
            }}
            onSubmit={(values: LabelFormValues) => {
              updateLabel.mutate(
                { id: label.id, data: values },
                {
                  onSuccess: () => closeModal(),
                }
              );
            }}
            onCancel={closeModal}
            isSubmitting={updateLabel.isPending}
            submitLabel={t('labels.save')}
          />
        </div>,
        { size: 'sm' }
      );
    },
    [openModal, closeModal, updateLabel, t]
  );

  const handleDeleteLabel = useCallback(
    (label: TEmailLabel) => {
      openModal(
        <div className="p-1">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
              <PiWarningCircle className="h-6 w-6 text-red-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              {t('labels.deleteConfirmTitle')}
            </h2>
          </div>
          <p className="text-gray-600">
            {t('labels.deleteConfirmMessage', { name: label.name })}
            {label.email_count !== undefined && label.email_count > 0 && (
              <span className="mt-2 block text-sm text-gray-500">
                {t('labels.deleteEmailCount', { count: label.email_count })}
              </span>
            )}
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={closeModal}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              {t('common.cancel')}
            </button>
            <button
              onClick={() => {
                deleteLabel.mutate(label.id, {
                  onSuccess: () => {
                    closeModal();
                    // If deleted label was active, clear filter
                    if (activeLabel === label.id) {
                      onClearLabel?.();
                    }
                  },
                });
              }}
              disabled={deleteLabel.isPending}
              className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-gray-0 hover:bg-red-700 disabled:opacity-50"
            >
              {deleteLabel.isPending && (
                <PiSpinner className="h-4 w-4 animate-spin" />
              )}
              {t('labels.delete')}
            </button>
          </div>
        </div>,
        { size: 'sm' }
      );
    },
    [openModal, closeModal, deleteLabel, activeLabel, onClearLabel, t]
  );

  // Loading state
  if (isLoading) {
    return (
      <div className={cn('space-y-1', className)}>
        {collapsible && (
          <div className="mb-2 flex items-center gap-1 px-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
            <PiSpinner className="h-3 w-3 animate-spin" />
            <span>{t('sidebar.labels')}</span>
          </div>
        )}
        <div className="space-y-2 px-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-gray-200" />
              <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className={cn('px-3 py-2 text-sm text-red-500', className)}>
        {t('labels.loadError')}
      </div>
    );
  }

  const displayLabels = labels || [];

  return (
    <div className={cn('space-y-1', className)}>
      {/* Section Header */}
      {collapsible && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="mb-2 flex w-full items-center gap-1 px-2 text-xs font-semibold uppercase tracking-wider text-gray-500 hover:text-gray-700"
        >
          <PiCaretRight
            className={cn(
              'h-3 w-3 transition-transform',
              isExpanded && 'rotate-90'
            )}
          />
          <span>{t('sidebar.labels')}</span>
          {showAddButton && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleAddLabel();
              }}
              className="ml-auto rounded p-0.5 hover:bg-gray-200"
              title={t('sidebar.addLabel')}
            >
              <PiPlus className="h-3 w-3" />
            </button>
          )}
        </button>
      )}

      {/* Labels */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-1 overflow-hidden"
          >
            {displayLabels.length > 0 ? (
              displayLabels.map((label) => (
                <LabelListItem
                  key={label.id}
                  label={label}
                  isActive={activeLabel === label.id}
                  onClick={() => onLabelSelect?.(label.id)}
                  onEdit={() => handleEditLabel(label)}
                  onDelete={() => handleDeleteLabel(label)}
                />
              ))
            ) : (
              <div className="flex flex-col items-center gap-2 px-3 py-4 text-center">
                <PiTag className="h-6 w-6 text-gray-300" />
                <p className="text-sm text-gray-500">{t('labels.noLabels')}</p>
                {showAddButton && (
                  <button
                    onClick={handleAddLabel}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    {t('labels.createFirst')}
                  </button>
                )}
              </div>
            )}

            {/* Add Label Button (at bottom) */}
            {showAddButton && displayLabels.length > 0 && (
              <button
                onClick={handleAddLabel}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
              >
                <PiTag className="h-4 w-4" />
                <span>{t('sidebar.addLabel')}</span>
                <PiPlus className="ml-auto h-3 w-3" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default LabelList;
