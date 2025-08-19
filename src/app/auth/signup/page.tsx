import SignUpPageContent from './sign-up-page-content';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Registrieren'),
};

export default function SignUpPage() {
  return <SignUpPageContent />;
}
