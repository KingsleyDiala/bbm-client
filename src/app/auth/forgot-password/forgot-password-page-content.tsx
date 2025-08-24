import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import ForgotPasswordForm from './forgot-password-form';
import { getAuthTranslation } from '@/lib/server-translations';

export default async function ForgotPasswordPageContent() {
  const { t } = await getAuthTranslation();

  return (
    <AuthWrapperFour title={<>{t('pages.forgotPassword.subtitle')}</>}>
      <ForgotPasswordForm />
    </AuthWrapperFour>
  );
}
