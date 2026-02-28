'use client';

import React, { useMemo } from 'react';
import { MultiSelectOption } from '@/components/ui/multi-select';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useQuery } from '@tanstack/react-query';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import { PiBookOpenBold } from 'react-icons/pi';
import BulkAssignModal from './bulk-assign-modal';

interface BulkAssignClassesModalProps {
  selectedIds: string[];
  onClose: () => void;
  onSuccess?: () => void;
}

export default function BulkAssignClassesModal({
  selectedIds,
  onClose,
  onSuccess,
}: BulkAssignClassesModalProps) {
  const { t } = useCommonTranslation();

  // Fetch form dependencies to get classes list
  const { data: dependencies, isLoading: isLoadingDependencies } = useQuery({
    queryKey: ['VEHICLE_FORM_DEPENDENCIES'],
    queryFn: async () => {
      const response = await vehicleApi.getFormDependencies();
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // Transform classes into MultiSelect options
  const classOptions: MultiSelectOption[] = useMemo(() => {
    if (!dependencies?.classes) return [];
    return dependencies.classes.map((cls) => ({
      value: cls.id,
      name: cls.name,
      label: cls.category ? `${cls.name} (${cls.category})` : cls.name,
    }));
  }, [dependencies?.classes]);

  return (
    <BulkAssignModal
      onClose={onClose}
      onSuccess={onSuccess}
      icon={<PiBookOpenBold className="h-5 w-5 text-primary" />}
      title={t('vehicleBulk.assignClassesTitle')}
      description={t('vehicleBulk.assignClassesDescription', {
        count: selectedIds.length,
      })}
      selectLabel={t('vehicleBulk.selectClasses')}
      selectPlaceholder={t('vehicleBulk.selectClassesPlaceholder')}
      options={classOptions}
      isLoadingOptions={isLoadingDependencies}
      onSubmit={(values, mode) =>
        vehicleApi.bulkAssignClasses(selectedIds, values, mode)
      }
      noSelectionError={t('vehicleBulk.noClassesSelected')}
      assignFailed={t('vehicleBulk.assignFailed')}
      assigningLabel={t('vehicleBulk.assigning')}
      submitLabel={t('vehicleBulk.assignClasses')}
    />
  );
}
