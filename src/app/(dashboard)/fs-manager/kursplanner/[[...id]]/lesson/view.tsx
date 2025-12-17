import LessonTable from '@/app/shared/kursplanner/lesson-list/table';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { TLesson } from '@/data/api/helper/fahrschule/lesson';
import React from 'react';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';
import { Button } from '@/components/ui/button';
import { PiX } from 'react-icons/pi';
import { useCommonTranslation } from '@/hooks/use-translation';
import { CreateLessonButton } from '@/app/(dashboard)/fs-manager/kursplanner/[[...id]]/lesson/create-edit/open-lesson-modal';
import ImportLessonsDrawer from '@/app/(dashboard)/fs-manager/kursplanner/[[...id]]/lesson/import-from-course';
import RefreshDataButton from '@/components/settings/refresh-data-button';
import { DateFormatUtils, SupportedLocale } from '@/utils/translation-helpers';
import { useLocale } from 'next-intl';

interface CourseLessonViewProps {
  closeModal: VoidFunction;
  lessons: TLesson[];
  course: TTrainingCourse;
  refetch?: () => void;
}
const CourseLessonView: React.FC<CourseLessonViewProps> = (props) => {
  const store = useTrainingCourseStore();
  const { t } = useCommonTranslation();
  const locale = useLocale() as SupportedLocale;
  const lessons = React.useMemo(() => {
    const course = store.getCourse(props.course.id) as TTrainingCourse;
    return course.lessons;
  }, [store.courses]);

  return (
    <div className="dark:bg-gray-0">
      <div className="mb-4 flex items-center justify-between border-b border-gray-200 pb-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            {props.course.name}
          </h2>
          <p className="text-sm text-gray-500">
            {t('forms.sections.courseLessons')} ({lessons.length})
          </p>
          {props.course.start_date && props.course.end_date && (
            <p className="text-sm text-gray-500">
              {DateFormatUtils.formatDate(
                props.course.start_date,
                'd MMM yyyy',
                locale
              )}{' '}
              -{' '}
              {DateFormatUtils.formatDate(
                props.course.end_date,
                'd MMM yyyy',
                locale
              )}
            </p>
          )}
        </div>
        <div className="flex items-center gap-4">
          {props.refetch && (
            <RefreshDataButton
              variant="icon"
              buttonVariant="text"
              onRefreshComplete={props.refetch}
              size="xl"
            />
          )}
          <ImportLessonsDrawer targetCourse={props.course} />
          <CreateLessonButton course={props.course} />
          <Button
            variant="text"
            onClick={props.closeModal}
            className="h-9 w-9 p-0 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <PiX className="h-5 w-5" />
          </Button>
        </div>
      </div>
      <div className="min-h-[500px] w-[100%]">
        <LessonTable course={props.course} lessons={lessons} />
      </div>
    </div>
  );
};

export default CourseLessonView;
