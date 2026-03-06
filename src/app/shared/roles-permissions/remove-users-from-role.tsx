'use client';

import { useState, useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { PiXBold, PiUserMinusBold } from 'react-icons/pi';
import { Title, Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import MultiSelect, { MultiSelectOption } from '@/components/ui/multi-select';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useUnassignRole } from '@/hooks/api/use-roles';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import userApi from '@/data/api/general/user-api';
import { TUser } from '@/data/api/helper/user';
import { QUERY_KEYS } from '@/config/query-config';
import useAuth from '@/hooks/use-auth';

interface RemoveUsersFromRoleProps {
  roleId: string;
  roleName: string;
}

/**
 * Format role name from UPPER_CASE to Title Case
 */
function formatRoleName(name: string): string {
  return name
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export default function RemoveUsersFromRole({
  roleId,
  roleName,
}: RemoveUsersFromRoleProps) {
  const t = useTranslations('roles');
  const tCommon = useTranslations('common');
  const { closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const unassignRoleMutation = useUnassignRole();
  const queryClient = useQueryClient();
  const { entity } = useAuth();

  const [selectedUserIds, setSelectedUserIds] = useState<(string | number)[]>(
    []
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch all users
  const usersQuery = useQuery({
    queryKey: [QUERY_KEYS.USERS, 'for-role-removal'],
    queryFn: () => userApi.getAll(),
    staleTime: 60000,
  });

  // Filter users who HAVE this role and map to MultiSelect options
  const usersWithRoleOptions = useMemo<MultiSelectOption[]>(() => {
    if (!usersQuery.data?.data) return [];

    const users = usersQuery.data.data;

    // Filter users who have this role and have an account
    const usersWithRole = users.filter((user: TUser) => {
      // User must have at least one account
      const primaryAccount = user.accounts?.find((acc) => !acc.deleted_at);
      if (!primaryAccount) return false;

      // Check if user has this role
      // AccountRole has nested role object: { id, account_id, role: { id, name, ... } }
      const hasRole = user.roles?.some(
        (accountRole) => accountRole.role?.id === roleId
      );
      return hasRole;
    });

    // Map to MultiSelect options - use account ID as value (not user ID)
    // Filter out the current user so they can't remove a role from themselves
    return usersWithRole
      .filter((user: TUser) => entity?.id && user.id !== entity.id)
      .map((user: TUser) => {
        const primaryAccount = user.accounts?.find((acc) => !acc.deleted_at);
        return {
          value: primaryAccount!.id, // Use account ID for role unassignment
          name: `${user.first_name} ${user.last_name}`,
          email: user.email || undefined,
          avatar: user.image?.url || undefined,
        };
      });
  }, [usersQuery.data, roleId, entity.id]);

  const handleSelectionChange = useCallback((values: (string | number)[]) => {
    setSelectedUserIds(values);
  }, []);

  const handleSubmit = async () => {
    if (selectedUserIds.length === 0) {
      showError(t('errors.noUsersSelected'), { title: tCommon('error') });
      return;
    }

    setIsSubmitting(true);

    try {
      // Unassign role from each selected user
      const promises = selectedUserIds.map((accountId) =>
        unassignRoleMutation.mutateAsync({
          accountId: accountId as string,
          roleId: roleId,
        })
      );

      await Promise.all(promises);

      // Note: Success toast is handled by the useUnassignRole hook

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ROLES] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.USERS] });

      closeModal();
    } catch (error) {
      // Error is already handled by the mutation hook
      console.error('Error removing users from role:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formattedRoleName = formatRoleName(roleName);

  return (
    <div className="m-auto">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 text-red-600 dark:bg-red-950/30 dark:text-red-400">
            <PiUserMinusBold className="h-5 w-5" />
          </span>
          <div>
            <Title as="h4" className="font-semibold">
              {t('removeUsersFromRole.title')}
            </Title>
            <Text className="text-sm text-gray-500">
              {t('removeUsersFromRole.subtitle', {
                roleName: formattedRoleName,
              })}
            </Text>
          </div>
        </div>
        <ActionIcon
          size="sm"
          variant="text"
          onClick={closeModal}
          className="text-gray-500 hover:text-gray-700"
        >
          <PiXBold className="h-5 w-5" />
        </ActionIcon>
      </div>

      {/* Content */}
      <div className="space-y-4">
        <MultiSelect
          label={t('removeUsersFromRole.selectUsers')}
          placeholder={t('removeUsersFromRole.selectUsersPlaceholder')}
          options={usersWithRoleOptions}
          value={selectedUserIds}
          onChange={handleSelectionChange}
          multiple={true}
          searchable={true}
          withCheckbox={true}
          withChips={true}
          clearable={true}
          isLoading={usersQuery.isLoading}
        />

        {selectedUserIds.length > 0 && (
          <Text className="text-sm text-gray-600">
            {t('removeUsersFromRole.selectedCount', {
              count: selectedUserIds.length,
            })}
          </Text>
        )}
      </div>

      {/* Footer */}
      <div className="mt-6 flex items-center justify-end gap-3">
        <Button variant="outline" onClick={closeModal} disabled={isSubmitting}>
          {t('removeUsersFromRole.cancelButton')}
        </Button>
        <Button
          color="danger"
          onClick={handleSubmit}
          isLoading={isSubmitting}
          disabled={selectedUserIds.length === 0 || usersQuery.isLoading}
        >
          {t('removeUsersFromRole.removeButton')}
        </Button>
      </div>
    </div>
  );
}
