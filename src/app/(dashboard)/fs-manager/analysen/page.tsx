import { metaObject } from '@/config/site.config';
import AnalyticsDashboardView from './view';

export const metadata = {
  ...metaObject('Analysen'),
};

export default function AnalyticsPage() {
  return <AnalyticsDashboardView />;
}
