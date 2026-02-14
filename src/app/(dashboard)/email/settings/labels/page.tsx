'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Spinner } from '@heroui/react';
import cn from '@/utils/class-names';
import { routes } from '@/config/routes';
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
import { useEmailAccounts } from '@/hooks/api/use-email-accounts';
import { TEmailLabel } from '@/data/api/email';
import {
  PiArrowLeft,
  PiPlus,
  PiPencil,
  PiTrash,
  PiTag,
  PiWarningCircle,
  PiLock,
} from 'react-icons/pi';

// Predefined color options
const colorOptions = [
  { value: 'bg-red-500', label: 'Rot' },
  { value: 'bg-orange-500', label: 'Orange' },
  { value: 'bg-yellow-500', label: 'Gelb' },
  { value: 'bg-green-500', label: 'Grun' },
  { value: 'bg-teal-500', label: 'Turkis' },
  { value: 'bg-blue-500', label: 'Blau' },
  { value: 'bg-indigo-500', label: 'Indigo' },
  { value: 'bg-purple-500', label: 'Lila' },
  { value: 'bg-pink-500', label: 'Rosa' },
  { value: 'bg-gray-500', label: 'Grau' },
];

// Label form schema
const labelSchema = z.object({
  name: z.string().min(1, 'Name ist erforderlich').max(50, 'Name zu lang'),
  color: z.string().optional(),
});

type LabelFormData = z.infer<typeof labelSchema>;

interface LabelFormProps {
  initialData?: LabelFormData;
  onSubmit: (data: LabelFormData) => void;
  onCancel: () => void;
  isSubmitting: boolean;
  submitLabel: string;
}

function LabelForm({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting,
  submitLabel,
}: LabelFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<LabelFormData>({
    resolver: zodResolver(labelSchema),
    defaultValues: initialData || {
      name: '',
      color: 'bg-blue-500',
    },
  });

  const selectedColor = watch('color');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          Name
        </label>
        <Input
          color="primary"
          {...register('name')}
          placeholder="z.B. Arbeit, Wichtig, Privat"
          error={errors.name?.message}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          Farbe
        </label>
        <div className="flex flex-wrap gap-2">
          {colorOptions.map((color) => (
            <button
              key={color.value}
              type="button"
              onClick={() => setValue('color', color.value)}
              className={cn(
                'h-8 w-8 rounded-full transition-all',
                color.value,
                selectedColor === color.value
                  ? 'ring-2 ring-primary ring-offset-2'
                  : 'hover:scale-110'
              )}
              title={color.label}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Abbrechen
        </Button>
        <Button color="primary" type="submit" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

interface LabelCardProps {
  label: TEmailLabel;
  onEdit: () => void;
  onDelete: () => void;
}

function LabelCard({ label, onEdit, onDelete }: LabelCardProps) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-0 p-4">
      <div className="flex items-center gap-3">
        <div
          className={cn('h-4 w-4 rounded-full', label.color || 'bg-gray-500')}
        />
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
                System
              </Badge>
            )}
          </div>
          {label.email_count !== undefined && (
            <p className="text-sm text-gray-500">
              {label.email_count}{' '}
              {label.email_count === 1 ? 'E-Mail' : 'E-Mails'}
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
            title="Bearbeiten"
            className="text-gray-400 hover:text-gray-600"
          >
            <PiPencil className="h-4 w-4" />
          </ActionIcon>
          <ActionIcon
            variant="text"
            size="sm"
            onClick={onDelete}
            title="Loschen"
            className="text-gray-400 hover:text-red-600"
          >
            <PiTrash className="h-4 w-4" />
          </ActionIcon>
        </div>
      )}
    </div>
  );
}

/**
 * Email Labels Settings Page
 *
 * Allows users to:
 * - View all email labels
 * - Create new labels with custom colors
 * - Edit existing labels
 * - Delete labels (except system labels)
 */
