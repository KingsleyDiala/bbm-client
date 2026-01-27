import { metaObject } from '@/config/site.config';
import HelpCenterSupport from '@/app/shared/help-center/help-center-support';

export const metadata = {
  ...metaObject('Support'),
};

export default function SupportPage() {
  return <HelpCenterSupport />;
}
