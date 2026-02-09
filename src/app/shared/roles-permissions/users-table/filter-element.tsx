'use client';

import { useMemo } from 'react';
import { PiTrashDuotone, PiMagnifyingGlassBold } from 'react-icons/pi';
import { Title } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ModalButton from '@/app/shared/modal-button';
import CreateUser from '@/app/shared/roles-permissions/create-user';
import { IFilterCriteria } from '@/hooks/use-table';
import { TUser, UserStatus } from '@/data/api/helper/user';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import Spinner from '@/components/ui/spinner';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <Spinner />,
  }
);

/**
 * Format role name from UPPER_CASE to Title Case
 */
function formatRoleName(name: string): string {
  return name
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

type FilterElementProps = {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[],
    filterType: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
  onSearch: (searchTerm: string) => void;
  searchTerm: string;
  canCreate: boolean;
  users: TUser[];
};

export default function FilterElement({
  isFiltered,
  handleReset,
  filters,
  updateFilter,
  onSearch,
  searchTerm,
  canCreate,
  users,
}: FilterElementProps) {
  const t = useTranslations('common.account.settings.usersTable');

  // Build localized status options
  const statusOptions = useMemo(
    () => [
      {
        value: UserStatus.ACTIVE,
        name: t(`status.${UserStatus.ACTIVE}`),
      },
      {
        value: UserStatus.DEACTIVATED,
        name: t(`status.${UserStatus.DEACTIVATED}`),
      },
      {
        value: UserStatus.PENDING,
        name: t(`status.${UserStatus.PENDING}`),
      },
    ],
    [t]
  );

  // Derive unique role options from user data (avoids MANAGE_ROLES permission requirement)
  const roleOptions = useMemo(() => {
    const roleMap = new Map<string, string>();
    users.forEach((user) => {
      user.roles?.forEach((accountRole) => {
        if (accountRole.role?.id && !roleMap.has(accountRole.role.id)) {
          roleMap.set(accountRole.role.id, accountRole.role.name);
        }
      });
    });
    return Array.from(roleMap, ([id, name]) => ({
      value: id,
      name: formatRoleName(name),
    }));
  }, [users]);

  return (
    <>
      <div className="relative z-50 mb-4 flex flex-wrap items-center justify-between gap-2.5 @container ">
        <Title as="h5" className="-order-6 basis-2/5 @xl:basis-auto sm:mr-4">
          {t('filters.title')}
        </Title>
        <SelectDropdown
          name="Status filter"
          className=" -order-3 w-full min-w-[300px] max-w-[300px] @[25rem]:w-[calc(calc(100%_-_10px)_/_2)] @4xl:-order-5 @4xl:w-auto"
          options={statusOptions}
          value={filters['status'].value}
          returnType="string"
          onChange={(value) => {
            updateFilter('status', value as string, 'string');
          }}
          placeholder={t('filters.statusPlaceholder')}
        />
        <SelectDropdown
          name="Role filter"
          options={roleOptions}
          withCheckBox
          withChips
          selectionMode="multiple"
          value={filters['roles'].value}
          placeholder={t('filters.rolePlaceholder')}
          className=" @4xl:-auto -order-2 w-full min-w-[300px] max-w-[300px] @[25rem]:w-[calc(calc(100%_-_10px)_/_2)] @4xl:-order-4 @4xl:w-auto"
          onChange={(value: any) => {
            updateFilter('roles', value, 'array');
          }}
          returnType="array"
        />

        {isFiltered && (
          <Button
            size="sm"
            onClick={handleReset}
            className="-order-1 h-8 w-full bg-gray-200/70 @4xl:-order-4 @4xl:w-auto"
            variant="flat"
          >
            <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />{' '}
            {t('filters.resetButton')}
          </Button>
        )}
        <Input
          type="search"
          color="primary"
          placeholder={t('filters.searchPlaceholder')}
          value={searchTerm}
          onClear={() => onSearch('')}
          onChange={(event) => onSearch(event.target.value)}
          prefix={<PiMagnifyingGlassBold className="h-4 w-4" />}
          rounded="lg"
          clearable
          className="-order-4 w-full @xl:-order-5 @xl:ms-auto @xl:w-auto @4xl:-order-2 @4xl:w-[230px] @5xl:w-auto"
        />
        {canCreate && (
          <div className="-order-5 flex basis-auto justify-end @xl:-order-4 @4xl:-order-1">
            <ModalButton
              label={t('filters.createButton')}
              view={<CreateUser />}
              customSize="1000px"
              className="mt-0"
              modalClassName="px-6 py-2"
            />
          </div>
        )}
      </div>
    </>
  );
}
