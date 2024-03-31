import React from 'react';
import { Tooltip } from '@/components/ui/tooltip';
import { Avatar } from '@/components/ui/avatar';
import { IoMail, IoCall } from 'react-icons/io5';
import { Button } from '@/components/ui/button';
import { routes } from '@/config/routes';
import { useRouter } from 'next/navigation';
import type { StudentType } from 'store/fs-manager/types';
import Link from 'next/link';

const ProfileCard = ({
  buttonAction,
  student,
}: {
  buttonAction: () => void;
  student: StudentType | undefined;
}) => {
  const router = useRouter();
  return (
    <div className="flex h-fit min-w-[350px] flex-col items-center gap-3 rounded-lg bg-gray-100 px-[20px] py-[40px] dark:bg-gray-200 dark:text-gray-800">
      <Avatar
        src="https://isomorphic-furyroad.s3.amazonaws.com/public/avatars-blur/avatar-01.webp"
        name="Profile Image"
        customSize={130}
        className="h-[70px] w-[70px]"
      />
      <div className="flex flex-col gap-2 text-center">
        <h3 className="text-2xl font-bold">
          {student?.first_name + ' ' + student?.last_name}
        </h3>
        <p className="text-sm">ID: {student?.id}</p>
        <h5 className="text-sm">Driving Student</h5>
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
              href={`mailto:${student?.email}`}
              className="cursor-pointer"
            >
              <IoMail
                className="hover:!border-gray-900 hover:text-gray-700"
                size={20}
              />
            </Link>
          </Tooltip>
          <Tooltip
            size="sm"
            content={() => 'Call Student'}
            placement="top"
            color="invert"
          >
            <Link
              target="_blank"
              rel="noopener noreferrer"
              href={`tel:${student?.telephone}`}
            >
              <IoCall
                className="hover:!border-gray-900 hover:text-gray-700"
                size={20}
              />
            </Link>
          </Tooltip>
        </div>
        <p className="text-sm">
          {student?.address} <br /> {student?.postcode} {student?.city}
        </p>
      </div>

      <Button
        onClick={() => {
          router.push(routes.fsManager.fahrschueler.update(`${student?.id}`));
          buttonAction();
        }}
        className="mt-5 w-[70%]"
      >
        Edit Student
      </Button>
    </div>
  );
};

export default ProfileCard;
