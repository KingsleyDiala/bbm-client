import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import ForgotPasswordForm from './forgot-password-form';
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
  return (
    <AuthWrapperFour
      title={
        <>
          Hast du Probleme, dich anzumelden?
          <br className="hidden sm:inline-block" /> Dein Passwort zurücksetzen.
        </>
      }
    >
      <ForgotPasswordForm />
    </AuthWrapperFour>
  );
}
