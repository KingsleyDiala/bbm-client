'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { PiWarningBold, PiTrashBold } from 'react-icons/pi';
import { Title, Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useDeleteRole } from '@/hooks/api/use-roles';

interface DeleteRoleConfirmationProps {
  roleId: string;
  roleName: string;
  formattedRoleName: string;
  userCount: number;
}

export default function DeleteRoleConfirmation({
  roleId,
  roleName,
  formattedRoleName,
  userCount,
}: DeleteRoleConfirmationProps) {
  const t = useTranslations('roles');
  const { closeModal } = useStackedModal();
  const deleteRoleMutation = useDeleteRole();

  const [confirmationText, setConfirmationText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // Check if the confirmation text matches the role name (case-insensitive)
  const isConfirmationValid =
    confirmationText.toLowerCase() === roleName.toLowerCase();

  const handleDelete = useCallback(async () => {
    if (!isConfirmationValid) return;

    setIsDeleting(true);
    try {
      await deleteRoleMutation.mutateAsync(roleId);
      closeModal();
    } finally {
      setIsDeleting(false);
    }
  }, [isConfirmationValid, deleteRoleMutation, roleId, closeModal]);

  // If role has users, show a different message
  if (userCount > 0) {
    return (
      <div className="m-auto max-w-md">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <PiWarningBold className="h-6 w-6" />
          </span>
          <Title as="h4" className="font-semibold">
            {t('confirmDelete.title')}
          </Title>
        </div>

        <Text className="text-gray-600">
          {t('confirmDelete.hasUsers', { count: userCount })}
        </Text>

        <div className="mt-6 flex justify-end">
          <Button variant="outline" onClick={closeModal}>
            {t('actions.close')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="m-auto max-w-md">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
          <PiTrashBold className="h-6 w-6" />
        </span>
        <div>
          <Title as="h4" className="font-semibold">
            {t('confirmDelete.title')}
          </Title>
          <Text className="text-sm text-gray-500">{formattedRoleName}</Text>
        </div>
      </div>

      <Text className="text-gray-600">
        {t('confirmDelete.message', { name: formattedRoleName })}
      </Text>

      <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
        <Text className="text-sm text-amber-800">
          {t('confirmDelete.warning')}
        </Text>
      </div>

      <div className="mt-6">
        <Text className="mb-2 text-sm font-medium text-gray-700">
          {t('confirmDelete.typeToConfirm', { name: roleName })}
        </Text>
        <Input
          color="primary"
          type="text"
          value={confirmationText}
          onChange={(e) => setConfirmationText(e.target.value)}
          placeholder={roleName}
          className="w-full"
          autoComplete="off"
          autoFocus
        />
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" onClick={closeModal} disabled={isDeleting}>
          {t('confirmDelete.cancel')}
        </Button>
        <Button
          color="danger"
          isLoading={isDeleting}
          disabled={!isConfirmationValid || isDeleting}
          onClick={handleDelete}
        >
          {t('confirmDelete.confirm')}
        </Button>
      </div>
    </div>
  );
}
