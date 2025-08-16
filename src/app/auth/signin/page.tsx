import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import SignInForm from './sign-in-form';
import { metaObject } from '@/config/site.config';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/auth-options';

export const metadata = {
  ...metaObject('Anmelden'),
};

export default async function SignInPage() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect('/');
  }
  return (
    <AuthWrapperFour
      title={
        <>
          Willkommen zurück! <br /> Mit Zugangsdaten anmelden.
        </>
      }
      isSignIn
      isSocialLoginActive={false}
    >
      <SignInForm />
    </AuthWrapperFour>
  );
}
