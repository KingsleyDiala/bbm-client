'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import SocialItems from '@/components/ui/social-shares';
import { usePathname, useRouter } from 'next/navigation';
import cn from '@/utils/class-names';
import { routes } from '@/config/routes';
import Logo from '@/components/logo';
import { signOut, useSession } from 'next-auth/react';
import React from 'react';

const ignoreBackButtonRoutes = [routes.accessDenied, routes.notFound];

export default function OtherPagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { push } = useRouter();
  const pathName = usePathname();
  let notIn = !ignoreBackButtonRoutes.includes(pathName);
  const session = useSession();

  console.log({ session });

  React.useEffect(() => {
    if (session?.data?.error === 'RefreshAccessTokenError') {
      signOut();
    }
  }, [session]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] dark:bg-gray-50">
      {/* sticky top header  */}
      <div className="sticky top-0 z-40 px-6 py-5 backdrop-blur-lg lg:backdrop-blur-none xl:px-10 xl:py-8">
        <div
          className={cn(
            'mx-auto flex max-w-[1520px] items-center',
            notIn ? 'justify-between' : 'justify-center'
          )}
        >
          <Link href={'/'}>
            <Logo className="max-w-40" />
          </Link>
          {notIn && (
            <Button
              variant="outline"
              size="sm"
              className="md:h-10 md:px-4 md:text-base"
              onClick={() => push(routes.auth.signIn)}
            >
              Einloggen
            </Button>
          )}
        </div>
      </div>
      {children}
      <SocialItems />
    </div>
  );
}
