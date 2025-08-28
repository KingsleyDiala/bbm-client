import SignInPageContent from './sign-in-page-content';
import { metaObject } from '@/config/site.config';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/auth-options';
import { getUserLocale } from '@/lib/server-translations';

export const metadata = {
  ...metaObject('Anmelden'),
};

export default async function SignInPage() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect('/');
  }

  // Get server-side locale to pass down for hydration consistency
  const serverLocale = getUserLocale();

  return <SignInPageContent serverLocale={serverLocale} />;
}
