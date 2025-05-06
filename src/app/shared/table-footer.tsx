'use client';

import { Button } from '@/components/ui/button';
import { Text, Title } from '@/components/ui/text';
import { Popover } from '@/components/ui/popover';
import { PiTrashFill } from 'react-icons/pi';

interface TableFooterProps {
  checkedItems: string[];
  handleDelete?: (ids: string[]) => void;
}

export default function TableFooter({
  checkedItems,
  handleDelete,
  children,
}: React.PropsWithChildren<TableFooterProps>) {
  if (checkedItems.length === 0) {
    return null;
  }

  return (
    <div className="sticky bottom-0 left-0 z-10 mt-2.5 flex w-full items-center justify-between rounded-md border border-gray-300 bg-gray-0 px-5 py-3.5 text-gray-900 shadow-sm dark:border-gray-300 dark:bg-gray-100 dark:text-white dark:active:bg-gray-100">
      <div>
        <Text as="strong">{checkedItems.length}</Text> ausgewählt{' '}
        {handleDelete && (
          <Popover
            placement="left"
            className="z-50"
            content={({ setOpen }) => (
              <div className="w-56 pb-2 pt-1 text-left rtl:text-right">
                <Title
                  as="h6"
                  className="mb-0.5 flex items-start text-sm text-gray-700 sm:items-center"
                >
                  <PiTrashFill className="me-1 h-[17px] w-[17px]" /> Löschen
                </Title>
                <Text className="mb-2 leading-relaxed text-gray-500">
                  Diese Aktion kann nicht rückgängig gemacht werden. Bitte mit
                  Vorsicht vorgehen.
                </Text>
                <div className="flex items-center justify-end">
                  <Button
                    size="sm"
                    className="me-1.5 h-7"
                    onClick={() => {
                      handleDelete(checkedItems);
                    }}
                  >
                    Ja
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7"
                    onClick={() => setOpen(false)}
                  >
                    Nein
                  </Button>
                </div>
              </div>
            )}
          >
            <Button
              size="sm"
              variant="text"
              className="underline"
              color="danger"
            >
              Löschen
            </Button>
          </Popover>
        )}
      </div>
      {children}
    </div>
  );
}
