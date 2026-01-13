import CompanySettingsView from '@/app/shared/master-data/company-settings-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Unternehmenseinstellungen'),
};

export default function CompanySettingsPage() {
  return <CompanySettingsView />;
}
