import PasswordSettingsView from '@/app/shared/account-settings/password-settings';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Passwort'),
};

export default function ProfileSettingsFormPage() {
  return <PasswordSettingsView />;
}