export default function EmailLabelsSettingsPage() {
  const router = useRouter();
  const { openModal, closeModal } = useStackedModal();

  // Fetch email accounts to get the default account ID
  const { data: accounts } = useEmailAccounts();
  const defaultEmailAccountId = accounts?.[0]?.id;

  // Fetch labels
  const { data: labels, isLoading, error } = useEmailLabels();

  // Mutations
  const createLabel = useCreateEmailLabel();
  const updateLabel = useUpdateEmailLabel();
  const deleteLabel = useDeleteEmailLabel();

  const handleAddLabel = useCallback(() => {
    if (!defaultEmailAccountId) {
      console.warn('No email account available for creating labels');
      return;
    }
    openModal(
      <div>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          Neues Label erstellen
        </h2>
        <LabelForm
          onSubmit={(data) => {
            createLabel.mutate(
              {
                email_account_id: defaultEmailAccountId,
                ...data,
              },
              {
                onSuccess: () => closeModal(),
              }
            );
          }}
          onCancel={closeModal}
          isSubmitting={createLabel.isPending}
          submitLabel="Erstellen"
        />
      </div>,
      { size: 'sm' }
    );
  }, [openModal, closeModal, createLabel, defaultEmailAccountId]);

  const handleEditLabel = useCallback(
    (label: TEmailLabel) => {
      openModal(
        <div>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Label bearbeiten
          </h2>
          <LabelForm
            initialData={{
              name: label.name,
              color: label.color,
            }}
            onSubmit={(data) => {
              updateLabel.mutate(
                { id: label.id, data },
                {
                  onSuccess: () => closeModal(),
                }
              );
            }}
            onCancel={closeModal}
            isSubmitting={updateLabel.isPending}
            submitLabel="Speichern"
          />
        </div>,
        { size: 'sm' }
      );
    },
    [openModal, closeModal, updateLabel]
  );

  const handleDeleteLabel = useCallback(
    (label: TEmailLabel) => {
      openModal(
        <div>
          <h2 className="mb-4 text-lg font-semibold text-red-600">
            Label loschen?
          </h2>
          <p className="text-gray-600">
            Mochten Sie das Label <strong>{label.name}</strong> wirklich
            loschen?
            {label.email_count !== undefined && label.email_count > 0 && (
              <>
                {' '}
                Das Label wird von {label.email_count}{' '}
                {label.email_count === 1 ? 'E-Mail' : 'E-Mails'} entfernt.
              </>
            )}
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="outline" onClick={closeModal}>
              Abbrechen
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
              Loschen
            </Button>
          </div>
        </div>,
        { size: 'sm' }
      );
    },
    [openModal, closeModal, deleteLabel]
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
        <p className="text-gray-500">Fehler beim Laden der Labels</p>
        <Button
          onClick={() => router.push(routes.email.settings)}
          variant="outline"
        >
          Zuruck
        </Button>
      </div>
    );
  }

  // Separate system and custom labels
  const systemLabels = labels?.filter((l) => l.is_system) || [];
  const customLabels = labels?.filter((l) => !l.is_system) || [];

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
            onClick={() => router.push(routes.email.settings)}
            className="text-gray-600 hover:text-gray-900"
          >
            <PiArrowLeft className="h-5 w-5" />
          </ActionIcon>
          <h1 className="text-xl font-semibold text-gray-900">E-Mail-Labels</h1>
        </div>
        <Button color="primary" onClick={handleAddLabel}>
          <PiPlus className="me-2 h-4 w-4" />
          Neues Label
        </Button>
      </div>

      {/* Labels List */}
      <div className="p-6">
        {labels && labels.length > 0 ? (
          <div className="space-y-6">
            {/* Custom Labels */}
            {customLabels.length > 0 && (
              <div>
                <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-gray-500">
                  Eigene Labels
                </h2>
                <div className="space-y-2">
                  {customLabels.map((label) => (
                    <LabelCard
                      key={label.id}
                      label={label}
                      onEdit={() => handleEditLabel(label)}
                      onDelete={() => handleDeleteLabel(label)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* System Labels */}
            {systemLabels.length > 0 && (
              <div>
                <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-gray-500">
                  System-Labels
                </h2>
                <div className="space-y-2">
                  {systemLabels.map((label) => (
                    <LabelCard
                      key={label.id}
                      label={label}
                      onEdit={() => {}}
                      onDelete={() => {}}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16">
            <PiTag className="mb-4 h-16 w-16 text-gray-300" />
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              Keine Labels
            </h3>
            <p className="mb-6 text-center text-gray-500">
              Erstellen Sie Labels, um Ihre E-Mails zu organisieren.
            </p>
            <Button color="primary" onClick={handleAddLabel}>
              <PiPlus className="me-2 h-4 w-4" />
              Erstes Label erstellen
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
