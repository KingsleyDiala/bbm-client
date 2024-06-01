import FileDashboard from '@/app/shared/file/dashboard';
import { metaObject } from '@/config/site.config';
import WelcomePage from '../(other-pages)/welcome/page';
import { getServerSession } from 'next-auth';
export const metadata = {
  ...metaObject(),
};

export default async function FileDashboardPage() {
  const session = await getServerSession();

  if (!session?.user) {
    return <WelcomePage />;
  } else {
    return <FileDashboard />;
  }
};