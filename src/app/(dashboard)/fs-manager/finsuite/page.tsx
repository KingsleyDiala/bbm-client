import FinSuiteView from '@/app/shared/account-settings/personal-info';
import { routes } from '@/config/routes';
import { metaObject } from '@/config/site.config';
import { redirect } from 'next/navigation';

export const metadata = {
  ...metaObject('FinSuite'),
};

export default function FinSuitePage() {
  redirect(routes.fsManager.finSuite.priceList.index);
  return <FinSuiteView />;
}
