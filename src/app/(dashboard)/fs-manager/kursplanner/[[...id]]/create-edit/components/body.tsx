import React, { useEffect } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import { Input } from '@/components/ui/input';
import {
  Controller,
  UseFormClearErrors,
  UseFormSetError,
  UseFormWatch,
} from 'react-hook-form';
import { DatePicker } from '@/components/ui/datepicker';
import { Checkbox } from '@/components/ui/checkbox';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import FetchingError from '@/components/errors/content-fetching';
import { Textarea } from 'rizzui';
import type { SelectOption } from './container';
import SelectLoader from '@/components/loader/select-loader';
import dynamic from 'next/dynamic';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

// Internationalization
import de from 'date-fns/locale/de';
import en from 'date-fns/locale/en-US';
import { registerLocale } from 'react-datepicker';
import { addCourseInput } from '@/utils/validators/kursplanner-schema';

registerLocale('de', de);
registerLocale('en', en);

interface BodyProps {
  register: any;
  control: any;
  errors: any;
  watch: UseFormWatch<{
    classes: string[];
    name: string;
    start_date: string | Date;
    end_date: string | Date;
    max_participants: string;
    description?: string | undefined;
    overbooking?: boolean | undefined;
    bookable_online?: boolean | undefined;
  }>;
  classOptions: SelectOption[];
  setError: UseFormSetError<addCourseInput>;
  clearErrors: UseFormClearErrors<addCourseInput>;
}

const Body: React.FC<BodyProps> = ({
  register,
  control,
  errors,
  classOptions,
  setError,
  clearErrors,
  watch,
}) => {
  // Instantiate store
  const classStore = useClassStore();

  const isDataLoading = classStore.isClassLoading;
  const isLoadingError = classStore.classError;

  // Implement your component logic here
  const [startDate, setStartDate] = React.useState<Date>();
  const [endDate, setEndDate] = React.useState<Date>();

  useEffect(() => {
    if (endDate && startDate && startDate > endDate) {
      setError(
        'end_date',
        {
          message: 'Enddatum muss nach dem Startdatum liegen',
          type: 'validate',
        },
        { shouldFocus: true }
      );
    } else {
      clearErrors('end_date');
    }
  }, [endDate]);

  // Render loading spinner if data is still loading
  if (isDataLoading) {
    return (
      <div className="relative flex h-[500px] w-full items-center justify-center pb-8 pt-7">
        <LoadingSpinner />
      </div>
    );
  }

  // Render error message if data fetching fails
  if (isLoadingError) {
    return (
      <div className=" flex h-[500px] w-full items-center justify-center">
        <FetchingError />
      </div>
    );
  }

  // Render Skeleton Loader if no data is available
  if (!classOptions.length) {
    return (
      <SimpleBar className="relative h-[500px] w-full pb-8 pt-7">
        <div className="flex flex-col gap-6 text-gray-700">
          <InputSkeleton numberOfItems={8} />
        </div>
      </SimpleBar>
    );
  }

  return (
    <SimpleBar className="relative h-[500px] w-full pb-8 pt-7">
      <div className="flex flex-col gap-6 text-gray-700">
        <Input
          maxLength={50}
          autoComplete="off"
          type="text"
          label="Bezeichnung *"
          labelClassName="text-sm font-medium text-gray-900"
          placeholder="Kursbezeichnung"
          {...register('name')}
          error={errors?.name?.message}
        />
        <Textarea
          maxLength={500}
          autoComplete="off"
          label="Beschreibung"
          labelClassName="text-sm font-medium text-gray-900"
          placeholder="Kursbeschreibung"
          {...register('description')}
          error={errors?.description?.message}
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
                label: 'Startdatum *',
                error: errors?.start_date?.message,
              }}
              locale={'de'}
              maxDate={endDate}
              error={errors?.start_date?.message}
              value={value}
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
              disabled={!watch('start_date')}
              dateFormat="d MMMM yyyy, h:mm aa"
              placeholderText="Datum und Uhrzeit wählen"
              showTimeSelect
              inputProps={{
                label: 'Enddatum *',
                error: errors?.end_date?.message,
              }}
              minDate={startDate}
              value={value}
            />
          )}
        />
        <Controller
          name="max_participants"
          control={control}
          render={({ field: { value, onBlur, onChange } }) => (
            <Input
              min={1}
              max={999}
              autoComplete="off"
              onBlur={onBlur}
              onChange={onChange}
              value={value}
              type="number"
              name="max_participants"
              // @ts-ignore
              label="Max Teilnehmer *"
              placeholder="Max Teilnehmer eingeben"
              error={errors?.max_participants?.message}
            />
          )}
        />
        <div className="grid grid-cols-2">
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
                onBlur={onBlur}
              />
            )}
          />
        </div>

        {classOptions.length > 0 ? (
          <Controller
            control={control}
            name="classes"
            render={({ field: { onChange, value, onBlur } }) => (
              <SelectDropdown
                name="classes"
                label="Klassen *"
                placeholder="Klassen auswählen"
                options={classOptions}
                selectedKeys={value}
                withCheckBox
                withChips
                value={value}
                onBlur={onBlur}
                onChange={onChange}
                errorMessage={errors?.classes?.message}
                selectionMode="multiple"
                withSection
              />
            )}
          />
        ) : (
          <SelectLoader />
        )}
      </div>
    </SimpleBar>
  );
};

export default Body;

interface SelectLoaderProps {
  numberOfItems?: number;
}

// Render Skeleton Loader
const InputSkeleton: React.FC<SelectLoaderProps> = ({ numberOfItems = 1 }) => {
  return (
    <>
      {[...Array(numberOfItems)].map((_, index) => (
        <SelectLoader key={index} />
      ))}
    </>
  );
};
