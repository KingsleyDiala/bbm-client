import { redirect } from 'next/navigation';
import { routes } from '@/config/routes';

export default function WebsitePage() {
  redirect(routes.website.content);
}
