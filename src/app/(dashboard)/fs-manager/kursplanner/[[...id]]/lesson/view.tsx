import LessonTable from '@/app/shared/kursplanner/lesson-list/table';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { TLesson } from '@/data/api/helper/fahrschule/lesson';
import React from 'react';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';

interface CourseLessonViewProps {
  closeModal: VoidFunction;
  lessons: TLesson[];
  course: TTrainingCourse;
}
const CourseLessonView: React.FC<CourseLessonViewProps> = (props) => {
  const store = useTrainingCourseStore();
  const lessons = React.useMemo(() => {
    const course = store.getCourse(props.course.id) as TTrainingCourse;
    return course.lessons;
  }, [store.courses]);

  return (
    <div>
      <div className="min-h-[500px] w-[100%]">
        <LessonTable course={props.course} lessons={lessons} />
      </div>
      {/* <CourseLessonFooter closeModal={props.closeModal} /> */}
    </div>
  );
};

export default CourseLessonView;
