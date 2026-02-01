'use client';

import { useState, useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { PiXBold, PiUserPlusBold } from 'react-icons/pi';
import { Title, Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import MultiSelect, { MultiSelectOption } from '@/components/ui/multi-select';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useAssignRole } from '@/hooks/api/use-roles';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import userApi from '@/data/api/general/user-api';
import { TUser } from '@/data/api/helper/user';
import { QUERY_KEYS } from '@/config/query-config';

interface AddUsersToRoleProps {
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

export default function AddUsersToRole({
  roleId,
  roleName,
}: AddUsersToRoleProps) {
  const t = useTranslations('roles');
  const tCommon = useTranslations('common');
  const { closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const assignRoleMutation = useAssignRole();
  const queryClient = useQueryClient();

  const [selectedUserIds, setSelectedUserIds] = useState<(string | number)[]>(
    []
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch all users
  const usersQuery = useQuery({
    queryKey: [QUERY_KEYS.USERS, 'for-role-assignment'],
    queryFn: () => userApi.getAll(),
    staleTime: 60000,
  });

  // Filter users who don't already have this role and map to MultiSelect options
  const availableUserOptions = useMemo<MultiSelectOption[]>(() => {
    if (!usersQuery.data?.data) return [];

    const users = usersQuery.data.data;

    // Filter out users who already have this role
    // Note: We no longer filter by account existence - backend will auto-create Account if needed
    const availableUsers = users.filter((user: TUser) => {
      // Check if user already has this role
      // AccountRole has nested role object: { id, role: { id, name, ... } }
      const hasRole = user.roles?.some(
        (accountRole) => accountRole.role?.id === roleId
      );
      return !hasRole;
    });

    // Map to MultiSelect options - use USER ID as value (not account ID)
    // Backend will auto-create Account if user doesn't have one
    return availableUsers.map((user: TUser) => {
      return {
        value: user.id, // Use user ID - backend handles Account creation
        name: `${user.first_name} ${user.last_name}`,
        email: user.email || undefined,
        avatar: user.image?.url || undefined,
      };
    });
  }, [usersQuery.data, roleId]);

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
      // Assign role to each selected user
      // Using userId instead of accountId - backend will auto-create Account if needed
      const promises = selectedUserIds.map((userId) =>
        assignRoleMutation.mutateAsync({
          userId: userId as string,
          roleId: roleId,
        })
      );

      await Promise.all(promises);

      // Note: Success toast is handled by the useAssignRole hook

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ROLES] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.USERS] });

      closeModal();
    } catch {
      // Error is already handled by the mutation hook
    } finally {
      setIsSubmitting(false);
    }
  };

  const formattedRoleName = formatRoleName(roleName);

  return (
    <div className="m-auto w-full">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <PiUserPlusBold className="h-5 w-5" />
          </span>
          <div>
            <Title as="h4" className="font-semibold">
              {t('addUsersToRole.title')}
            </Title>
            <Text className="text-sm text-gray-500">
              {t('addUsersToRole.subtitle', { roleName: formattedRoleName })}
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
          label={t('addUsersToRole.selectUsers')}
          placeholder={t('addUsersToRole.selectUsersPlaceholder')}
          options={availableUserOptions}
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
            {t('addUsersToRole.selectedCount', {
              count: selectedUserIds.length,
            })}
          </Text>
        )}
      </div>

      {/* Footer */}
      <div className="mt-6 flex items-center justify-end gap-3">
        <Button variant="outline" onClick={closeModal} disabled={isSubmitting}>
          {t('addUsersToRole.cancelButton')}
        </Button>
        <Button
          color="primary"
          onClick={handleSubmit}
          isLoading={isSubmitting}
          disabled={selectedUserIds.length === 0 || usersQuery.isLoading}
        >
          {t('addUsersToRole.addButton')}
        </Button>
      </div>
    </div>
  );
}
