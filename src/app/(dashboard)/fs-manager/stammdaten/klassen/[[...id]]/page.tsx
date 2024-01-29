import ClassesView from '@/app/shared/stammdaten/classes-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Classes'),
};

export default function BranchesFormPage() {
  return <ClassesView />;
}
