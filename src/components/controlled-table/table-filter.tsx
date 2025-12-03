'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { ToggleColumns } from '@/components/ui/table';
import { PiMagnifyingGlassBold, PiFunnel, PiXBold } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import { Input } from '@/components/ui/input';
import { Title } from '@/components/ui/text';
import cn from '@/utils/class-names';
import { useMedia } from '@/hooks/use-media';
import { useTranslations } from 'next-intl';
import SimpleBar from 'simplebar-react';

const Drawer = dynamic(
  () => import('@/components/ui/drawer').then((module) => module.Drawer),
  { ssr: false }
);

function FilterDrawerView({
  isOpen,
  drawerTitle,
  setOpenDrawer,
  children,
}: React.PropsWithChildren<{
  drawerTitle?: string;
  hasSearched?: boolean;
  setOpenDrawer: React.Dispatch<React.SetStateAction<boolean>>;
  isOpen?: boolean;
}>) {
  const t = useTranslations('common');

  return (
    <Drawer
      isOpen={isOpen ?? false}
      onClose={() => setOpenDrawer(false)}
      overlayClassName="dark:bg-opacity-20 dark:bg-gray-0 backdrop-blur-md"
      containerClassName="dark:bg-gray-50"
    >
      <div className="flex h-full flex-col p-5">
        <div className="-mx-5 mb-6 flex items-center justify-between border-b border-gray-200 px-5 pb-4">
          <Title as="h5">{drawerTitle}</Title>
          <ActionIcon
            size="sm"
            rounded="full"
            variant="text"
            title={t('actions.close')}
            onClick={() => setOpenDrawer(false)}
          >
            <PiXBold className="h-4 w-4" />
          </ActionIcon>
        </div>
        <div className="flex-grow">
          <SimpleBar className="h-[calc(100vh-160px)] min-h-[200px]">
            <div className="grid grid-cols-1 gap-6 [&_.price-field>span.mr-2]:mb-1.5 [&_.price-field]:flex-col [&_.price-field]:items-start [&_.react-datepicker-wrapper]:w-full [&_.react-datepicker-wrapper_.w-72]:w-full [&_.text-gray-500]:text-gray-700 [&_button.h-9]:h-10 sm:[&_button.h-9]:h-11 [&_label>.h-9]:h-10 sm:[&_label>.h-9]:h-11 [&_label>.w-24.h-9]:w-full">
              {children}
            </div>
          </SimpleBar>
        </div>
        <Button
          size="lg"
          onClick={() => setOpenDrawer(false)}
          className="mt-5 h-11 w-full bg-primary text-sm hover:bg-primary-dark dark:text-gray-900"
        >
          {t('actions.showResults')}
        </Button>
      </div>
    </Drawer>
  );
}

export type TableFilterProps = {
  searchTerm: string;
  onSearchClear: () => void;
  onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  columns: { [key: string]: any }[];
  checkedColumns: string[];
  setCheckedColumns: React.Dispatch<React.SetStateAction<string[]>>;
  hideIndex?: number;
  children?: React.ReactNode;
  drawerTitle?: string;
  hasSearched?: boolean;
  showSearchOnTheRight?: boolean;
  enableDrawerFilter?: boolean;
  menu?: React.ReactNode;
  hideColumToggle?: boolean;
  showSearch?: boolean;
  mediumScreen?: string;
};

export default function TableFilter({
  searchTerm,
  onSearchClear,
  onSearchChange,
  columns,
  checkedColumns,
  setCheckedColumns,
  hideIndex,
  drawerTitle,
  hasSearched,
  enableDrawerFilter = false,
  showSearchOnTheRight = false,
  menu,
  showSearch = true,
  children,
  mediumScreen = '1860px',
  hideColumToggle,
}: TableFilterProps) {
  const [openDrawer, setOpenDrawer] = useState(false);
  const isMediumScreen = useMedia(`(max-width: ${mediumScreen})`, false);
  const t = useTranslations('common');

  // Use translation for default drawer title if none provided
  const translatedDrawerTitle = drawerTitle || t('tableFilter.title');

  return (
    <div className="table-filter mb-4 flex items-center justify-between">
      <div className="flex items-center gap-4 overflow-hidden">
        {showSearch && !showSearchOnTheRight ? (
          <Input
            type="search"
            placeholder={t('forms.placeholders.searchGeneral')}
            value={searchTerm}
            color="primary"
            onClear={onSearchClear}
            onChange={onSearchChange}
            inputClassName="h-9"
            clearable={true}
            prefix={<PiMagnifyingGlassBold className="h-4 w-4" />}
            className="min-w-[300px]"
          />
        ) : null}

        {showSearchOnTheRight && enableDrawerFilter ? (
          <>{menu ? menu : null}</>
        ) : null}

        {children && (
          <>
            {/* Always include the drawer, toggled by the button */}
            <FilterDrawerView
              isOpen={openDrawer}
              setOpenDrawer={setOpenDrawer}
              drawerTitle={translatedDrawerTitle}
              hasSearched={hasSearched}
            >
              {children} {/* Full FilterElement */}
            </FilterDrawerView>

            {/* Show limited filters inline on larger screens if desired */}
            {!isMediumScreen && (
              <div
                className={cn(
                  'relative flex w-auto items-center overflow-hidden'
                )}
              >
                <div className="flex w-fit items-center gap-5 px-5">
                  {React.cloneElement(children as React.ReactElement, {
                    limitFilters: true,
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <div className="ms-4 flex flex-shrink-0 items-center">
        {showSearch && showSearchOnTheRight ? (
          <Input
            type="search"
            placeholder={t('forms.placeholders.searchGeneral')}
            value={searchTerm}
            onClear={onSearchClear}
            onChange={onSearchChange}
            inputClassName="h-9"
            clearable={true}
            prefix={<PiMagnifyingGlassBold className="h-4 w-4" />}
            className="me-2.5"
          />
        ) : null}

        {/* Always show the Filters button, always toggles drawer */}
        <Button
          onClick={() => setOpenDrawer((prev) => !prev)}
          variant={'outline'}
          className={cn('me-2.5 h-9 pe-3 ps-2.5')}
        >
          <PiFunnel className="me-1.5 h-[18px] w-[18px]" strokeWidth={1.7} />
          {t('tableFilter.filters')}
        </Button>

        {!hideColumToggle && (
          <ToggleColumns
            columns={columns}
            checkedColumns={checkedColumns}
            setCheckedColumns={setCheckedColumns}
            hideIndex={hideIndex}
            t={t}
          />
        )}
      </div>
    </div>
  );
}
