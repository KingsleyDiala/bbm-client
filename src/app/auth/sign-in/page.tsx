import SignInPageContent from './sign-in-page-content';
import { metaObject } from '@/config/site.config';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/auth-options';
import { getUserLocale } from '@/lib/server-translations';
import { headers } from 'next/headers';

export const metadata = {
  ...metaObject('Anmelden'),
};

export default async function SignInPage() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect('/');
  }

  // Get user's locale from cookies for server-side rendering
  const headersList = headers();
  const request = new Request('', {
    headers: headersList,
  });
  const userLocale = getUserLocale(request);

  return <SignInPageContent locale={userLocale} />;
}
