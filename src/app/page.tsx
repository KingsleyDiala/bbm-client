import { routes } from '@/config/routes';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from './api/auth/[...nextauth]/auth-options';

export default async function RootPage() {
  const session = await getServerSession(authOptions);

  // If user is authenticated, redirect to the main dashboard
  if (session?.user) {
    redirect(routes.fsManager.fahrschule);
  }

  // If user is not authenticated, redirect to sign-in
  redirect(routes.auth.signIn);
}
