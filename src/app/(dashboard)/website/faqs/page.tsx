import WebsiteFaqsView from '@/app/shared/website/faqs/faqs-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Website FAQs'),
};

export default function WebsiteFaqsPage() {
  return <WebsiteFaqsView />;
}
