'use client';

import { Avatar } from '@/components/ui/avatar';
import { Popover } from '@/components/ui/popover';
import { Title, Text } from '@/components/ui/text';
import { routes } from '@/config/routes';
import cn from '@/utils/class-names';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import SignOut from '@/components/sign-out';
import { useQuery } from 'react-query';
import { useAuth } from '@/lib/auth-context';
import userApi from '@/data/api/general/user-api';
import toast from 'react-hot-toast';
import { TUser } from '@/data/api/helper/user';
import { Skeleton } from '@/components/ui/skeleton';
import { useCommonTranslation } from '@/hooks/use-translation';

function useTranslatedMenuItems() {
  const { t } = useCommonTranslation();

  return [
    {
      name: t('myProfile'),
      href: routes.account.personalInformation,
    },
    {
      name: t('accountSettings'),
      href: routes.account.profileSettings,
    },
    {
      name: t('activityLog'),
      href: '#',
    },
  ];
}

function DropdownMenu(props: { user?: TUser; isLoading: boolean }) {
  const translatedMenuItems = useTranslatedMenuItems();

  return (
    <div className="w-full text-left rtl:text-right">
      <div className="flex items-center border-b border-gray-300 px-6 pb-5 pt-6">
        {props.isLoading ? (
          <Skeleton className={cn('!h-9 w-9 rounded-full sm:!h-10 sm:w-10')} />
        ) : (
          <Avatar
            src={props.user?.image?.url ?? ''}
            name={`${props.user?.first_name} ${props.user?.last_name}`}
            color="invert"
          />
        )}
        <div className="ms-3">
          {props.isLoading ? (
            <>
              <Skeleton className="mb-2 h-3 w-48" />
              <Skeleton className="h-3 w-32" />
            </>
          ) : (
            <>
              <Title as="h6" className="font-semibold">
                {`${props.user?.first_name} ${props.user?.last_name}`}
              </Title>
              <Text className="text-gray-600">{props.user?.email}</Text>
            </>
          )}
        </div>
      </div>
      <div className="grid px-3.5 py-3.5 font-medium text-gray-700">
        {translatedMenuItems.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className="group my-0.5 flex items-center rounded-md px-2.5 py-2 hover:bg-gray-100 focus:outline-none hover:dark:bg-gray-0"
          >
            {item.name}
          </Link>
        ))}
      </div>
      <div className="border-t border-gray-300 px-6 pb-6 pt-5">
        <SignOut />
      </div>
    </div>
  );
}

export default function ProfileMenu({
  buttonClassName,
  avatarClassName,
}: {
  buttonClassName?: string;
  avatarClassName?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { user: authUser, isAuthenticated } = useAuth();
  const { t } = useCommonTranslation();

  const userId = authUser?.id;

  const user = useQuery({
    queryKey: [userId, 'user'],
    queryFn: () => userApi.getOne(userId ?? ''),
    onError: () => toast.error(t('userLoadError')),
    enabled: !!userId,
  });

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Handle the nested data structure from API response
  const userData = (user.data as any)?.data?.data as TUser | undefined;

  // DEBUG: Log auth state to help diagnose profile picture issue
  useEffect(() => {
    console.log('[ProfileMenu Debug]', {
      isAuthenticated,
      authUser: authUser
        ? {
            id: authUser.id,
            email: authUser.email,
            name: authUser.name,
          }
        : null,
      userId,
      userQueryStatus: user.status,
      userData: userData
        ? {
            id: userData.id,
            email: userData.email,
            imageUrl: userData?.image?.url,
          }
        : null,
    });
  }, [isAuthenticated, authUser, userId, user.status, userData]);

  // Don't render the profile menu if user is not authenticated
  if (!isAuthenticated) {
    console.log('[ProfileMenu] Not rendering - user not authenticated');
    return null;
  }

  return (
    <Popover
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      content={() => (
        <DropdownMenu isLoading={user.isLoading} user={userData} />
      )}
      shadow="sm"
      placement="bottom-end"
      className="z-50 w-[300px] p-0 dark:bg-gray-50 [&>svg]:dark:fill-gray-50"
    >
      <button
        className={cn(
          'w-9 shrink-0 rounded-full outline-none focus-visible:ring-[1.5px] focus-visible:ring-gray-400 focus-visible:ring-offset-2 active:translate-y-px sm:w-10',
          buttonClassName
        )}
      >
        {user.isLoading || user.isRefetching ? (
          <Skeleton
            className={cn(
              '!h-9 w-9 rounded-full sm:!h-10 sm:w-10',
              avatarClassName
            )}
          />
        ) : (
          <Avatar
            src={userData?.image?.url ?? ''}
            name={`${userData?.first_name} ${userData?.last_name}`}
            color="invert"
            className={cn('!h-9 w-9 sm:!h-10 sm:w-10', avatarClassName)}
          />
        )}
      </button>
    </Popover>
  );
}
