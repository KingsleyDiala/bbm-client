'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  PiXBold,
  PiPencil,
  PiTrash,
  PiPlus,
  PiCheck,
  PiX,
} from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ActionIcon } from '@/components/ui/action-icon';
import { Title } from '@/components/ui/text';
import { Loader } from '@/components/ui/loader';
import { Empty } from '@/components/ui/empty';
import {
  useContactTags,
  useCreateTag,
  useUpdateTag,
  useDeleteTag,
} from '@/hooks/api/use-contacts';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import type { Control, FieldErrors } from 'react-hook-form';
import type { TContactTag } from '@/data/api/helper/fahrschule/contact';
import cn from '@/utils/class-names';

// Predefined color palette for tags
const TAG_COLORS = [
  '#4CAF50', // Green
  '#2196F3', // Blue
  '#FF9800', // Orange
  '#9C27B0', // Purple
  '#F44336', // Red
  '#00BCD4', // Cyan
  '#795548', // Brown
  '#607D8B', // Blue Grey
  '#E91E63', // Pink
  '#3F51B5', // Indigo
];

// Form validation schema factory
const createTagFormSchema = (t: (key: string) => string) =>
  z.object({
    name: z.string().min(1, t('validation.tagNameRequired')).max(50),
    color: z.string().min(1, t('validation.tagColorRequired')),
  });

type TagFormValues = z.infer<ReturnType<typeof createTagFormSchema>>;

export default function TagManagementModal() {
  const t = useTranslations('contacts');
  const commonT = useTranslations('common');
  const { closeModal } = useStackedModal();
  const showConfirmation = useConfirmationModal();

  // Memoized schema with translations
  const tagFormSchema = createTagFormSchema(t);

  // State
  const [editingTagId, setEditingTagId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Queries & Mutations
  const { data: tags, isLoading } = useContactTags();
  const createTagMutation = useCreateTag();
  const updateTagMutation = useUpdateTag();
  const deleteTagMutation = useDeleteTag();

  // Form
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TagFormValues>({
    resolver: zodResolver(tagFormSchema),
    defaultValues: {
      name: '',
      color: TAG_COLORS[0],
    },
  });

  const selectedColor = watch('color');

  // Handlers
  const handleStartCreate = () => {
    reset({ name: '', color: TAG_COLORS[0] });
    setEditingTagId(null);
    setIsCreating(true);
  };

  const handleStartEdit = (tag: TContactTag) => {
    reset({ name: tag.name, color: tag.color });
    setIsCreating(false);
    setEditingTagId(tag.id);
  };

  const handleCancel = () => {
    setIsCreating(false);
    setEditingTagId(null);
    reset({ name: '', color: TAG_COLORS[0] });
  };

  const handleSave = async (data: TagFormValues) => {
    try {
      if (isCreating) {
        await createTagMutation.mutateAsync(data);
      } else if (editingTagId) {
        await updateTagMutation.mutateAsync({ id: editingTagId, data });
      }
      handleCancel();
    } catch {
      // Error handled by hooks
    }
  };

  const handleDelete = (tagId: string) => {
    showConfirmation({
      title: t('tags.deleteTag'),
      description: t('confirmDelete.warning'),
      confirmLabel: t('confirmDelete.confirm'),
      confirmColor: 'danger',
      onConfirm: async () => {
        try {
          await deleteTagMutation.mutateAsync(tagId);
        } catch {
          // Error handled by hooks
        }
      },
    });
  };

  const isSubmitting =
    createTagMutation.isPending || updateTagMutation.isPending;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-gray-200 pb-4">
        <Title as="h4" className="font-semibold">
          {t('tags.title')}
        </Title>
        <ActionIcon size="sm" variant="text" onClick={closeModal}>
          <PiXBold className="h-auto w-5" />
        </ActionIcon>
      </div>

      {/* Content */}
      <div className="min-h-0 flex-1 overflow-y-auto py-4">
        {isLoading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader size="lg" />
          </div>
        ) : (
          <div className="space-y-3">
            {/* Create Form (shown at top when creating) */}
            {isCreating && (
              <TagEditRow
                control={control}
                errors={errors}
                selectedColor={selectedColor}
                onSelectColor={(color) => setValue('color', color)}
                onSave={handleSubmit(handleSave)}
                onCancel={handleCancel}
                isSubmitting={isSubmitting}
                t={t}
              />
            )}

            {/* Existing Tags */}
            {tags && tags.length > 0 ? (
              tags.map((tag) =>
                editingTagId === tag.id ? (
                  <TagEditRow
                    key={tag.id}
                    control={control}
                    errors={errors}
                    selectedColor={selectedColor}
                    onSelectColor={(color) => setValue('color', color)}
                    onSave={handleSubmit(handleSave)}
                    onCancel={handleCancel}
                    isSubmitting={isSubmitting}
                    t={t}
                  />
                ) : (
                  <TagRow
                    key={tag.id}
                    tag={tag}
                    onEdit={() => handleStartEdit(tag)}
                    onDelete={() => handleDelete(tag.id)}
                    isDeleting={deleteTagMutation.isPending}
                    disabled={isCreating || editingTagId !== null}
                  />
                )
              )
            ) : !isCreating ? (
              <Empty text={t('tags.noTags')} />
            ) : null}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex shrink-0 items-center justify-between border-t border-gray-200 pt-4">
        <Button
          variant="outline"
          onClick={handleStartCreate}
          disabled={isCreating || editingTagId !== null}
        >
          <PiPlus className="me-1.5 h-4 w-4" />
          {t('tags.createTag')}
        </Button>
        <Button variant="outline" onClick={closeModal}>
          {commonT('actions.close')}
        </Button>
      </div>
    </div>
  );
}

// Tag Row Component (display mode)
interface TagRowProps {
  tag: TContactTag;
  onEdit: () => void;
  onDelete: () => void;
  isDeleting: boolean;
  disabled: boolean;
}

function TagRow({ tag, onEdit, onDelete, isDeleting, disabled }: TagRowProps) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-0 p-3">
      <div className="flex items-center gap-3">
        <div
          className="h-6 w-6 rounded-full"
          style={{ backgroundColor: tag.color }}
        />
        <span className="font-medium text-gray-900">{tag.name}</span>
        {tag.contactCount !== undefined && tag.contactCount > 0 && (
          <span className="text-sm text-gray-500">
            ({tag.contactCount})
          </span>
        )}
      </div>
      <div className="flex items-center gap-1">
        <ActionIcon
          size="sm"
          variant="text"
          onClick={onEdit}
          disabled={disabled}
          className="text-gray-500 hover:text-primary"
        >
          <PiPencil className="h-4 w-4" />
        </ActionIcon>
        <ActionIcon
          size="sm"
          variant="text"
          onClick={onDelete}
          disabled={disabled || isDeleting}
          className="text-gray-500 hover:text-red-500"
        >
          <PiTrash className="h-4 w-4" />
        </ActionIcon>
      </div>
    </div>
  );
}

