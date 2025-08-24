import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import SignUpForm from './sign-up-form';
import { getAuthTranslation } from '@/lib/server-translations';

export default async function SignUpPageContent() {
  const { t } = await getAuthTranslation();

  return (
    <AuthWrapperFour
      title={t('pages.signUp.subtitle')}
      isSocialLoginActive={true}
    >
      <SignUpForm />
    </AuthWrapperFour>
  );
}
