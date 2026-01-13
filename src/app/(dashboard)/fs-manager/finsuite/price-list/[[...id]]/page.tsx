import PriceListsView from '@/app/shared/finsuite/price-lists-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('PreisListe'),
};

export default function PriceListPage() {
  return <PriceListsView />;
}
