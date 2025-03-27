import TrainingHoursView from '@/app/shared/finsuite/training-hours';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Ausbildungsstunden'),
};

export default function TrainingHoursPage() {
  return <TrainingHoursView />;
}
