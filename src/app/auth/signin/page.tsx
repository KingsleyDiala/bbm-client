import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import SignInForm from './sign-in-form';
import { metaObject } from '@/config/site.config';
import { getSession } from 'next-auth/react';

export const metadata = {
  ...metaObject('Sign In'),
};

export default async function SignInPage() {

  const session = await getSession();

  console.log(session);

  if (session?.user) {
    return {
      redirect: {
        destination: '/',
        permanent: false,
      },
    };
  }
  return (
    <AuthWrapperFour
      title={
        <>
          Welcome Back! <br /> Sign in with your credentials.
        </>
      }
      isSignIn
      isSocialLoginActive={true}
    >
      <SignInForm />
    </AuthWrapperFour>
  );
}
