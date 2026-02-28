'use client';

import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import useStudentStore from 'store/fs-manager/students';
import useInstructorStore from 'store/fs-manager/instructors';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import studentApi from '@/data/api/fs-manager/students-api';
import toast from 'react-hot-toast';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { PiShieldWarning } from 'react-icons/pi';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { getStudentBranchMismatches } from '@/utils/branch-warnings';

const MultiSelect = dynamic(() => import('@/components/ui/multi-select'), {
  ssr: false,
  loading: () => <SelectLoader />,
});

interface AssignStudentModalProps {
  instructorId: string;
  onClose: () => void;
  onSuccess?: () => void;
}

interface FormData {
  students: string[];
}

const AssignStudentModal: React.FC<AssignStudentModalProps> = ({
  instructorId,
  onClose,
  onSuccess,
}) => {
  const { t } = useCommonTranslation();
  const { showError, showWarning } = useFeedbackModal();
  const studentStore = useStudentStore();
  const instructorStore = useInstructorStore();

  // RBAC: Secondary permission guard - check if user can update instructors
  const { canUpdate: canUpdateInstructor, isLoading: isLoadingPermissions } =
    useEntityPermissions('instructors');

  // Fetch students if store is empty using react-query
  const studentsQuery = useQuery({
    queryKey: [QUERY_KEYS.STUDENTS],
    queryFn: studentApi.getAll,
    refetchOnMount: true,
    refetchInterval: 60 * 1000,
    enabled: !studentStore.students.length,
  });

  // Update store when students data is fetched
  useEffect(() => {
    if (studentsQuery.data) {
      studentStore.setStudents(studentsQuery.data.data);
    }
  }, [studentsQuery.data]); // eslint-disable-line react-hooks/exhaustive-deps

  // Show error toast when fetch fails
  useEffect(() => {
    if (studentsQuery.error) {
      const error = studentsQuery.error as any;
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        t('toast.errors.fetchingError', { item: 'students' });
      showError(errorMessage, { title: t('error') });
    }
  }, [studentsQuery.error, t, showError]);

  // Mutation for assigning students to instructor
  const assignMutation = useMutation({
    mutationFn: (studentIds: string[]) =>
      instructorApi.assignStudents(instructorId, studentIds),
    onSuccess: (response) => {
      const count = response.data?.data?.assigned_students?.length || 0;
      // Use API message if available, otherwise use translation
      const successMessage =
        response.data?.message ||
        t('toast.success.studentsAssigned', { count });
      toast.success(successMessage);
      // Refetch instructor data to get fresh data from API
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      // Use API error message if available, otherwise use translation
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        t('toast.errors.assigningStudents');
      showError(errorMessage, { title: t('error') });
    },
  });

  const instructor = React.useMemo(
    () => instructorStore.getInstructor(instructorId),
    [instructorStore.instructors, instructorId]
  );

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<FormData>({
    defaultValues: {
      students: [],
    },
  });

  // Watch the students field to check if any are selected
  const selectedStudents = watch('students');

  // Get students that are not already assigned to this instructor
  const availableStudents = React.useMemo(() => {
    const assignedStudentIds = new Set(
      instructor?.students?.map((s) => s.id) || []
    );

    return studentStore.students
      .filter(
        (student) => !assignedStudentIds.has(student.id) && !student.deleted_at
      )
      .map((student) => ({
        value: student.id,
        name: `${student.first_name} ${student.last_name}`,
        email: student.email,
        avatar: student.image?.url,
      }))
      .sort((a, b) => {
        if (a.name < b.name) return -1;
        if (a.name > b.name) return 1;
        return 0;
      });
  }, [studentStore.students, instructor?.students]);

  const onSubmit = async (data: FormData) => {
    if (!data.students || data.students.length === 0) {
      showError(
        t('forms.validation.selectAtLeastOne', {
          field: t('forms.labels.student'),
        }),
        { title: t('error') }
      );
      return;
    }

    // Check for branch mismatches
    const instructorBranches = instructor?.branches;
    const selectedStudentObjects = data.students
      .map((id) => studentStore.students.find((s) => s.id === id))
      .filter(Boolean);

    const mismatches = getStudentBranchMismatches(
      instructorBranches,
      selectedStudentObjects as Array<{
        id: string;
        first_name?: string;
        last_name?: string;
        branch?: { id: string; name: string } | null;
      }>
    );

    if (mismatches.length > 0) {
      const mismatchList = mismatches
        .map((m) => `• ${m.name} (${m.studentBranch})`)
        .join('\n');
      const warningMessage = `${t('branchWarnings.crossBranchAssignment')}\n\n${mismatchList}\n\n${t('branchWarnings.confirmProceed')}`;

      const confirmed = await new Promise<boolean>((resolve) => {
        showWarning(warningMessage, {
          title: t('branchWarnings.title'),
          primaryButtonText: t('branchWarnings.proceedAnyway'),
          secondaryButtonText: t('cancel'),
          onPrimaryClick: () => resolve(true),
          onSecondaryClick: () => resolve(false),
        });
      });
      if (!confirmed) return;
    }

    assignMutation.mutate(data.students);
  };

  // Loading state for permissions
  if (isLoadingPermissions) {
    return (
      <div className="flex min-h-[400px] w-full flex-col items-center justify-center gap-4 rounded-2xl p-6 text-center">
        <p className="text-gray-600">{t('loading')}</p>
      </div>
    );
  }

  // RBAC: Secondary guard - show access denied if user somehow bypassed button guard
  if (!canUpdateInstructor) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl p-8 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <PiShieldWarning className="h-8 w-8 text-red-600" />
        </div>
        <h3 className="mb-2 text-lg font-semibold text-gray-900">
          {t('permissions.accessDenied')}
        </h3>
        <p className="mb-6 max-w-md text-sm text-gray-500">
          {t('permissions.noUpdatePermission')}
        </p>
        <Button variant="outline" onClick={onClose}>
          {t('dialogs.buttons.close')}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-full max-h-[600px] w-full flex-col">
      {/* Header */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">
          {t('dialogs.titles.assignStudents')}
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          {t('forms.descriptions.assignStudentsToInstructor')}
        </p>
      </div>

      {/* Body */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-1 flex-col"
      >
        <div className="relative flex-1 py-5">
          <Controller
            name="students"
            control={control}
            rules={{
              required: t('forms.validation.required'),
              validate: (value) =>
                value.length > 0 || t('forms.validation.required'),
            }}
            render={({ field: { onChange, value, onBlur } }) => (
              <MultiSelect
                options={availableStudents}
                label={`${t('forms.labels.student')} *`}
                placeholder={t('forms.placeholders.searchAndSelectStudents')}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                multiple={true}
                withCheckbox={true}
                withChips={true}
                searchable={true}
                clearable={true}
                error={errors.students?.message}
              />
            )}
          />
        </div>

        {/* Footer - fixed at bottom with border */}
        <div className="mt-2 border-t border-gray-300 py-4">
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={assignMutation.isPending}
            >
              {t('cancel')}
            </Button>
            <Button
              type="submit"
              color="primary"
              isLoading={assignMutation.isPending}
              disabled={
                assignMutation.isPending ||
                availableStudents.length === 0 ||
                !selectedStudents ||
                selectedStudents.length === 0
              }
            >
              {t('forms.buttons.assign')}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AssignStudentModal;
