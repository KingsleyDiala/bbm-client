import ForgotPasswordPageContent from './forgot-password-page-content';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { routes } from '@/config/routes';

export default async function ForgotPassword() {
  // Check if user is authenticated using our new cookie-based auth
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('accessToken')?.value;

  if (accessToken) {
    redirect(routes.home);
  }
  return <ForgotPasswordPageContent />;
}
