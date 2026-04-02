import WebsiteTestimonialsView from '@/app/shared/website/testimonials/testimonials-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Website Bewertungen'),
};

export default function WebsiteTestimonialsPage() {
  return <WebsiteTestimonialsView />;
}
