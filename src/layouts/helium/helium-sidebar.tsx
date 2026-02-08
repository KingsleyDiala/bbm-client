'use client';

import Link from 'next/link';
import { Fragment, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Title } from '@/components/ui/text';
import { Collapse } from '@/components/ui/collapse';
import cn from '@/utils/class-names';
import { PiCaretDownBold } from 'react-icons/pi';
import SimpleBar from '@/components/ui/simplebar';
import { useTranslatedMenuItems, MenuItem } from './helium-menu-items';
import { useFilteredMenuItems } from '@/hooks/use-filtered-menu-items';
import getStatusBadge from '@/components/get-status-badge';
import SearchList from '@/components/search/search-list';
import { Modal } from '@/components/ui/modal';
import Logo from '@/components/logo';

export default function HeliumSidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState<boolean>(false);
  const rawMenuItems = useTranslatedMenuItems();
  const menuItems = useFilteredMenuItems(rawMenuItems);

  return (
    <aside
      className={cn(
        'fixed bottom-0 start-0 z-50 h-full w-[284px] dark:bg-gray-100/50 xl:p-5 2xl:w-[308px]',
        className
      )}
    >
      <div className="h-full overflow-hidden bg-gray-900 p-1.5 pl-0  pr-1.5 dark:bg-gray-50 xl:rounded-2xl">
        <div className="sticky top-0 z-40 flex justify-center px-6 pb-5 pt-5 2xl:px-8 2xl:pt-6">
          <Link href={'/'} aria-label="Site Logo">
            <Logo iconOnly className="max-w-20" />
          </Link>
        </div>

        <SimpleBar className="h-[calc(100%-150px)] [&_.simplebar-content]:!overflow-x-hidden">
          <div className="mt-4 pb-3 3xl:mt-6">
            <Modal
              isOpen={open}
              onClose={() => setOpen(false)}
              overlayClassName="dark:bg-opacity-20 dark:bg-gray-50 dark:backdrop-blur-sm"
              containerClassName="dark:bg-gray-100/90 overflow-hidden"
            >
              <SearchList onClose={() => setOpen(false)} />
            </Modal>
            {menuItems.map((item: MenuItem, index: number) => {
              const isActive = pathname === (item?.href as string);
              const pathnameExistInDropdowns: any = item?.dropdownItems?.filter(
                (dropdownItem) => dropdownItem.href === pathname
              );
              const isDropdownOpen = Boolean(pathnameExistInDropdowns?.length);

              return (
                <Fragment key={item.name + '-' + index}>
                  {item?.href ? (
                    <>
                      {item?.dropdownItems ? (
                        <Collapse
                          key={`${item.name}-${pathname}`}
                          defaultOpen={isDropdownOpen}
                          header={({ open, toggle }) => (
                            <div
                              onClick={toggle}
                              className={cn(
                                'group relative mx-3 flex cursor-pointer items-center justify-between rounded-md px-3 py-2 font-medium lg:my-1 2xl:mx-5 2xl:my-2',
                                isDropdownOpen
                                  ? 'before:top-2/5 text-white before:absolute before:-start-3 before:block before:h-4/5 before:w-1 before:rounded-ee-md before:rounded-se-md before:bg-white dark:text-primary dark:before:bg-primary 2xl:before:-start-5'
                                  : 'text-gray-300/70 transition-colors duration-200 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-700'
                              )}
                            >
                              <span className="flex items-center">
                                {item?.icon && (
                                  <span
                                    className={cn(
                                      'me-2 inline-flex h-5 w-5 items-center justify-center rounded-md [&>svg]:h-[20px] [&>svg]:w-[20px]',
                                      isDropdownOpen
                                        ? 'text-white dark:text-primary'
                                        : 'text-gray-300/70 group-hover:text-gray-600 dark:text-gray-500 dark:group-hover:text-gray-500'
                                    )}
                                  >
                                    {item?.icon}
                                  </span>
                                )}
                                {item.name}
                              </span>

                              <PiCaretDownBold
                                strokeWidth={3}
                                className={cn(
                                  'h-3.5 w-3.5 -rotate-90 text-gray-500 transition-transform duration-200 rtl:rotate-90',
                                  open && 'rotate-0 rtl:rotate-0'
                                )}
                              />
                            </div>
                          )}
                        >
                          {item?.dropdownItems?.map((dropdownItem, index) => {
                            // Check exact match OR if current path is a child of this dropdown item
                            // This ensures FinSuite stays highlighted when on /fs-manager/finsuite/invoices
                            const isChildActive =
                              pathname === (dropdownItem?.href as string) ||
                              pathname.startsWith(
                                (dropdownItem?.href as string) + '/'
                              );

                            return (
                              <Link
                                href={dropdownItem?.href}
                                key={dropdownItem?.name + index}
                                className={cn(
                                  'group mx-3.5 mb-0.5 flex items-center justify-between rounded-md px-2.5 py-2 font-medium capitalize last-of-type:mb-1 lg:last-of-type:mb-2 2xl:mx-5 2xl:px-3.5',
                                  isChildActive
                                    ? 'text-gray-200 dark:text-gray-700'
                                    : 'text-gray-400 transition-colors duration-200 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-500'
                                )}
                              >
                                <div className="flex items-center truncate">
                                  <span
                                    className={cn(
                                      'me-[18px] ms-1 inline-flex h-1 w-1 rounded-full bg-current transition-all duration-200',
                                      isChildActive
                                        ? 'bg-primary ring-[1px] ring-primary'
                                        : 'opacity-40 group-hover:bg-gray-700'
                                    )}
                                  />{' '}
                                  <span className="truncate">
                                    {dropdownItem?.name}
                                  </span>
                                </div>
                                {'badge' in dropdownItem &&
                                dropdownItem.badge?.length
                                  ? getStatusBadge(dropdownItem.badge)
                                  : null}
                              </Link>
                            );
                          })}
                        </Collapse>
                      ) : item.index ? (
                        <div
                          onClick={() => setOpen(true)}
                          className={cn(
                            'group relative mx-3 my-0.5 flex cursor-pointer items-center justify-between rounded-md px-3 py-2 font-medium capitalize lg:my-1 2xl:mx-5 2xl:my-2',
                            isActive
                              ? 'before:top-2/5 text-white before:absolute before:-start-3 before:block before:h-4/5 before:w-1 before:rounded-ee-md before:rounded-se-md before:bg-white dark:text-gray-900 2xl:before:-start-5'
                              : 'text-gray-300/70 transition-colors duration-200 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-500 dark:hover:text-gray-700'
                          )}
                        >
                          <div className="flex items-center truncate">
                            {item?.icon && (
                              <span
                                className={cn(
                                  'me-2 inline-flex h-5 w-5 items-center justify-center rounded-md transition-colors duration-200 [&>svg]:h-[20px] [&>svg]:w-[20px]',
                                  isActive
                                    ? 'text-white dark:text-gray-900'
                                    : 'text-gray-300/70 group-hover:text-gray-500 dark:text-gray-500 '
                                )}
                              >
                                {item?.icon}
                              </span>
                            )}
                            <span className="truncate">{item.name}</span>
                          </div>
                        </div>
                      ) : (
                        <Link
                          href={item?.href}
                          className={cn(
                            'group relative mx-3 my-0.5 flex items-center justify-between rounded-md px-3 py-2 font-medium capitalize lg:my-1 2xl:mx-5 2xl:my-2',
                            isActive
                              ? 'before:top-2/5 text-white before:absolute before:-start-3 before:block before:h-4/5 before:w-1 before:rounded-ee-md before:rounded-se-md before:bg-white dark:text-gray-900 2xl:before:-start-5'
                              : 'text-gray-300/70 transition-colors duration-200 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-500 dark:hover:text-gray-700'
                          )}
                        >
                          <div className="flex items-center truncate">
                            {item?.icon && (
                              <span
                                className={cn(
                                  'me-2 inline-flex h-5 w-5 items-center justify-center rounded-md transition-colors duration-200 [&>svg]:h-[20px] [&>svg]:w-[20px]',
                                  isActive
                                    ? 'text-white dark:text-gray-900'
                                    : 'text-gray-300/70 group-hover:text-gray-500 dark:text-gray-500 '
                                )}
                              >
                                {item?.icon}
                              </span>
                            )}
                            <span className="truncate">{item.name}</span>
                          </div>
                          {item?.badge?.length
                            ? getStatusBadge(item?.badge)
                            : null}
                        </Link>
                      )}
                    </>
                  ) : (
                    <Title
                      as="h6"
                      className={cn(
                        'mb-2 truncate px-6 text-xs font-normal uppercase tracking-widest text-gray-500 dark:text-gray-500 2xl:px-8',
                        index !== 0 && 'mt-6 3xl:mt-7'
                      )}
                    >
                      {item.name}
                    </Title>
                  )}
                </Fragment>
              );
            })}
          </div>
        </SimpleBar>
      </div>
    </aside>
  );
}
