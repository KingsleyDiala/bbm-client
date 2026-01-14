import { metaObject } from '@/config/site.config';
import dynamic from 'next/dynamic';

export const metadata = {
  ...metaObject('Kontakte'),
};

// Dynamically import the contacts view for better performance
const ContactsView = dynamic(
  () => import('@/app/shared/contacts/contacts-view'),
  { ssr: false }
);

export default function ContactsPage() {
  return <ContactsView />;
}