// Tag Edit Row Component (create/edit mode)
interface TagEditRowProps {
  control: Control<TagFormValues>;
  errors: FieldErrors<TagFormValues>;
  selectedColor: string;
  onSelectColor: (color: string) => void;
  onSave: () => void;
  onCancel: () => void;
  isSubmitting: boolean;
  t: (key: string) => string;
}

function TagEditRow({
  control,
  errors,
  selectedColor,
  onSelectColor,
  onSave,
  onCancel,
  isSubmitting,
  t,
}: TagEditRowProps) {
  return (
    <div className="space-y-3 rounded-lg border border-primary-200 bg-primary-50/50 p-4">
      {/* Name Input */}
      <Controller
        name="name"
        control={control}
        render={({ field }) => (
          <Input
            color="primary"
            {...field}
            placeholder={t('tags.namePlaceholder')}
            error={errors.name?.message}
            autoFocus
          />
        )}
      />

      {/* Color Picker */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          {t('tags.color')}
        </label>
        <div className="flex flex-wrap gap-2">
          {TAG_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => onSelectColor(color)}
              className={cn(
                'h-8 w-8 rounded-full transition-all',
                selectedColor === color
                  ? 'ring-2 ring-primary ring-offset-2'
                  : 'hover:scale-110'
              )}
              style={{ backgroundColor: color }}
            >
              {selectedColor === color && (
                <PiCheck className="mx-auto h-4 w-4 text-gray-0" />
              )}
            </button>
          ))}
        </div>
        {errors.color && (
          <p className="mt-1 text-xs text-red-500">{errors.color.message}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          <PiX className="me-1 h-4 w-4" />
          {t('actions.cancel')}
        </Button>
        <Button
          color="primary"
          size="sm"
          onClick={onSave}
          isLoading={isSubmitting}
        >
          <PiCheck className="me-1 h-4 w-4" />
          {t('actions.save')}
        </Button>
      </div>
    </div>
  );
}
