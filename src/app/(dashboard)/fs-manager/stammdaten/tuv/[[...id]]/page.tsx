import TuvView from '@/app/shared/stammdaten/tuv-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('TÜV Branches'),
};

export default function BranchesFormPage() {
  return <TuvView />;
}
