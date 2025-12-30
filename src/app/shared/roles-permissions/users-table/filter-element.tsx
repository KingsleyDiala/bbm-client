'use client';

import { PiTrashDuotone, PiMagnifyingGlassBold } from 'react-icons/pi';
import { Text, Title } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ModalButton from '@/app/shared/modal-button';
import CreateUser from '@/app/shared/roles-permissions/create-user';
import { IFilterCriteria } from '@/hooks/use-table';
import { UserStatus } from '@/data/api/helper/user';
import dynamic from 'next/dynamic';
import Spinner from '@/components/ui/spinner';
import { useTranslations } from 'next-intl';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <Spinner />,
  }
);

const statusOptions = [
  {
    value: UserStatus.ACTIVE,
    name: UserStatus.ACTIVE,
    label: (
      <div className="flex items-center">
        <Badge color="success" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">
          {UserStatus.ACTIVE}
        </Text>
      </div>
    ),
  },
  {
    value: UserStatus.DEACTIVATED,
    name: UserStatus.DEACTIVATED,
    label: (
      <div className="flex items-center">
        <Badge color="danger" renderAsDot />
        <Text className="ms-2 font-medium text-red-dark">
          {UserStatus.DEACTIVATED}
        </Text>
      </div>
    ),
  },
  {
    value: UserStatus.PENDING,
    name: UserStatus.PENDING,
    label: (
      <div className="flex items-center">
        <Badge className="bg-gray-400" renderAsDot />
        <Text className="ms-2 font-medium text-gray-600">
          {UserStatus.PENDING}
        </Text>
      </div>
    ),
  },
];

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
};

export default function FilterElement({
  isFiltered,
  handleReset,
  filters,
  updateFilter,
  onSearch,
  searchTerm,
}: FilterElementProps) {
  const t = useTranslations('common.account.settings.usersTable.filters');

  return (
    <>
      <div className="relative z-50 mb-4 flex flex-wrap items-center justify-between gap-2.5 @container ">
        <Title as="h5" className="-order-6 basis-2/5 @xl:basis-auto sm:mr-4">
          {t('title')}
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
          placeholder={t('statusPlaceholder')}
        />
        <SelectDropdown
          name="Rolle filter"
          options={[]}
          withCheckBox
          withChips
          selectionMode="multiple"
          value={filters['roles'].value}
          placeholder={t('rolePlaceholder')}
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
            {t('resetButton')}
          </Button>
        )}
        <Input
          type="search"
          placeholder={t('searchPlaceholder')}
          value={searchTerm}
          onClear={() => onSearch('')}
          onChange={(event) => onSearch(event.target.value)}
          prefix={<PiMagnifyingGlassBold className="h-4 w-4" />}
          rounded="lg"
          clearable
          className="-order-4 w-full @xl:-order-5 @xl:ms-auto @xl:w-auto @4xl:-order-2 @4xl:w-[230px] @5xl:w-auto"
        />
        <div className="-order-5 flex basis-auto justify-end @xl:-order-4 @4xl:-order-1">
          <ModalButton
            label={t('createButton')}
            view={<CreateUser />}
            customSize="1000px"
            className="mt-0"
          />
        </div>
      </div>
    </>
  );
}
