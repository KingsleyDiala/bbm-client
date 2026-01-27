import ResetPasswordPageContent from './reset-password-page-content';
import { routes } from '@/config/routes';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { validateToken } from '@/utils/validators/validate-token';
import ExpiredTokenPage from '@/(other-pages)/expired-token/page';

export default async function ResetPassword({
  searchParams,
}: {
  params: Record<string, string | string[] | undefined>;
  searchParams: Record<string, string | string[] | undefined>;
}) {
  // Check if user is authenticated using our new cookie-based auth
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('accessToken')?.value;

  // Redirect to home if user is authenticated
  if (accessToken) {
    redirect(routes.home);
  }

  if (!searchParams.token) {
    redirect(routes.auth.forgotPassword);
  }

  const token = Array.isArray(searchParams.token)
    ? searchParams.token[0]
    : searchParams.token;

  const isValid = await validateToken({ token });
  if (!isValid) {
    return <ExpiredTokenPage />;
  }

  return <ResetPasswordPageContent />;
}
