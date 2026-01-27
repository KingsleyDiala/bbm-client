import PersonalInfoView from '@/app/shared/account-settings/personal-info';
import { routes } from '@/config/routes';
import { metaObject } from '@/config/site.config';
import { redirect } from 'next/navigation';

export const metadata = {
  ...metaObject('Stammdaten'),
};

export default function MasterPage() {
  redirect(routes.fsManager.masterData.companySettings.index);
  return <PersonalInfoView />;
}
