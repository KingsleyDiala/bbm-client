import FinancialSettingsView from '@/app/shared/finsuite/financial-settings-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Finanzielle Einstellungen'),
};

export default function FinancialSettingsPage() {
  return (
    <div className="@container">
      <FinancialSettingsView />
    </div>
  );
}
