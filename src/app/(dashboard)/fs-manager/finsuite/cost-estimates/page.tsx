import CostEstimatesView from '@/app/shared/finsuite/cost-estimates/cost-estimates-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Kostenvoranschläge'),
};

export default function CostEstimatesPage() {
  return <CostEstimatesView />;
}
