'use client';

import { useEffect, useState } from 'react';
import { PiCaretDownBold, PiCaretRightBold } from 'react-icons/pi';
import { Popover } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import { DatePicker } from '@/components/ui/datepicker';
import cn from '@/utils/class-names';
import { Text } from '@/components/ui/text';
import { IFilterCriteria } from '@/hooks/use-table';
import {
  startOfToday,
  endOfToday,
  startOfYesterday,
  endOfYesterday,
  startOfWeek,
  endOfWeek,
  startOfYear,
  endOfYear,
  subYears,
  format,
} from 'date-fns';

const todayStart = startOfToday();
const todayEnd = endOfToday();
const yesterdayStart = startOfYesterday();
const yesterdayEnd = endOfYesterday();
const lastWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
const lastWeekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
const thisYearStart = startOfYear(new Date());
const thisYearEnd = endOfYear(new Date());
const lastYearStart = startOfYear(subYears(new Date(), 1));
const lastYearEnd = endOfYear(subYears(new Date(), 1));

const modifiedOptions = [
  {
    value: [todayStart, todayEnd],
    name: 'Heute',
    id: 1,
  },
  {
    value: [yesterdayStart, yesterdayEnd],
    name: 'Gestern',
    id: 2,
  },
  {
    value: [lastWeekStart, lastWeekEnd],
    name: 'Letzte Woche',
    id: 3,
  },
  {
    value: [thisYearStart, thisYearEnd],
    name: `Dieses Jahr (${format(thisYearStart, 'yyyy')})`,
    id: 4,
  },
  {
    value: [lastYearStart, lastYearEnd],
    name: `Letztes Jahr (${format(lastYearStart, 'yyyy')})`,
    id: 5,
  },
  {
    value: 'customDateRange',
    name: 'Benutzerdefiniertes',
    icon: <PiCaretRightBold className="h-4 w-4 text-gray-500 rtl:rotate-180" />,
    id: 6,
  },
];
interface FileStortbyDateprops {
  updateFilter?: (
    columnId: string,
    filterValue: string | any[],
    filterType: IFilterCriteria['type']
  ) => void;
  selectedFilter: Partial<Record<string, IFilterCriteria>>;
}

export default function FileSortbyDate(props: FileStortbyDateprops) {
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [customDateRange, setCustomDateRange] = useState(false);
  const isMobile = useMedia('(max-width: 639px)', false);
  // Update selected to support Date[] or string
  const [selected, setSelected] = useState<string | Date[]>('');

  useEffect(() => {
    if (startDate && endDate) {
      setSelected(`${startDate} to ${endDate}`);
    }
  }, [startDate, endDate]);

  // Helper to apply filter
  // Update applyFilter to handle Date[] or string
  const applyFilter = () => {
    if (customDateRange && startDate && endDate) {
      props.updateFilter?.('created_at', [startDate, endDate], 'date');
    } else if (selected) {
      props.updateFilter?.('created_at', selected, 'date');
    }
  };

  return (
    <Popover
      placement="bottom-start"
      className="z-50 px-3 dark:bg-gray-0 [&>svg]:dark:fill-gray-100"
      content={({ setOpen }) => (
        <div className="w-full max-w-[460px] pt-1 text-left rtl:text-right">
          <div className="flex">
            <ul className="w-full max-w-[200px]">
              {modifiedOptions.map((item) => {
                const isSelected =
                  Array.isArray(props.selectedFilter['created_at']?.value) &&
                  Array.isArray(item.value) &&
                  item.value[0]?.toString() ===
                    props.selectedFilter['created_at']?.value[0]?.toString() &&
                  item.value[1]?.toString() ===
                    props.selectedFilter['created_at']?.value[1]?.toString();
                return (
                  <li key={item.id}>
                    <Button
                      type="button"
                      variant="text"
                      className={cn(
                        'flex w-full justify-between rounded-md px-2 text-sm font-normal leading-5 text-gray-900 hover:bg-gray-100 focus:bg-gray-100 dark:focus:bg-gray-50',
                        isSelected && 'bg-gray-100 dark:bg-gray-50',
                        item.id === modifiedOptions.length && 'hidden sm:flex',
                        selected === item.value ||
                          (Array.isArray(selected) &&
                            Array.isArray(item.value) &&
                            selected[0]?.toString() ===
                              item.value[0]?.toString() &&
                            selected[1]?.toString() ===
                              item.value[1]?.toString() &&
                            'bg-gray-200 dark:bg-gray-300')
                      )}
                      onClick={() => {
                        if (item.value === 'customDateRange') {
                          setCustomDateRange((prev) => !prev);
                        } else {
                          setSelected(item.value);
                          setCustomDateRange(false);
                        }
                      }}
                    >
                      {item.name}
                      {item?.icon}
                    </Button>
                  </li>
                );
              })}
            </ul>
            <div
              className={cn(
                customDateRange ? 'block' : 'hidden',
                isMobile && 'hidden',
                'flex-grow pl-4'
              )}
            >
              <div className="mb-5">
                <Text as="span" className="mb-2 mt-2.5 block text-sm">
                  Datum des Beginns
                </Text>
                <DatePicker
                  selected={startDate}
                  onChange={(date: Date) => setStartDate(date)}
                  selectsStart
                  startDate={startDate}
                  endDate={endDate}
                  placeholderText="Select Date"
                  className=""
                />
              </div>
              <div>
                <Text as="span" className="mb-2 block text-sm">
                  Enddatum
                </Text>
                <DatePicker
                  selected={endDate}
                  onChange={(date: Date) => setEndDate(date)}
                  selectsEnd
                  startDate={startDate}
                  endDate={endDate}
                  minDate={startDate}
                  placeholderText="Select Date"
                />
              </div>
            </div>
          </div>
          <div className="mt-2 flex justify-end border-t border-dashed border-gray-300 pt-2">
            <Button
              type="button"
              variant="text"
              className="text-gray-500"
              onClick={() => setOpen(false)}
            >
              Abbrechen
            </Button>
            <Button
              color="primary"
              type="button"
              variant="text"
              onClick={() => {
                applyFilter();
                setOpen(false);
              }}
            >
              Übernehmen
            </Button>
          </div>
        </div>
      )}
    >
      <Button
        size="sm"
        variant="outline"
        className="text-sm font-normal text-gray-600"
      >
        Erstellt am
        <PiCaretDownBold className="ms-2 h-4 w-4" />
      </Button>
    </Popover>
  );
}
