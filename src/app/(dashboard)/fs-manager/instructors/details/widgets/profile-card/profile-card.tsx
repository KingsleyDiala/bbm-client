import React from 'react';
import { Tooltip } from '@/components/ui/tooltip';
import { Avatar } from '@/components/ui/avatar';
import { IoMail, IoCall } from 'react-icons/io5';
import { IoIosPerson } from 'react-icons/io';
import type { TInstructor } from 'store/fs-manager/types';
import Link from 'next/link';
import ModalButton from '@/app/shared/modal-button';
import { LuPencil } from 'react-icons/lu';
import CreateUpdateInstructorView from '../../../create-edit/components/container';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useCommonTranslation } from '@/hooks/use-translation';
import { PERMISSIONS } from '@/data/api/helper/auth';

const ProfileCard = ({
  instructor,
}: {
  instructor: TInstructor | undefined;
}) => {
  const { closeModal } = useStackedModal();
  const { t } = useCommonTranslation();
  return (
    <div className="flex h-fit min-w-[350px] flex-col items-center gap-3 rounded-lg bg-gray-100 px-[20px] py-[40px] dark:bg-gray-50 dark:text-gray-800">
      {instructor?.image?.url ? (
        <Avatar
          src={instructor?.image?.url}
          name={instructor?.first_name + ' ' + instructor?.last_name}
          customSize={130}
          className="h-[70px] w-[70px]"
        />
      ) : (
        <IoIosPerson className="h-[130px] w-[130px]" />
      )}
      <div className="flex flex-col gap-2 text-center">
        <h3 className="text-2xl font-bold">
          {instructor?.first_name + ' ' + instructor?.last_name}
        </h3>
        <p className="text-sm">ID: {instructor?.id}</p>
        <h5 className="text-sm">{t('entities.instructor')}</h5>
        <div className="flex items-center justify-center gap-4">
          <Tooltip
            size="sm"
            content={() => t('forms.labels.email')}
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
            content={() => t('forms.labels.telephone')}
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

      {/* RBAC: Edit button requires UPDATE_INSTRUCTORS permission */}
      <ModalButton
        title={t('edit') + ' ' + t('entities.instructor')}
        label={t('edit') + ' ' + t('entities.instructor')}
        customSize="1710px"
        icon={<LuPencil className="me-1.5 " />}
        color="primary"
        permission={PERMISSIONS.UPDATE_INSTRUCTORS}
        view={
          <CreateUpdateInstructorView
            instructor={instructor as any}
            onClose={closeModal}
          />
        }
        className="w-[90%] max-w-[1710px]"
      />
    </div>
  );
};

export default ProfileCard;
