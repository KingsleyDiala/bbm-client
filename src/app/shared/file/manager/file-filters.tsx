'use client';

import { Title } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { PiMagnifyingGlassBold } from 'react-icons/pi';
import ViewSwitcher from '@/app/shared/file/manager/view-switcher';
import FileTypeDropdown from './file-sortby-type';
import FileDateSortingDropdown from './file-sortby-date';
import { IFilterCriteria } from '@/hooks/use-table';
import { Button } from 'rizzui';
import { BsTrash } from 'react-icons/bs';
import { cn } from '@/lib/utils';
import { useCommonTranslation } from '@/hooks/use-translation';

export default function FileFilters({
  updateFilter,
  onSearch,
  searchTerm,
  ...props
}: {
  filters?: { [key: string]: any };
  updateFilter?: (
    columnId: string,
    filterValue: string | any[],
    filterType: IFilterCriteria['type']
  ) => void;
  isFiltered: boolean;
  selectedFilter: Partial<Record<string, IFilterCriteria>>;
  onSearch: (searchTerm: string) => void;
  searchTerm: string;
}) {
  const { t } = useCommonTranslation();

  return (
    <div className="mb-4 flex flex-wrap items-center">
      <Title
        as="h4"
        className="order-1 basis-1/2 md:order-1 md:me-3 md:basis-auto"
      >
        {t('fileManager.allFiles')}
      </Title>
      <div className="order-3 mt-4 flex flex-grow basis-full items-center gap-4 md:order-2 md:mt-0 md:basis-auto">
        <FileTypeDropdown
          selectedFilter={props.selectedFilter}
          updateFilter={updateFilter}
        />
        <FileDateSortingDropdown
          selectedFilter={props.selectedFilter}
          updateFilter={updateFilter}
        />
        {props.isFiltered && (
          <Button
            size="sm"
            className={cn('flex gap-3 opacity-70')}
            variant="flat"
            onClick={() => {
              Object.keys(props.selectedFilter || {}).forEach((key) => {
                updateFilter?.(
                  key,
                  [],
                  props.selectedFilter?.[key]?.type as any
                );
              });
            }}
          >
            <BsTrash size={20} /> <p>{t('button.reset')}</p>
          </Button>
        )}
      </div>

      <div className="order-2 ml-auto flex basis-1/2 items-center justify-end gap-3 md:order-3 md:basis-auto	md:gap-5	">
        <Input
          color="primary"
          type="search"
          placeholder={t('fileManager.searchPlaceholder')}
          value={searchTerm}
          onClear={() => onSearch('')}
          onChange={(event) => onSearch(event.target.value)}
          prefix={<PiMagnifyingGlassBold className="h-[18px] w-[18px]" />}
          className="hidden md:block"
          inputClassName="h-[40px]"
          rounded="lg"
          clearable
        />
        <ViewSwitcher />
      </div>
    </div>
  );
}
