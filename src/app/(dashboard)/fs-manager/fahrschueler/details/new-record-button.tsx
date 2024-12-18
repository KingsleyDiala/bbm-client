'use client';

import { PiPlusBold } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { Dropdown, DropdownItem } from '@/components/ui/dropdown ';

interface RoleCardProps {
  className?: string;
}

export default function NewRecord({ className }: RoleCardProps) {
  return (
    <Dropdown
      className={className}
      trigger={
        <Button
          className="bg-primary hover:bg-primary-dark active:!bg-primary-dark dark:text-primary-900"
          title="Neuer Eintrag"
          variant="solid"
        >
          <PiPlusBold strokeWidth="2" className="mr-2 h-4 w-6" />{' '}
          <span>Neuer Eintrag</span>
        </Button>
      }
      dropdownClassName="w-48 z-30 right-0 p-2 gap-1 grid mt-0 bg-gray-100 dark:bg-gray-800 rounded-md shadow-md"
    >
      <DropdownItem
        className="h-9 gap-2 p-2 text-sm hover:bg-gray-200 dark:hover:bg-gray-600 sm:text-sm"
        activeClassName="bg-gray-100 rounded-md"
      >
        {({}) => (
          <span className="text-gray-700 dark:text-gray-50">Neue Prüfung</span>
        )}
      </DropdownItem>
      <DropdownItem
        className="h-9 gap-2 p-2 text-sm hover:bg-gray-200 dark:hover:bg-gray-600 sm:text-sm"
        activeClassName="bg-gray-100 rounded-md"
      >
        {({}) => (
          <span className="text-gray-700 dark:text-gray-50">Neues Ticket</span>
        )}
      </DropdownItem>
      <DropdownItem
        className="h-9 gap-2 p-2 text-sm hover:bg-gray-200 dark:hover:bg-gray-600 sm:text-sm"
        activeClassName="bg-gray-100 rounded-md"
      >
        {({}) => (
          <span className="text-gray-700 dark:text-gray-50"> Neue Termine</span>
        )}
      </DropdownItem>
    </Dropdown>
  );
}
