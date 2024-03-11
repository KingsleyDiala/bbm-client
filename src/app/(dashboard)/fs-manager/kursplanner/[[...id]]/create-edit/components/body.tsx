import React, { useState, useEffect } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import { Input } from '@/components/ui/input';
import { Controller } from 'react-hook-form';
import { DatePicker } from '@/components/ui/datepicker';
import { Checkbox } from '@/components/ui/checkbox';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import { Select, SelectItem } from '@nextui-org/react';
import { fetchClasses } from '@/data/api/fs-manager/master-page';
import { getSelectOptions } from '@/utils/format-select-options';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import FetchingError from '@/components/errors/content-fetching';

// Internationalization
import de from 'date-fns/locale/de';
import en from 'date-fns/locale/en-US';
import { registerLocale } from 'react-datepicker';

registerLocale('de', de);
registerLocale('en', en);


interface BodyProps {
  register: any;
  control: any;
  errors: any;
}

type SelectOption = {
  label: string;
  value: string;
};

const Body: React.FC<BodyProps> = ({ register, control, errors }) => {
  // Instantiate store
  const classStore = useClassStore();
  
  // Implement your component logic here
  const [startDate, setStartDate] = React.useState<Date>();
  const [endDate, setEndDate] = React.useState<Date>();
  const [classesOptions, setClassesOptions] = useState<SelectOption[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [isLoadingError, setIsLoadingError] = useState(false);

  async function getData() {
    try {
      const response = await fetchClasses();
      setClassesOptions(getSelectOptions(response.data, 'name', 'name'));
    } catch (error) {
      setIsLoadingError(true);
    } finally {
      setIsDataLoading(false);
    }
  }

  // Fetch classes if not available in store
  useEffect(() => {
    if (!classStore.classes.length) {
      getData();
    } else {
      setClassesOptions(getSelectOptions(classStore.classes, 'name', 'name'));
      setIsDataLoading(false);
    }
  }, []);

  if (isDataLoading) {
    return (
      <div className="relative flex h-[400px] w-full items-center justify-center pb-8 pt-7">
        <LoadingSpinner />
      </div>
    );
  }

  if (isLoadingError) {
    return (
      <div className=" flex h-[400px] w-full items-center justify-center">
        <FetchingError />
      </div>
    );
  }

  return (
    <SimpleBar className="relative h-[400px] w-full pb-8 pt-7">
      <div className="flex flex-col gap-6 text-gray-700">
        <Input
          autoComplete="off"
          type="text"
          label="Bezeichnung"
          labelClassName="text-sm font-medium text-gray-900"
          placeholder="Kursbezeichnung"
          {...register('name')}
          error={errors?.name?.message}
        />
        <Controller
          name="start_date"
          control={control}
          render={({ field: { onBlur, value, onChange } }) => (
            <DatePicker
              autoComplete="off"
              name="start_date"
              selected={value}
              onChange={(date: Date) => {
                setStartDate(date);
                onChange(date);
              }}
              onBlur={onBlur}
              dateFormat="d MMMM yyyy, h:mm aa"
              placeholderText="Datum und Uhrzeit wählen"
              showTimeSelect
              inputProps={{
                label: 'Startdatum',
                error: errors?.start_date?.message,
              }}
              locale={'de'}
              maxDate={endDate}
              minDate={new Date()}
              // @ts-ignore
              error={errors?.start_date?.message}
            />
          )}
        />
        <Controller
          name="end_date"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <DatePicker
              autoComplete="off"
              locale={'de'}
              onBlur={onBlur}
              name="end_date"
              selected={value}
              onChange={(date: Date) => {
                setEndDate(date);
                onChange(date);
              }}
              dateFormat="d MMMM yyyy, h:mm aa"
              placeholderText="Datum und Uhrzeit wählen"
              showTimeSelect
              inputProps={{
                label: 'Enddatum',
                error: errors?.end_date?.message,
              }}
              minDate={startDate}
            />
          )}
        />
        <Controller
          name="max_participants"
          control={control}
          render={({ field: { value, onBlur, onChange } }) => (
            <Input
              autoComplete="off"
              onBlur={onBlur}
              onChange={onChange}
              value={value}
              type="text"
              name="max_participants"
              // @ts-ignore
              label="Max Teilnehmer"
              placeholder="Max Teilnehmer eingeben"
              error={errors?.max_participants?.message}
            />
          )}
        />
        <Controller
          name="overbooking"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <Checkbox
              name="overbooking"
              value={value}
              checked={value}
              onChange={onChange}
              label="Überbuchung zulassen"
              className="col-span-full ml-2"
              onBlur={onBlur}
            />
          )}
        />

        <Controller
          name="bookable_online"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <Checkbox
              name="bookable_online"
              value={value}
              checked={value}
              onChange={onChange}
              label="Buchbar bei der Online-Anmeldung"
              className="col-span-full ml-2"
              onBlur={onBlur}
            />
          )}
        />

        <Controller
          control={control}
          name="class"
          render={({ field: { onChange, value, onBlur } }) => (
            <Select
              aria-label="Wählbar für Klassen"
              placeholder="Führerscheinklasse wählen"
              selectionMode="multiple"
              className="w-full"
              onChange={(e) => {
                onChange(e.target.value.split(','));
              }}
              variant='bordered'
              value={value}
              onBlur={onBlur}
              defaultSelectedKeys={value}
              errorMessage={errors?.class?.message}
            >
              {classesOptions.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </Select>
          )}
        />
      </div>
    </SimpleBar>
  );
};

export default Body;