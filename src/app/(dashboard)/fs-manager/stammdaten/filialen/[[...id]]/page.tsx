import BranchesView from '@/app/shared/stammdaten/branches-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Branches'),
};

export default function BranchesFormPage() {
  return <BranchesView />;
}
