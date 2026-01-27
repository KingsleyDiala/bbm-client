import TuvView from '@/app/shared/master-data/tuv-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('TÜV Branches'),
};

export default function BranchesFormPage() {
  return <TuvView />;
}
