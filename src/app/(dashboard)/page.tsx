import FileDashboard from '@/app/shared/file/dashboard';
import { metaObject } from '@/config/site.config';
export const metadata = {
  ...metaObject(),
};

export default async  function FileDashboardPage() {
  return <FileDashboard />;
}
