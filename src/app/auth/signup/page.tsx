import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import SignUpForm from './sign-up-form';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Registrieren'),
};

export default function SignUpPage() {
  return (
    <AuthWrapperFour
      title="Werden Sie heute Mitglied! Profitieren Sie von besonderen Vorteilen und bleiben Sie auf dem Laufenden."
      isSocialLoginActive={true}
    >
      <SignUpForm />
    </AuthWrapperFour>
  );
}
