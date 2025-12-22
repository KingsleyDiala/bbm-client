import OverdueInvoicesView from '@/components/payment-reminders/overdue-invoices-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Offene Rechnungen'),
};

export default function OverdueInvoicesPage() {
  return <OverdueInvoicesView />;
}
