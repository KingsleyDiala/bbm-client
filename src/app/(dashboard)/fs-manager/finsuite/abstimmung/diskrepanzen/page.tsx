import DiscrepanciesTable from '@/app/shared/finsuite/reconciliation/discrepancies/table';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Diskrepanzen'),
};

export default function DiscrepanciesPage() {
  return (
    <div className="@container">
      <DiscrepanciesTable className="mt-4" />
    </div>
  );
}
