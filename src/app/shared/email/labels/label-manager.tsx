'use client';

import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Spinner } from '@heroui/react';
import { ActionIcon } from '@/components/ui/action-icon';
import { Badge } from '@/components/ui/badge';
import { Button, Input } from 'rizzui';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import {
  useEmailLabels,
  useCreateEmailLabel,
  useUpdateEmailLabel,
  useDeleteEmailLabel,
} from '@/hooks/api/use-email-labels';
import { TEmailLabel } from '@/data/api/email';
import { LabelDot } from './label-dot';
import { LabelForm, LabelFormValues } from './label-form';
import {
  PiX,
  PiPlus,
  PiPencilSimple,
  PiTrash,
  PiTag,
  PiWarningCircle,
  PiLock,
  PiMagnifyingGlass,
} from 'react-icons/pi';

interface LabelCardProps {
  label: TEmailLabel;
  onEdit: () => void;
  onDelete: () => void;
}

function LabelCard({ label, onEdit, onDelete }: LabelCardProps) {
  const t = useTranslations('email');

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-0 p-4 transition-shadow hover:shadow-sm"
    >
      <div className="flex items-center gap-3">
        <LabelDot color={label.color} size="lg" />
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-gray-900">{label.name}</h3>
            {label.is_system && (
              <Badge
                size="sm"
                variant="flat"
                className="bg-gray-100 text-gray-600"
              >
                <PiLock className="me-1 h-3 w-3" />
                {t('labels.system')}
              </Badge>
            )}
          </div>
          {label.email_count !== undefined && (
            <p className="text-sm text-gray-500">
              {label.email_count}{' '}
              {label.email_count === 1
                ? t('labels.emailSingular')
                : t('labels.emailPlural')}
            </p>
          )}
        </div>
      </div>

      {!label.is_system && (
        <div className="flex items-center gap-1">
          <ActionIcon
            variant="text"
            size="sm"
            onClick={onEdit}
            title={t('labels.edit')}
            className="text-gray-400 hover:text-gray-600"
          >
            <PiPencilSimple className="h-4 w-4" />
          </ActionIcon>
          <ActionIcon
            variant="text"
            size="sm"
            onClick={onDelete}
            title={t('labels.delete')}
            className="text-gray-400 hover:text-red-600"
          >
            <PiTrash className="h-4 w-4" />
          </ActionIcon>
        </div>
      )}
    </motion.div>
  );
}

export interface LabelManagerProps {
  /** The email account ID for creating labels */
  emailAccountId: string;
  /** Callback when modal is closed */
  onClose: () => void;
}

/**
 * LabelManager - Full labels management modal
 *
 * Features:
 * - List all labels with colored dots
 * - Edit label name and color
 * - Delete label with confirmation
 * - Create new label button
 * - Search/filter labels
 *
 * @example
 * openModal(<LabelManager onClose={closeModal} />, { size: 'lg' });
 */
export function LabelManager({ emailAccountId, onClose }: LabelManagerProps) {
  const t = useTranslations('email');
  const { openModal, closeModal } = useStackedModal();
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch labels
  const { data: labels, isLoading, error } = useEmailLabels();

  // Mutations
  const createLabel = useCreateEmailLabel();
  const updateLabel = useUpdateEmailLabel();
  const deleteLabel = useDeleteEmailLabel();

  // Filter labels by search query
  const filteredLabels =
    labels?.filter((label) =>
      label.name.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];

  // Separate system and custom labels
  const systemLabels = filteredLabels.filter((l) => l.is_system);
  const customLabels = filteredLabels.filter((l) => !l.is_system);

  const handleAddLabel = useCallback(() => {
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
          </p>
          {label.email_count !== undefined && label.email_count > 0 && (
            <p className="mt-2 text-sm text-gray-500">
              {t('labels.deleteEmailCount', { count: label.email_count })}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="outline" onClick={closeModal}>
              {t('common.cancel')}
            </Button>
            <Button
              color="danger"
              onClick={() => {
                deleteLabel.mutate(label.id, {
                  onSuccess: () => closeModal(),
                });
              }}
              isLoading={deleteLabel.isPending}
            >
              {t('labels.delete')}
            </Button>
          </div>
        </div>,
        { size: 'sm' }
      );
    },
    [openModal, closeModal, deleteLabel, t]
  );

  return (
    <div className="flex max-h-[80vh] flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <PiTag className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {t('labels.manageLabels')}
            </h2>
            <p className="text-sm text-gray-500">
              {t('labels.manageLabelsDescription')}
            </p>
          </div>
        </div>
        <ActionIcon
          variant="text"
          size="sm"
          onClick={onClose}
          title={t('common.close')}
          className="text-gray-500 hover:text-gray-700"
        >
          <PiX className="h-5 w-5" />
        </ActionIcon>
      </div>

      {/* Search and Add */}
      <div className="flex items-center gap-3 border-b border-gray-200 py-3">
        <div className="relative flex-1">
          <PiMagnifyingGlass className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder={t('labels.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button color="primary" onClick={handleAddLabel}>
          <PiPlus className="me-2 h-4 w-4" />
          {t('labels.newLabel')}
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto py-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Spinner color="primary" size="lg" variant="dots" />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-4 py-12">
            <PiWarningCircle className="h-12 w-12 text-red-500" />
            <p className="text-gray-500">{t('labels.loadError')}</p>
          </div>
        ) : filteredLabels.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <PiTag className="mb-4 h-16 w-16 text-gray-300" />
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              {searchQuery ? t('labels.noSearchResults') : t('labels.noLabels')}
            </h3>
            <p className="mb-6 text-center text-gray-500">
              {searchQuery
                ? t('labels.tryDifferentSearch')
                : t('labels.createFirstDescription')}
            </p>
            {!searchQuery && (
              <Button color="primary" onClick={handleAddLabel}>
                <PiPlus className="me-2 h-4 w-4" />
                {t('labels.createFirst')}
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Custom Labels */}
            {customLabels.length > 0 && (
              <div>
                <h3 className="mb-3 text-sm font-medium uppercase tracking-wide text-gray-500">
                  {t('labels.customLabels')}
                </h3>
                <div className="space-y-2">
                  <AnimatePresence>
                    {customLabels.map((label) => (
                      <LabelCard
                        key={label.id}
                        label={label}
                        onEdit={() => handleEditLabel(label)}
                        onDelete={() => handleDeleteLabel(label)}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {/* System Labels */}
            {systemLabels.length > 0 && (
              <div>
                <h3 className="mb-3 text-sm font-medium uppercase tracking-wide text-gray-500">
                  {t('labels.systemLabels')}
                </h3>
                <div className="space-y-2">
                  <AnimatePresence>
                    {systemLabels.map((label) => (
                      <LabelCard
                        key={label.id}
                        label={label}
                        onEdit={() => {}}
                        onDelete={() => {}}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={onClose}>
          {t('common.close')}
        </Button>
      </div>
    </div>
  );
}

export default LabelManager;
