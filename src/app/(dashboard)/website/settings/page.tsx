import WebsiteSettingsView from '@/app/shared/website/settings/settings-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Website-Einstellungen'),
};

export default function WebsiteSettingsPage() {
  return <WebsiteSettingsView />;
}
