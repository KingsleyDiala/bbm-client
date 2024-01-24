import { routes } from '@/config/routes';
import PersonalInfoView from '@/app/shared/account-settings/personal-info';
import PageHeader from '@/app/shared/page-header';
import ProfileSettingsNav from '@/app/shared/account-settings/navigation';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Profile Settings'),
};

const pageHeader = {
  title: 'Master Page',
  breadcrumb: [
    {
      href: routes.eCommerce.dashboard,
      name: 'App',
    },
    {
      href: routes.forms.profileSettings,
      name: 'Fs Manager',
    },
    {
      name: 'Master Page',
    },
  ],
};

export default function MasterPage() {
  return <PersonalInfoView />;
}
