'use client';

import cn from '@/utils/class-names';
import { Button } from '@/components/ui/button';
import { Popover } from '@/components/ui/popover';
import {
  FaFilePdf,
  FaFileWord,
  FaFileExcel,
  FaFilePowerpoint,
  FaFileArchive,
  FaFileImage,
  FaFileAlt,
  FaFileCode,
  FaFileAudio,
  FaFileVideo,
} from 'react-icons/fa';
import { PiCaretDownBold } from 'react-icons/pi';
import { IFilterCriteria } from '@/hooks/use-table';

const fileTypeOptions = [
  {
    value: 'image',
    name: 'Bild',
    icon: <FaFileImage className="h-6 w-6 text-pink-500" />,
    id: 1,
  },
  {
    value: 'pdf',
    name: 'PDF',
    icon: <FaFilePdf className="h-6 w-6 text-red-600" />,
    id: 2,
  },
  {
    value: 'doc',
    name: 'Dokument',
    icon: <FaFileWord className="h-6 w-6 text-blue-600" />,
    id: 3,
  },
  {
    value: 'excel',
    name: 'Excel',
    icon: <FaFileExcel className="h-6 w-6 text-green-600" />,
    id: 4,
  },
  {
    value: 'ppt',
    name: 'PowerPoint',
    icon: <FaFilePowerpoint className="h-6 w-6 text-orange-600" />,
    id: 5,
  },
  {
    value: 'archive',
    name: 'Archiv',
    icon: <FaFileArchive className="h-6 w-6 text-yellow-700" />,
    id: 6,
  },
  {
    value: 'audio',
    name: 'Audio',
    icon: <FaFileAudio className="h-6 w-6 text-indigo-600" />,
    id: 7,
  },
  {
    value: 'video',
    name: 'Video',
    icon: <FaFileVideo className="h-6 w-6 text-red-600" />,
    id: 8,
  },
  {
    value: 'text',
    name: 'Text',
    icon: <FaFileAlt className="h-6 w-6 text-gray-600" />,
    id: 9,
  },
  {
    value: 'code',
    name: 'Code',
    icon: <FaFileCode className="h-6 w-6 text-purple-600" />,
    id: 10,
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
          <ul className="grid w-full grid-cols-2 gap-x-3 gap-y-1">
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
