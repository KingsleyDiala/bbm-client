import { metaObject } from '@/config/site.config';
import HelpCenterHome from '@/app/shared/help-center/help-center-home';

export const metadata = {
  ...metaObject('Hilfecenter'),
};

export default function HelpCenterPage() {
  return <HelpCenterHome />;
}
