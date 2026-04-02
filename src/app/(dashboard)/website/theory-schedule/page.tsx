import TheoryScheduleView from '@/app/shared/website/theory-schedule/theory-schedule-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Theorieplan'),
};

export default function TheorySchedulePage() {
  return <TheoryScheduleView />;
}
