import React from 'react';
import { Tooltip } from '@/components/ui/tooltip';
import { Avatar } from '@/components/ui/avatar';
import { IoMail, IoCall } from 'react-icons/io5';
import { Button } from '@/components/ui/button';
import { routes } from '@/config/routes';
import { useRouter } from 'next/navigation';
import type { TInstructor } from 'store/fs-manager/types';
import Link from 'next/link';

const ProfileCard = ({
  instructor,
}: {
  instructor: TInstructor | undefined;
}) => {
  const router = useRouter();
  return (
    <div className="flex h-fit min-w-[350px] flex-col items-center gap-3 rounded-lg bg-gray-100 px-[20px] py-[40px] dark:bg-gray-200 dark:text-gray-800">
      <Avatar
        // @ts-ignore
        src={instructor?.image?.url}
        name="Profile Image"
        customSize={130}
        className="h-[70px] w-[70px]"
      />
      <div className="flex flex-col gap-2 text-center">
        <h3 className="text-2xl font-bold">
          {instructor?.first_name + ' ' + instructor?.last_name}
        </h3>
        <p className="text-sm">ID: {instructor?.id}</p>
        <h5 className="text-sm">Fahrlehrer</h5>
        <div className="flex items-center justify-center gap-4">
          <Tooltip
            size="sm"
            content={() => 'Send Email'}
            placement="top"
            color="invert"
          >
            <Link
              target="_blank"
              rel="noopener noreferrer"
              href={`mailto:${instructor?.email}`}
              className="cursor-pointer"
            >
              <IoMail
                className="hover:!border-gray-900 hover:text-primary"
                size={20}
              />
            </Link>
          </Tooltip>
          <Tooltip
            size="sm"
            content={() => 'Call TStudent'}
            placement="top"
            color="invert"
          >
            <Link
              target="_blank"
              rel="noopener noreferrer"
              href={`tel:${instructor?.telephone}`}
            >
              <IoCall
                className="hover:!border-gray-900 hover:text-primary"
                size={20}
              />
            </Link>
          </Tooltip>
        </div>
        <p className="text-sm">
          {instructor?.address}, <br /> {instructor?.postcode}{' '}
          {instructor?.city}
        </p>
      </div>

      <Button
        onClick={() => {
          router.push(routes.fsManager.fahrlehrer.update(`${instructor?.id}`));
        }}
        className="mt-5 w-[70%] bg-primary hover:bg-primary-dark dark:text-gray-900"
        variant="solid"
      >
        Fahrlehrer bearbeiten
      </Button>
    </div>
  );
};

export default ProfileCard;
