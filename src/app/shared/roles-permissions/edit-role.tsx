'use client';

import { useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { PiXBold, PiLockSimpleBold } from 'react-icons/pi';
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
import { Badge } from '@/components/ui/badge';
import cn from '@/utils/class-names';
import {
  useRole,
  useGroupedPermissions,
  useUpdateRole,
} from '@/hooks/api/use-roles';
import { TPermissionGroup, TUpdateRoleData } from '@/data/api/helper/roles';

// Form schema factory with i18n support
const createEditRoleSchema = (t: (key: string) => string) =>
  z.object({
    name: z
      .string()
      .min(2, t('validation.nameMinLength'))
      .max(50, t('validation.nameMaxLength'))
      .regex(/^[A-Z_]+$/, t('validation.nameFormat'))
      .optional(),
    description: z
      .string()
      .max(255, t('validation.descriptionMaxLength'))
      .optional(),
    permission_ids: z
      .array(z.string())
      .min(1, t('validation.permissionRequired')),
  });

type EditRoleFormData = z.infer<ReturnType<typeof createEditRoleSchema>>;

interface EditRoleProps {
  roleId?: string;
  readOnly?: boolean;
}

export default function EditRole({ roleId, readOnly = false }: EditRoleProps) {
  const t = useTranslations('roles');
  const { closeModal } = useStackedModal();
  const updateRoleMutation = useUpdateRole();

  // Create schema with translations
  const editRoleSchema = useMemo(() => createEditRoleSchema(t), [t]);

  // Fetch role data if editing
  const {
    data: role,
    isLoading: isLoadingRole,
    error: roleError,
  } = useRole(roleId);

  // Fetch permissions
  const {
    data: permissionGroups,
    isLoading: isLoadingPermissions,
    error: permissionsError,
  } = useGroupedPermissions();

  const isLoading = isLoadingRole || isLoadingPermissions;
  const error = roleError || permissionsError;

  // Form setup
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EditRoleFormData>({
    resolver: zodResolver(editRoleSchema),
    defaultValues: {
      name: '',
      description: '',
      permission_ids: [],
    },
  });

  // Set form values when role data is loaded
  useEffect(() => {
    if (role) {
      reset({
        name: role.name,
        description: role.description || '',
        permission_ids: role.permissions.map((p) => p.id),
      });
    }
  }, [role, reset]);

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

  const onSubmit = async (data: EditRoleFormData) => {
    if (!roleId || readOnly) return;

    const updateData: TUpdateRoleData = {};

    // Only include changed fields
    if (data.name !== role?.name) {
      updateData.name = data.name;
    }
    if (data.description !== (role?.description || '')) {
      updateData.description = data.description;
    }
    // Always include permissions if they've changed
    const currentPermissionIds = role?.permissions.map((p) => p.id) || [];
    const permissionsChanged =
      JSON.stringify([...data.permission_ids].sort()) !==
      JSON.stringify([...currentPermissionIds].sort());
    if (permissionsChanged) {
      updateData.permission_ids = data.permission_ids;
    }

    // Only update if something changed
    if (Object.keys(updateData).length === 0) {
      closeModal();
      return;
    }

    await updateRoleMutation.mutateAsync({ id: roleId, data: updateData });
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
            {t('editRole')}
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
        <div className="flex items-center gap-2">
          <Title as="h4" className="font-semibold">
            {readOnly ? t('viewRole') : t('editRole')}
          </Title>
          {/* Show system role badge based on role.is_system, not readOnly */}
          {role?.is_system && (
            <Badge
              variant="flat"
              color="warning"
              className="flex items-center gap-1"
            >
              <PiLockSimpleBold className="h-3 w-3" />
              {t('systemRole')}
            </Badge>
          )}
        </div>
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
          disabled={readOnly}
          helperText={!readOnly ? t('form.roleNameHelp') : undefined}
        />

        {/* Description */}
        <Textarea
          color="primary"
          label={t('form.description')}
          placeholder={t('form.descriptionPlaceholder')}
          {...register('description')}
          error={errors.description?.message}
          disabled={readOnly}
          rows={3}
        />

        {/* Permissions */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <Title as="h6" className="font-medium">
              {t('form.selectPermissions')}
            </Title>
            {!readOnly && (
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
            )}
          </div>

          <Text className="mb-4 text-sm text-gray-500">
            {t('form.selectedPermissions', {
              count: selectedPermissions.length,
            })}
          </Text>

          {errors.permission_ids && (
            <Text className="mb-2 text-sm text-red-500">
              {errors.permission_ids.message}
            </Text>
          )}

          <Controller
            name="permission_ids"
            control={control}
            render={({ field }) => (
              <div className="space-y-6 rounded-xl border border-gray-200 bg-gray-50/50 p-5">
                {(permissionGroups as TPermissionGroup[])?.map((group) => (
                  <div key={group.category} className="space-y-3">
                    {/* Category Header */}
                    <div className="flex items-center gap-3 border-b border-gray-200 pb-2">
                      <Title
                        as="h5"
                        className="text-base font-semibold text-gray-900"
                      >
                        {t(`categories.${group.category}` as any, {
                          defaultValue: group.category.replace(/_/g, ' '),
                        })}
                      </Title>
                      <Badge
                        variant="flat"
                        color="primary"
                        size="sm"
                        className="font-medium"
                      >
                        {
                          group.permissions.filter((p) =>
                            (field.value || []).includes(p.id)
                          ).length
                        }
                        /{group.permissions.length}
                      </Badge>
                    </div>
                    {/* Permission Grid */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {group.permissions.map((permission) => {
                        const isSelected = (field.value || []).includes(
                          permission.id
                        );
                        const handleToggle = () => {
                          if (readOnly) return;
                          const currentValue = field.value || [];
                          if (isSelected) {
                            field.onChange(
                              currentValue.filter((id) => id !== permission.id)
                            );
                          } else {
                            field.onChange([...currentValue, permission.id]);
                          }
                        };
                        return (
                          <div
                            key={permission.id}
                            role="checkbox"
                            aria-checked={isSelected}
                            tabIndex={readOnly ? -1 : 0}
                            onClick={handleToggle}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleToggle();
                              }
                            }}
                            className={cn(
                              'group flex items-start gap-3 rounded-lg border-2 bg-gray-0 p-3 transition-all duration-200 ease-in-out',
                              isSelected
                                ? 'border-primary bg-primary/5 shadow-sm'
                                : 'border-gray-200 hover:border-primary/50 hover:shadow-sm',
                              !readOnly && 'cursor-pointer',
                              readOnly && 'cursor-default'
                            )}
                          >
                            {/* Custom Radio-style Checkbox */}
                            <div
                              className={cn(
                                'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200',
                                isSelected
                                  ? 'border-primary bg-primary'
                                  : 'border-gray-300 bg-gray-0',
                                !readOnly &&
                                  !isSelected &&
                                  'group-hover:border-primary/50'
                              )}
                            >
                              {isSelected && (
                                <div className="h-2 w-2 rounded-full bg-gray-0" />
                              )}
                            </div>
                            <div className="flex-1 overflow-hidden">
                              <Text className="text-sm font-medium text-gray-900">
                                {t(
                                  `permissionNames.${permission.name}` as any,
                                  {
                                    defaultValue: permission.name
                                      .replace(/_/g, ' ')
                                      .toLowerCase()
                                      .replace(/\b\w/g, (l) => l.toUpperCase()),
                                  }
                                )}
                              </Text>
                              <Text className="mt-0.5 line-clamp-2 text-xs text-gray-500">
                                {t(
                                  `permissionDescriptions.${permission.name}` as any,
                                  {
                                    defaultValue:
                                      permission.description ||
                                      permission.name.replace(/_/g, ' '),
                                  }
                                )}
                              </Text>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          />
        </div>
      </div>

      {/* Fixed Footer */}
      <div className="flex shrink-0 items-center justify-end gap-4 border-t border-gray-200 px-6 py-4">
        <Button variant="outline" onClick={closeModal} type="button">
          {readOnly ? t('actions.close') : t('actions.cancel')}
        </Button>
        {!readOnly && (
          <Button color="primary" type="submit" isLoading={isSubmitting}>
            {t('actions.save')}
          </Button>
        )}
      </div>
    </form>
  );
}
