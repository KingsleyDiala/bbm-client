import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import ForgetPasswordForm from './reset-password-form';
import { getAuthTranslation } from '@/lib/server-translations';

export default async function ResetPasswordPageContent() {
  const { t } = await getAuthTranslation();

  return (
    <AuthWrapperFour title={<>{t('pages.resetPassword.subtitle')}</>}>
      <ForgetPasswordForm />
    </AuthWrapperFour>
  );
}
