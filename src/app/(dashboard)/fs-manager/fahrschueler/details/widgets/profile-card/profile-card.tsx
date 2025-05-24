import React from 'react';
import { Tooltip } from '@/components/ui/tooltip';
import { Avatar } from '@/components/ui/avatar';
import { IoMail, IoCall } from 'react-icons/io5';
import { Button } from '@/components/ui/button';
import type { TStudent } from 'store/fs-manager/types';
import Link from 'next/link';
import { IoIosPerson } from 'react-icons/io';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import CreateStudentFormView from '../../../create-edit/components/container';
import { useTheme } from 'next-themes';

const ProfileCard = ({ student }: { student: TStudent | undefined }) => {
  const { openModal, closeModal } = useCustomModal();
  const theme = useTheme();

  const handleUpdateStudent = () => {
    openModal({
      view: <CreateStudentFormView onClose={closeModal} student={student} />,
      size: '5xl',
      className: 'max-w-[1710px]',
      isDismissible: false,
      backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
    });
  };
  return (
    <div className="flex h-fit min-w-[350px] flex-col items-center gap-3 rounded-lg bg-gray-100 px-[20px] py-[40px] dark:bg-gray-50 dark:text-gray-800">
      {student?.image?.url ? (
        <Avatar
          src={student?.image?.url ?? ''}
          name={student?.first_name + ' ' + student?.last_name}
          customSize={130}
          className="h-[70px] w-[70px]"
        />
      ) : (
        <IoIosPerson className="h-[130px] w-[130px]" />
      )}
      <div className="flex flex-col gap-2 text-center">
        <h3 className="text-2xl font-bold">
          {student?.first_name + ' ' + student?.last_name}
        </h3>
        <p className="text-sm">ID: {student?.id}</p>
        <h5 className="text-sm">Fahrschüler</h5>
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
                className=" hover:!border-gray-900 hover:text-primary "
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
              href={`tel:${student?.telephone}`}
            >
              <IoCall
                className=" hover:!border-gray-900 hover:text-primary"
                size={20}
              />
            </Link>
          </Tooltip>
        </div>
        <p className="text-sm">
          {student?.address} <br /> {student?.postcode} {student?.city}
        </p>
      </div>

      {student && (
        <Button
          onClick={handleUpdateStudent}
          className="mt-5 w-[70%] bg-primary hover:bg-primary-dark active:!bg-primary-dark dark:text-gray-900"
        >
          Schüler bearbeiten
        </Button>
      )}
    </div>
  );
};

export default ProfileCard;
