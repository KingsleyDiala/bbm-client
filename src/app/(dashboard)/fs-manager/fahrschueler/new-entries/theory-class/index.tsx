'use client';

import { Button } from '@/components/ui/button';
import { SelectOption } from '@/components/ui/select';
import courseApi from '@/data/api/fs-manager/kursplanner-api';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import dynamic from 'next/dynamic';
import React from 'react';
import toast from 'react-hot-toast';
import { useQuery } from 'react-query';
import { TStudent } from 'store/fs-manager/types';
import SelectDropdown from '@/components/ui/select-dropdown';
import { useCommonTranslation } from '@/hooks/use-translation';

interface AddToTheoryClassViewProps {
  student?: TStudent;
  closeModal?: VoidFunction;
}

const AddToTheoryClassView: React.FC<AddToTheoryClassViewProps> = (props) => {
  const { t } = useCommonTranslation();
  const [selectedCourse, setSelectedCourse] = React.useState<
    TTrainingCourse | undefined
  >(
    props.student?.courses
      ?.slice()
      .sort((a, b) => a.name.localeCompare(b.name))[0]
  );

  // Dynamically import heavy table component for performance
  const LessonTable = dynamic(
    () => import('@/app/shared/kursplanner/lesson-list/table'),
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
  const CourseQuery = useQuery(selectedCourse?.id ?? '', {
    queryFn: () => courseApi.getOne(selectedCourse?.id ?? ''),
    onError: () => toast.error(t('studentEntries.errorLoadingCourse')),
    enabled: !!selectedCourse?.id,
  });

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

  return (
    <div className=" flex min-h-[500px] w-[100%] flex-col justify-between gap-5">
      <div>
        <div className="relative flex w-full items-center justify-between gap-4">
          <SelectDropdown
            options={CourseOption}
            name="courses"
            placeholder={t('studentEntries.selectCourse')}
            value={selectedCourse?.id}
            className="max-w-[400px]"
            description={t('studentEntries.assignedCoursesOnly', {
              studentName: `${props.student?.first_name} ${props.student?.middle_name} ${props.student?.last_name}`,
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
