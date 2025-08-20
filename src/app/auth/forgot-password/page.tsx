import ForgotPasswordPageContent from './forgot-password-page-content';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { routes } from '@/config/routes';
import { authOptions } from '@/app/api/auth/[...nextauth]/auth-options';

export default async function ForgotPassword() {
  const session = await getServerSession(authOptions);
  // Redirect to home if user is authenticated
  if (session?.user) {
    redirect(routes.home);
  }
  return <ForgotPasswordPageContent />;
}
