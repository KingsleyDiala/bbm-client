'use client';

import React from 'react';
import cn from '@/utils/class-names';
import { TInstructor } from 'store/fs-manager/types';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import InstructorRegistrationForm from '../../register';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useCommonTranslation } from '@/hooks/use-translation';
import { Button } from '@/components/ui/button';
import { PiShieldWarning } from 'react-icons/pi';

// View component Props
interface IView {
  className?: string;
  instructor?: Omit<TInstructor, 'vehicles'> & { vehicles: TVehicle[] };
  onClose?: VoidFunction;
}

// Modal View Component
const CreateUpdateInstructorView = ({
  instructor,
  className,
  onClose,
}: IView) => {
  const { t } = useCommonTranslation();
  // RBAC: Check appropriate permission based on mode (create vs edit)
  const {
    canCreate,
    canUpdate,
    isLoading: isLoadingPermissions,
  } = useEntityPermissions('instructors');
  const isEditMode = !!instructor;
  const hasPermission = isEditMode ? canUpdate : canCreate;

  // Loading state for permissions
  if (isLoadingPermissions) {
    return (
      <div className="flex min-h-[400px] w-full flex-col items-center justify-center gap-4 rounded-2xl p-6 text-center">
        <p className="text-gray-600">{t('loading')}</p>
      </div>
    );
  }

  // RBAC: Secondary guard - show access denied if user somehow bypassed button guard
  if (!hasPermission) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl p-8 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <PiShieldWarning className="h-8 w-8 text-red-600" />
        </div>
        <h3 className="mb-2 text-lg font-semibold text-gray-900">
          {t('permissions.accessDenied')}
        </h3>
        <p className="mb-6 max-w-md text-sm text-gray-500">
          {isEditMode
            ? t('permissions.noUpdatePermission')
            : t('permissions.noCreatePermission')}
        </p>
        {onClose && (
          <Button variant="outline" onClick={onClose}>
            {t('dialogs.buttons.close')}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex h-full min-h-0 w-full flex-col overflow-hidden',
        className
      )}
    >
      <InstructorRegistrationForm
        instructor={instructor}
        onSuccess={() => onClose?.()}
        onCancel={onClose}
      />
    </div>
  );
};

export default CreateUpdateInstructorView;
