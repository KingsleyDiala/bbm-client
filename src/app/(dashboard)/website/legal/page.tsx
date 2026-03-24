import WebsiteLegalView from '@/app/shared/website/legal/legal-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Rechtliche Seiten'),
};

export default function WebsiteLegalPage() {
  return <WebsiteLegalView />;
}
