import LessonTemplatesView from '@/app/shared/master-data/lesson-templates-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Lesson Templates'),
};

export default function LessonTemplatesPage() {
  return <LessonTemplatesView />;
}
