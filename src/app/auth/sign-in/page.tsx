import SignInPageContent from './sign-in-page-content';
import { metaObject } from '@/config/site.config';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { getUserLocale } from '@/lib/server-translations';

export const metadata = {
  ...metaObject('Anmelden'),
};

export default async function SignInPage() {
  // Check if user is authenticated using our new cookie-based auth
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('accessToken')?.value;

  if (accessToken) {
    redirect('/');
  }

  // Get server-side locale to pass down for hydration consistency
  const serverLocale = await getUserLocale();

  return <SignInPageContent serverLocale={serverLocale} />;
}
