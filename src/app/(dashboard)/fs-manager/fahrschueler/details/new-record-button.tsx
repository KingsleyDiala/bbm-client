'use client';

import { PiPlusBold } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import { Dropdown, DropdownItem } from '@/components/ui/dropdown ';
import { useModal } from '@/app/shared/modal-views/use-modal';
import CreateUser from '@/app/shared/roles-permissions/create-user';

interface RoleCardProps {
  className?: string;
}

export default function NewRecord({
  className,
}: RoleCardProps) {
  const { openModal } = useModal();
  return (
    <Dropdown
      className={className}
      trigger={
        <Button
          className=" dark:bg-gray-1000 dark:text-primary"
          title="New Record"
          variant="solid"
        >
          <PiPlusBold strokeWidth="2" className="mr-2 h-4 w-4" />{' '}
          <span>New Record</span>
        </Button>
      }
      dropdownClassName="w-48 z-30 right-0 p-2 gap-1 grid mt-0 bg-gray-100 dark:bg-gray-200 rounded-md shadow-md"
    >
      <DropdownItem
        className="gap-2 p-2 text-xs hover:bg-gray-200 sm:text-sm dark:hover:bg-gray-300"
        activeClassName="bg-gray-100 rounded-md"
      >
        {({ active }) => <span>New Exam</span>}
      </DropdownItem>
      <DropdownItem
        className="gap-2 p-2 text-xs hover:bg-gray-200 sm:text-sm dark:hover:bg-gray-300"
        activeClassName="bg-gray-100 rounded-md"
      >
        {({ active }) => <>New Ticket</>}
      </DropdownItem>
      <DropdownItem
        className="gap-2 p-2 text-xs hover:bg-gray-200 sm:text-sm dark:hover:bg-gray-300"
        activeClassName="bg-gray-100 rounded-md"
      >
        {({ active }) => <> New Appointment</>}
      </DropdownItem>
    </Dropdown>
  );
}
