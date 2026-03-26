import React, { useCallback } from 'react';
import dynamic from 'next/dynamic';
// Dynamically import StudentEditForm for performance
const StudentEditForm = dynamic(() => import('../../../edit'), { ssr: false });
import { Tooltip } from '@/components/ui/tooltip';
import { Avatar } from '@/components/ui/avatar';
import { IoMail, IoCall } from 'react-icons/io5';
import { Button } from '@/components/ui/button';
import type { TStudent } from 'store/fs-manager/types';
import Link from 'next/link';
import { IoIosPerson } from 'react-icons/io';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useTranslations } from 'next-intl';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useQuery } from '@tanstack/react-query';
import { accountApi } from '@/utils/api-core';
import cn from '@/utils/class-names';
import { useCommonTranslation } from '@/hooks/use-translation';

const ProfileCard = ({ student }: { student: TStudent | undefined }) => {
  const { openModal, closeModal } = useStackedModal();
  const t = useTranslations('dashboard');
  const { t: tCommon } = useCommonTranslation();

  // RBAC: Check if user can update students
  const { canUpdate } = useEntityPermissions('students');

  // Fetch account status
  const { data: accountData, isError } = useQuery({
    queryKey: ['student-account', student?.id],
    queryFn: async () => {
      const res = await accountApi.get(
        `/accounts/entity/STUDENT/${student?.id}`
      );
      return res.data?.data;
    },
    enabled: !!student?.id,
    staleTime: 60_000,
    retry: false,
  });

  const accountStatus = isError ? null : getAccountStatus(accountData);

  // Memoized modal opener for performance
  const handleUpdateStudent = useCallback(() => {
    if (!student) return;
    openModal(
      <StudentEditForm
        student={student}
        onSuccess={closeModal}
        onCancel={closeModal}
      />,
      {
        className: 'max-w-[1710px]',
      }
    );
  }, [openModal, closeModal, student]);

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
        <h5 className="text-sm">{t('profile.studentRole')}</h5>
        {accountStatus && <AccountStatusBadge status={accountStatus} t={tCommon} />}
        <div className="flex items-center justify-center gap-4">
          <Tooltip
            size="sm"
            content={() => t('profile.sendEmail')}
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
            content={() => t('profile.callStudent')}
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

      {/* RBAC: Only show edit button if user has update permission */}
      {student && canUpdate && (
        <Button
          onClick={handleUpdateStudent}
          className="mt-5 w-[70%] bg-primary hover:bg-primary-dark active:!bg-primary-dark dark:text-gray-900"
        >
          {t('profile.editStudent')}
        </Button>
      )}
    </div>
  );
};

export default ProfileCard;

type AccountStatusType =
  | 'active'
  | 'pending_verification'
  | 'pending_password'
  | 'no_account';

interface AccountEntityData {
  id: string;
  email: string;
  email_verified: boolean;
  has_password: boolean;
  entity_type: string;
  entity_id: string;
  is_active: boolean;
}

function getAccountStatus(account: AccountEntityData | undefined): AccountStatusType {
  if (!account) return 'no_account';
  if (!account.email_verified) return 'pending_verification';
  if (!account.has_password) return 'pending_password';
  return 'active';
}

const statusConfig: Record<
  AccountStatusType,
  { colorClass: string; translationKey: string }
> = {
  active: {
    colorClass: 'bg-green-100 text-green-700',
    translationKey: 'accountStatus.active',
  },
  pending_verification: {
    colorClass: 'bg-amber-100 text-amber-700',
    translationKey: 'accountStatus.pendingVerification',
  },
  pending_password: {
    colorClass: 'bg-blue-100 text-blue-700',
    translationKey: 'accountStatus.pendingPassword',
  },
  no_account: {
    colorClass: 'bg-gray-200 text-gray-600',
    translationKey: 'accountStatus.noAccount',
  },
};

function AccountStatusBadge({
  status,
  t,
}: {
  status: AccountStatusType;
  t: (key: any) => string;
}) {
  const config = statusConfig[status];
  return (
    <span
      className={cn(
        'inline-block rounded-full px-3 py-0.5 text-xs font-medium',
        config.colorClass
      )}
    >
      {t(config.translationKey)}
    </span>
  );
}
