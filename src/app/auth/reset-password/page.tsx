import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import ForgetPasswordForm from './reset-password-form';
import { routes } from '@/config/routes';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { validateToken } from '@/utils/validators/validate-token';
import ExpiredTokenPage from '@/app/(other-pages)/expired-token/page';
import { authOptions } from '@/app/api/auth/[...nextauth]/auth-options';

export default async function ResetPassword({
  searchParams,
}: {
  params: Record<string, string | string[] | undefined>;
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const session = await getServerSession(authOptions);

  if (!searchParams.token) {
    redirect(routes.auth.forgotPassword);
  } else {
    const token = Array.isArray(searchParams.token)
      ? searchParams.token[0]
      : searchParams.token;
    const isValid = await validateToken({ token });
    if (!isValid) {
      return <ExpiredTokenPage />;
    }
  }
  // Redirect to home if user is authenticated
  if (session?.user) {
    // redirect(routes.home);
  }

  return (
    <AuthWrapperFour
      title={
        <>
          Neues Passwort erstellen, <br className="hidden sm:inline-block" />
          um Ihr Passwort zurückzusetzen.
        </>
      }
    >
      <ForgetPasswordForm />
    </AuthWrapperFour>
  );
}
