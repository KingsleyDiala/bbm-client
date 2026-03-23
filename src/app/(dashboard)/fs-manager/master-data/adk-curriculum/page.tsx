import AdkCurriculumView from '@/app/shared/master-data/adk-curriculum-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('ADK Lehrplan'),
};

export default function AdkCurriculumPage() {
  return <AdkCurriculumView />;
}
