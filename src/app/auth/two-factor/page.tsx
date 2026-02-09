import TwoFactorPageContent from './two-factor-page-content';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Zwei-Faktor-Authentifizierung'),
};

export default function TwoFactorPage() {
  return <TwoFactorPageContent />;
}
