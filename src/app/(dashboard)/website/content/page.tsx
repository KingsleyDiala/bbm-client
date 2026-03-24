import WebsiteContentView from '@/app/shared/website/content/content-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Website-Inhalte'),
};

export default function WebsiteContentPage() {
  return <WebsiteContentView />;
}
