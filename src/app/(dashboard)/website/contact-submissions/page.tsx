import ContactSubmissionsView from '@/app/shared/website/contact-submissions/submissions-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Kontaktanfragen'),
};

export default function ContactSubmissionsPage() {
  return <ContactSubmissionsView />;
}
