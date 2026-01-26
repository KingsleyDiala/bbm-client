import { metaObject } from '@/config/site.config';
import HelpCenterFaqs from '@/app/shared/help-center/help-center-faqs';

export const metadata = {
  ...metaObject('FAQs'),
};

export default function FaqsPage() {
  return <HelpCenterFaqs />;
}
