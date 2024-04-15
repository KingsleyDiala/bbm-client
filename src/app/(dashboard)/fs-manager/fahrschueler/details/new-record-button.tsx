'use client';

import { PiPlusBold } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { Dropdown, DropdownItem } from '@/components/ui/dropdown ';

interface RoleCardProps {
  className?: string;
}

export default function NewRecord({
  className,
}: RoleCardProps) {
  return (
    <Dropdown
      className={className}
      trigger={
        <Button
          className=" dark:bg-gray-1000 "
          title="New Record"
          variant="solid"
        >
          <PiPlusBold strokeWidth="2" className="mr-2 h-4 w-6" />{' '}
          <span>Neuer Eintrag</span>
        </Button>
      }
      dropdownClassName="w-48 z-30 right-0 p-2 gap-1 grid mt-0 bg-gray-100 dark:bg-gray-800 rounded-md shadow-md"
    >
      <DropdownItem
        className="gap-2 p-2 h-9 text-sm hover:bg-gray-200 sm:text-sm dark:hover:bg-gray-600"
        activeClassName="bg-gray-100 rounded-md"
      >
        {({}) => <span className='dark:text-gray-50 text-gray-700'>Neue Prüfung</span>}
      </DropdownItem>
      <DropdownItem
        className="gap-2 p-2 h-9 text-sm hover:bg-gray-200 sm:text-sm dark:hover:bg-gray-600"
        activeClassName="bg-gray-100 rounded-md"
      >
        {({}) => <span className='dark:text-gray-50 text-gray-700'>Neues Ticket</span>}
      </DropdownItem>
      <DropdownItem
        className="gap-2 p-2 h-9 text-sm hover:bg-gray-200 sm:text-sm dark:hover:bg-gray-600"
        activeClassName="bg-gray-100 rounded-md"
      >
        {({}) => <span className='dark:text-gray-50 text-gray-700'> Neue Termine</span>}
      </DropdownItem>
    </Dropdown>
  );
}
