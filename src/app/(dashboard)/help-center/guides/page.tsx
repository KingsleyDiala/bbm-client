import { metaObject } from '@/config/site.config';
import HelpCenterGuides from '@/app/shared/help-center/help-center-guides';

export const metadata = {
  ...metaObject('Anleitungen'),
};

export default function GuidesPage() {
  return <HelpCenterGuides />;
}
