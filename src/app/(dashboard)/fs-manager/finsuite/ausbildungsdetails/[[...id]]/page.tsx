import TrainingDetailsView from '@/app/shared/finsuite/training-details';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Ausbildungsdetails'),
};

export default function TrainingDetailsPage() {
  return <TrainingDetailsView />;
}
