import CreditRulesView from '@/app/shared/stammdaten/credit-rules-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Anrechnungsregeln'),
};

export default function CreditRulesPage() {
  return <CreditRulesView />;
}
