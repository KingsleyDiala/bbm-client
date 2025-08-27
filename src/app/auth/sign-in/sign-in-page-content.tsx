import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import SignInForm from './sign-in-form';
import { getAuthTranslation } from '@/lib/server-translations';
import { type SupportedLocale } from '@/utils/translation-helpers';

interface SignInPageContentProps {
  locale?: SupportedLocale;
}

export default async function SignInPageContent({
  locale,
}: SignInPageContentProps) {
  const { t } = await getAuthTranslation(locale);

  return (
    <AuthWrapperFour
      title={t('pages.signIn.subtitle')}
      isSignIn
      isSocialLoginActive={false}
    >
      <SignInForm />
    </AuthWrapperFour>
  );
}
