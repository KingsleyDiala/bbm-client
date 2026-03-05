import { redirect } from 'next/navigation';
import { routes } from '@/config/routes';

export default function RequestsIndexPage() {
  redirect(routes.fsManager.requests.leaveRequests);
}
