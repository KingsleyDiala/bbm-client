'use client';

import cn from '@/utils/class-names';
import { Button } from '@/components/ui/button';
import { Popover } from '@/components/ui/popover';
import DocIcon from '@/components/icons/doc-solid';
import FolderIcon from '@/components/icons/folder-solid';
import ImageIcon from '@/components/icons/image-solid';
import PDFIcon from '@/components/icons/pdf-solid';
import XMLIcon from '@/components/icons/xml-solid';
import { PiCaretDownBold } from 'react-icons/pi';
import { IFilterCriteria } from '@/hooks/use-table';

const fileTypeOptions = [
  {
    value: 'folder',
    name: 'Mappe',
    icon: <FolderIcon className="h-6 w-6" />,
    id: 1,
  },
  {
    value: 'pdf',
    name: 'PDF',
    icon: <PDFIcon className="h-6 w-6" />,
    id: 2,
  },
  {
    value: 'doc',
    name: 'Dokument',
    icon: <DocIcon className="h-6 w-6" />,
    id: 3,
  },
  {
    value: 'xml',
    name: 'XML',
    icon: <XMLIcon className="h-6 w-6" />,
    id: 4,
  },
  {
    value: 'image',
    name: 'Bild',
    icon: <ImageIcon className="h-6 w-6" />,
    id: 5,
  },
];

export default function FileSortbyType({
  className,
  updateFilter,
  selectedFilter,
}: {
  className?: string;
  updateFilter?: (
    columnId: string,
    filterValue: string | any[],
    filterType: IFilterCriteria['type']
  ) => void;
  selectedFilter: Partial<Record<string, IFilterCriteria>>;
}) {
  // Get selected type filter value
  const selectedType =
    selectedFilter?.type?.value &&
    (Array.isArray(selectedFilter?.type?.value)
      ? selectedFilter.type.value[0]
      : undefined);

  // Find selected option
  const selectedOption = fileTypeOptions.find(
    (item) => item.value === selectedType
  );

  return (
    <Popover
      placement="bottom-start"
      className={cn(
        'z-50 px-0 dark:bg-gray-0 [&>svg]:dark:fill-gray-100',
        className
      )}
      content={() => (
        <div className="w-full max-w-[460px] px-3 pb-2 pt-1 text-left rtl:text-right">
          <ul className="grid w-full grid-cols-1 gap-x-3 gap-y-1">
            {fileTypeOptions.map(
              (item: {
                name: string;
                value: string;
                id: number;
                icon?: React.ReactNode;
              }) => (
                <li key={item.id}>
                  <Button
                    type="button"
                    variant={
                      Array.isArray(selectedType)
                        ? selectedType.includes(item.value)
                          ? 'solid'
                          : 'text'
                        : selectedType === item.value
                        ? 'solid'
                        : 'text'
                    }
                    className={cn(
                      'flex w-full items-center justify-start rounded-md px-2 text-sm font-normal leading-5 text-gray-900 hover:bg-gray-100 dark:hover:bg-gray-50',
                      (Array.isArray(selectedType)
                        ? selectedType.includes(item.value)
                        : selectedType === item.value) &&
                        'bg-gray-100 dark:bg-gray-50'
                    )}
                    onClick={() => {
                      let newValue: string[] = [];
                      if (Array.isArray(selectedType)) {
                        if (selectedType.includes(item.value)) {
                          newValue = (selectedType as string[]).filter(
                            (v) => v !== item.value
                          );
                        } else {
                          newValue = [
                            ...(selectedType as string[]),
                            item.value,
                          ];
                        }
                      } else if (selectedType === item.value) {
                        newValue = [];
                      } else if (selectedType) {
                        newValue = [selectedType, item.value];
                      } else {
                        newValue = [item.value];
                      }
                      updateFilter && updateFilter('type', newValue, 'array');
                    }}
                  >
                    <span className="inline-flex h-7 w-7 items-center justify-center">
                      {item?.icon}
                    </span>
                    <span className="inline-block ps-2">{item.name}</span>
                  </Button>
                </li>
              )
            )}
          </ul>
        </div>
      )}
    >
      <Button
        variant="outline"
        size="sm"
        className="flex items-center text-sm font-normal text-gray-600"
      >
        {selectedOption ? (
          <>
            <span className="me-1 inline-flex h-5 w-5 items-center justify-center">
              {selectedOption.icon}
            </span>
            {selectedOption.name}
          </>
        ) : (
          <>Datei-Typen</>
        )}
        <PiCaretDownBold className="ms-2 h-4 w-4" />
      </Button>
    </Popover>
  );
}
