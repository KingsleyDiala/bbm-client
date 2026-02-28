'use client';

import React, { useMemo } from 'react';
import { MultiSelectOption } from '@/components/ui/multi-select';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useQuery } from '@tanstack/react-query';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import { PiUsersBold } from 'react-icons/pi';
import BulkAssignModal from './bulk-assign-modal';

interface BulkAssignInstructorsModalProps {
  selectedIds: string[];
  onClose: () => void;
  onSuccess?: () => void;
}

export default function BulkAssignInstructorsModal({
  selectedIds,
  onClose,
  onSuccess,
}: BulkAssignInstructorsModalProps) {
  const { t } = useCommonTranslation();

  // Fetch form dependencies to get instructors list
  const { data: dependencies, isLoading: isLoadingDependencies } = useQuery({
    queryKey: ['VEHICLE_FORM_DEPENDENCIES'],
    queryFn: async () => {
      const response = await vehicleApi.getFormDependencies();
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // Transform instructors into MultiSelect options
  const instructorOptions: MultiSelectOption[] = useMemo(() => {
    if (!dependencies?.instructors) return [];
    return dependencies.instructors.map((instructor) => ({
      value: instructor.id,
      name: instructor.name,
      label: instructor.name,
    }));
  }, [dependencies?.instructors]);

  return (
    <BulkAssignModal
      onClose={onClose}
      onSuccess={onSuccess}
      icon={<PiUsersBold className="h-5 w-5 text-primary" />}
      title={t('vehicleBulk.assignInstructorsTitle')}
      description={t('vehicleBulk.assignInstructorsDescription', {
        count: selectedIds.length,
      })}
      selectLabel={t('vehicleBulk.selectInstructors')}
      selectPlaceholder={t('vehicleBulk.selectInstructorsPlaceholder')}
      options={instructorOptions}
      isLoadingOptions={isLoadingDependencies}
      onSubmit={(values, mode) =>
        vehicleApi.bulkAssignInstructors(selectedIds, values, mode)
      }
      noSelectionError={t('vehicleBulk.noInstructorsSelected')}
      assignFailed={t('vehicleBulk.assignFailed')}
      assigningLabel={t('vehicleBulk.assigning')}
      submitLabel={t('vehicleBulk.assignInstructors')}
    />
  );
}
