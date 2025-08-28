import SignUpPageContent from './sign-up-page-content';
import { metaObject } from '@/config/site.config';
import { redirect } from 'next/navigation';

export const metadata = {
  ...metaObject('Registrieren'),
};

export default function SignUpPage() {
  redirect('/auth/sign-in');
  return <SignUpPageContent />;
}
