'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { PiXBold } from 'react-icons/pi';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { ActionIcon } from '@/components/ui/action-icon';
import { Button } from '@/components/ui/button';
import { Title, Text } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { useGroupedPermissions, useCreateRole } from '@/hooks/api/use-roles';
import { TPermissionGroup, TCreateRoleData } from '@/data/api/helper/roles';
import PermissionSelector from './permission-selector';

// Form schema
const createRoleSchema = z.object({
  name: z
    .string()
    .min(2, 'Role name must be at least 2 characters')
    .max(50, 'Role name must be at most 50 characters')
    .regex(/^[A-Z_]+$/, 'Role name must be uppercase with underscores only'),
  description: z
    .string()
    .max(255, 'Description must be at most 255 characters')
    .optional(),
  permission_ids: z
    .array(z.string())
    .min(1, 'At least one permission required'),
});

type CreateRoleFormData = z.infer<typeof createRoleSchema>;

export default function CreateRole() {
  const t = useTranslations('roles');
  const { closeModal } = useStackedModal();
  const createRoleMutation = useCreateRole();

  // Fetch permissions
  const { data: permissionGroups, isLoading, error } = useGroupedPermissions();

  // Form setup
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting, isValid, isDirty },
  } = useForm<CreateRoleFormData>({
    resolver: zodResolver(createRoleSchema),
    defaultValues: {
      name: '',
      description: '',
      permission_ids: [],
    },
    mode: 'onChange', // Validate on change for real-time feedback
  });

  const selectedPermissions = watch('permission_ids') || [];

  // Calculate all permission IDs for select all functionality
  const allPermissionIds = useMemo(() => {
    if (!permissionGroups) return [];
    return (permissionGroups as TPermissionGroup[]).flatMap((group) =>
      group.permissions.map((p) => p.id)
    );
  }, [permissionGroups]);

  const handleSelectAll = () => {
    setValue('permission_ids', allPermissionIds);
  };

  const handleDeselectAll = () => {
    setValue('permission_ids', []);
  };

  const onSubmit = async (data: CreateRoleFormData) => {
    const createData: TCreateRoleData = {
      name: data.name,
      description: data.description,
      permission_ids: data.permission_ids,
    };

    await createRoleMutation.mutateAsync(createData);
    closeModal();
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-8 w-8 rounded" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <Title as="h4" className="font-semibold">
            {t('createRole')}
          </Title>
          <ActionIcon size="sm" variant="text" onClick={closeModal}>
            <PiXBold className="h-auto w-5" />
          </ActionIcon>
        </div>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-600">
          {t('errors.fetchFailed')}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex h-full min-h-0 flex-col"
    >
      {/* Fixed Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-6 py-4">
        <Title as="h4" className="font-semibold">
          {t('createRole')}
        </Title>
        <ActionIcon size="sm" variant="text" onClick={closeModal}>
          <PiXBold className="h-auto w-5" />
        </ActionIcon>
      </div>

      {/* Scrollable Body */}
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-4">
        {/* Role Name */}
        <Input
          color="primary"
          label={t('form.roleName')}
          placeholder={t('form.roleNamePlaceholder')}
          {...register('name')}
          error={errors.name?.message}
          helperText={t('form.roleNameHelp')}
        />

        {/* Description */}
        <Textarea
          color="primary"
          label={t('form.description')}
          placeholder={t('form.descriptionPlaceholder')}
          {...register('description')}
          error={errors.description?.message}
          rows={3}
        />

        {/* Permissions */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <Title as="h6" className="font-medium">
              {t('form.selectPermissions')}
            </Title>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="text"
                size="sm"
                onClick={handleSelectAll}
              >
                {t('form.selectAll')}
              </Button>
              <Button
                type="button"
                variant="text"
                size="sm"
                onClick={handleDeselectAll}
              >
                {t('form.deselectAll')}
              </Button>
            </div>
          </div>

          <Text className="mb-4 text-sm text-gray-500">
            {t('form.selectedPermissions', {
              count: selectedPermissions.length,
            })}
          </Text>

          <Controller
            name="permission_ids"
            control={control}
            render={({ field }) => (
              <PermissionSelector
                permissionGroups={permissionGroups as TPermissionGroup[]}
                selectedPermissions={field.value || []}
                onChange={field.onChange}
                error={errors.permission_ids?.message}
              />
            )}
          />
        </div>
      </div>

      {/* Fixed Footer */}
      <div className="flex shrink-0 items-center justify-end gap-4 border-t border-gray-200 px-6 py-4">
        <Button variant="outline" onClick={closeModal} type="button">
          {t('actions.cancel')}
        </Button>
        <Button
          color="primary"
          type="submit"
          isLoading={isSubmitting}
          disabled={!isValid || !isDirty || isSubmitting}
        >
          {t('actions.create')}
        </Button>
      </div>
    </form>
  );
}
