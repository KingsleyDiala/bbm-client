import LessonTable from '@/app/shared/kursplanner/lesson-list/table';
import { Button } from '@/components/ui/button';
import { TLesson } from '@/data/api/helper/fahrschule/course';
import React from 'react';

interface CourseLessonViewProps {
  closeModal: VoidFunction;
  lessons: TLesson[];
}
const CourseLessonView: React.FC<CourseLessonViewProps> = (props) => {
  return (
    <div>
      <LessonTable lessons={props.lessons ?? []} />
      <CourseLessonFooter closeModal={props.closeModal} />
    </div>
  );
};

export default CourseLessonView;

const CourseLessonFooter: React.FC<{ closeModal: VoidFunction }> = (props) => {
  return (
    <div className="h-200px mt-4 flex items-center justify-end">
      <Button
        onClick={props.closeModal}
        className="border-1 border-gray-500"
        variant="flat"
      >
        schließen
      </Button>
    </div>
  );
};
