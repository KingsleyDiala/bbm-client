
import BranchesView from '@/app/shared/fs-manager/branches-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Branches'),
};


export default function BranchesFormPage() {
  return <BranchesView />;
}
