'use client';

import React, { useState } from 'react';
import { ToggleColumns } from '@/components/ui/table';
import { PiMagnifyingGlassBold, PiFunnel } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Title } from '@/components/ui/text';
import cn from '@/utils/class-names';
import { useMedia } from '@/hooks/use-media';
import { useTranslations } from 'next-intl';
import SimpleBar from 'simplebar-react';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
} from '@heroui/react';
import { useTheme } from 'next-themes';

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
  const theme = useTheme();

  const backdropClass =
    theme.resolvedTheme === 'dark'
      ? 'dark:bg-[#292f46]/50 dark:backdrop-opacity-40'
      : 'bg-gradient-to-t from-zinc-900 to-zinc-900/10 backdrop-opacity-20';

  return (
    <Drawer
      isOpen={isOpen ?? false}
      onClose={() => setOpenDrawer(false)}
      onOpenChange={() => setOpenDrawer((prev) => !prev)}
      size="md"
      backdrop={theme.resolvedTheme === 'dark' ? 'blur' : 'opaque'}
      hideCloseButton
      classNames={{
        base: 'data-[placement=right]:sm:m-2 border-gray-200 border-1 data-[placement=left]:sm:m-2 bg-gray-100 dark:bg-gray-0 rounded-medium',
        backdrop: backdropClass,
      }}
    >
      <DrawerContent>
        <DrawerHeader className="border-b border-gray-200">
          <Title as="h5">{drawerTitle}</Title>
        </DrawerHeader>
        <DrawerBody className="px-3">
          <SimpleBar className="h-[calc(100vh-200px)] min-h-[200px]">
            <div className="grid grid-cols-1 gap-6 px-0 py-4 [&_.price-field>span.mr-2]:mb-1.5 [&_.price-field]:flex-col [&_.price-field]:items-start [&_.react-datepicker-wrapper]:w-full [&_.react-datepicker-wrapper_.w-72]:w-full [&_.text-gray-500]:text-gray-700 [&_button.h-9]:h-10 sm:[&_button.h-9]:h-11 [&_label>.h-9]:h-10 sm:[&_label>.h-9]:h-11 [&_label>.w-24.h-9]:w-full [&_.w-44]:w-full">
              {children}
            </div>
          </SimpleBar>
        </DrawerBody>
        <DrawerFooter className="border-t border-gray-200">
          <Button
            size="lg"
            onClick={() => setOpenDrawer(false)}
            className="w-full bg-primary text-sm hover:bg-primary-dark dark:text-gray-900"
          >
            {t('actions.showResults')}
          </Button>
        </DrawerFooter>
      </DrawerContent>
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
              <div className={cn('relative flex w-auto items-center')}>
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
            color="primary"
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
