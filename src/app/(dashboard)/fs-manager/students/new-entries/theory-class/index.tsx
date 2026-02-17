'use client';

import { Button } from '@/components/ui/button';
import { SelectOption } from '@/components/ui/select';
import courseApi from '@/data/api/fs-manager/kursplanner-api';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import dynamic from 'next/dynamic';
import React from 'react';
import { PiWarningCircle } from 'react-icons/pi';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useQuery } from '@tanstack/react-query';
import { TStudent } from 'store/fs-manager/types';
import SelectDropdown from '@/components/ui/select-dropdown';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useCreditTransactionsTranslation } from '@/hooks/use-translation';
import { useCanBook } from '@/hooks/api/use-credit-transactions';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { PiShieldWarning } from 'react-icons/pi';

interface AddToTheoryClassViewProps {
  student?: TStudent;
  closeModal?: VoidFunction;
}

const AddToTheoryClassView: React.FC<AddToTheoryClassViewProps> = (props) => {
  const { t } = useCommonTranslation();
  const { t: tCredit } = useCreditTransactionsTranslation();
  const { showError } = useFeedbackModal();
  const [selectedCourse, setSelectedCourse] = React.useState<
    TTrainingCourse | undefined
  >(
    props.student?.courses
      ?.slice()
      .sort((a, b) => a.name.localeCompare(b.name))[0]
  );

  // RBAC permissions - defensive check for form-level protection
  const { canUpdate, isLoading: isLoadingPermissions } =
    useEntityPermissions('students');

  // Check booking eligibility for the student
  const { data: canBookData } = useCanBook(props.student?.id, {
    enabled: !!props.student?.id,
  });

  const isBookingRestricted = canBookData?.canBook === false;
  const restrictionReason = canBookData?.reason;

  // Dynamically import heavy table component for performance
  const LessonTable = dynamic(
    () => import('@/app/shared/course-planner/lesson-list/table'),
    {
      ssr: false,
      loading: () => (
        <div className="flex min-h-[200px] w-full items-center justify-center">
          {t('loading')}
        </div>
      ),
    }
  );

  // Fetch course and its lessons
  const CourseQuery = useQuery({
    queryKey: [selectedCourse?.id ?? ''],
    queryFn: () => courseApi.getOne(selectedCourse?.id ?? ''),
    enabled: !!selectedCourse?.id,
  });

  // Handle error (v5 pattern)
  React.useEffect(() => {
    if (CourseQuery.error) {
      showError(t('studentEntries.errorLoadingCourse'), { title: t('error') });
    }
  }, [CourseQuery.error, t, showError]);

  // Memoize course options for dropdown
  const CourseOption: SelectOption[] = React.useMemo(() => {
    return props.student?.courses
      ? props.student.courses?.map((course) => ({
          name: course.name,
          value: course.id,
          key: course.id,
          description: `${format(parseISO(course.start_date), 'dd. MMM yyyy', {
            locale: de,
          })} - ${format(parseISO(course.end_date), 'dd. MMM yyyy', {
            locale: de,
          })}`,
        }))
      : [];
  }, [props.student]);

  // Memoize close handler
  const handleClose = React.useCallback(() => {
    props.closeModal && props.closeModal();
  }, [props.closeModal]);

  // Loading state for permissions
  if (isLoadingPermissions) {
    return (
      <div className="flex min-h-[400px] w-full flex-col items-center justify-center gap-4 rounded-2xl p-6 text-center">
        <p className="text-gray-600">{t('loading')}</p>
      </div>
    );
  }

  // RBAC guard - show permission denied message if user lacks update permission
  if (!canUpdate) {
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
        {props.closeModal && (
          <Button variant="outline" onClick={props.closeModal}>
            {t('dialogs.buttons.close')}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className=" flex min-h-[500px] w-[100%] flex-col justify-between gap-5">
      <div>
        {/* Booking restriction warning */}
        {isBookingRestricted && (
          <div className="mb-4 flex w-full items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 p-3 text-left dark:border-orange-800 dark:bg-orange-900/20">
            <PiWarningCircle className="h-5 w-5 flex-shrink-0 text-orange-500" />
            <div className="text-sm">
              <p className="font-medium text-orange-800 dark:text-orange-200">
                {tCredit('booking.restricted')}
              </p>
              {restrictionReason && (
                <p className="mt-1 text-orange-600 dark:text-orange-300">
                  {restrictionReason}
                </p>
              )}
            </div>
          </div>
        )}
        <div className="relative flex w-full items-center justify-between gap-4">
          <SelectDropdown
            options={CourseOption}
            name="courses"
            placeholder={t('studentEntries.selectCourse')}
            value={selectedCourse?.id}
            className="max-w-[400px]"
            description={t('studentEntries.assignedCoursesOnly', {
              studentName: [props.student?.first_name, props.student?.middle_name, props.student?.last_name].filter(Boolean).join(' '),
            })}
            returnType="string"
            onChange={(v) => {
              const course = props.student
                ? props.student.courses?.find((course) => course.id === v)
                : undefined;
              setSelectedCourse(course);
            }}
          />
        </div>
        <LessonTable
          isLoading={CourseQuery.isLoading}
          course={selectedCourse}
          lessons={CourseQuery.data?.data.data.lessons ?? []}
          hideFilterOptions
          hideFilterElement
        />
      </div>
      <div className="flex w-full justify-end border-t-1 border-gray-200 pt-3">
        <Button variant={'outline'} onClick={handleClose}>
          {t('dialogs.buttons.cancel')}
        </Button>
      </div>
    </div>
  );
};

export default AddToTheoryClassView;
