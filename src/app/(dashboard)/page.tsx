import { routes } from '@/config/routes';
import { metaObject } from '@/config/site.config';
import { redirect } from 'next/navigation';

export const metadata = {
  ...metaObject(),
};

export default async function FileDashboardPage() {
  // Server-side redirect to the main fahrschule dashboard
  redirect(routes.fsManager.fahrschule);
}
