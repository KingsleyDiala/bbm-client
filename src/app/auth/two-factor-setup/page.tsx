import TwoFactorSetupPageContent from './two-factor-setup-page-content';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('2FA einrichten'),
};

export default function TwoFactorSetupPage() {
  return <TwoFactorSetupPageContent />;
}
