import InvoiceTable from '@/app/shared/finsuite/invoices/table';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Rechnungen'),
};

export default function InvoicesPage() {
  return (
    <div className="@container">
      <InvoiceTable className="mt-4" />
    </div>
  );
}
