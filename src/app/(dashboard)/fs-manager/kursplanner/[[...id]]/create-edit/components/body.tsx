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
import { useQuery } from 'react-query';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import toast from 'react-hot-toast';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import { getSelectOptions } from '@/utils/format-select-options';
import QuantityInput from '@/components/ui/quantity-input';
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import useClassStore from 'store/fs-manager/class-store';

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
    max_participants?: number;
    description?: string | undefined;
    overbooking?: boolean | undefined;
    bookable_online?: boolean | undefined;
    branch_id: string;
  }>;
  setError: UseFormSetError<addCourseInput>;
  clearErrors: UseFormClearErrors<addCourseInput>;
}

const Body: React.FC<BodyProps> = ({
  register,
  control,
  errors,
  setError,
  clearErrors,
  watch,
}) => {
  // Implement your component logic here
  const [startDate, setStartDate] = React.useState<Date>();
  const [endDate, setEndDate] = React.useState<Date>();
  const [classOptions, setClassOptions] = React.useState<SelectOption[]>([]);
  const [branchOptions, setBranchOptions] = React.useState<SelectOption[]>([]);
  const branchStore = useBranchStore();
  const classStore = useClassStore();

  const apiRequest = useQuery(['branch', 'classes'], {
    queryFn: async () => {
      return {
        branches: branchStore.branches.length
          ? branchStore.branches
          : (await branchApi.getAll()).data,
        classes: classStore.classes.length
          ? classStore.classes
          : (await classApi.getAll()).data,
      };
    },
    onSuccess: (data) => {
      branchStore.setBranches(data.branches);
      classStore.setClasses(data.classes);

      // Set class options
      setClassOptions(
        getSelectOptions(
          data.classes.filter((x) => x.is_active),
          'name',
          'id',
          'category'
        )
      );

      // Set branch option
      setBranchOptions(
        getSelectOptions(
          data.branches.filter((x) => x.is_active),
          'name',
          'id'
        )
      );
    },
    onError: () => {
      toast.error(
        'Fehler beim Laden von Ausbildungsklassen & Filialen! Versuche es noch einmal.'
      );
    },
    refetchOnWindowFocus: true,
  });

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
  if (apiRequest.isLoading) {
    return (
      <div className="relative flex h-[500px] w-full items-center justify-center pb-8 pt-7">
        <LoadingSpinner />
      </div>
    );
  }

  // Render error message if data fetching fails
  if (apiRequest.isError) {
    return (
      <div className=" flex h-[500px] w-full items-center justify-center">
        <FetchingError />
      </div>
    );
  }

  return (
    <SimpleBar className="relative h-[600px] w-full pb-8 pt-7">
      <div className="grid grid-cols-2 gap-6 text-gray-700">
        <Input
          maxLength={50}
          autoComplete="off"
          type="text"
          label="Bezeichnung *"
          labelClassName="text-sm font-medium text-gray-900"
          placeholder="Kursbezeichnung"
          {...register('name')}
          error={errors?.name?.message}
          className="col-span-full"
        />
        {branchOptions.length > 0 ? (
          <Controller
            control={control}
            name="branch_id"
            render={({ field: { onChange, value, onBlur } }) => (
              <SelectDropdown
                name="branch_id"
                label="Filiale *"
                placeholder="Filiale auswählen"
                returnType="string"
                options={branchOptions}
                selectedKeys={value}
                value={value}
                onBlur={onBlur}
                onChange={onChange}
                errorMessage={errors?.branch_id?.message}
                withSection
              />
            )}
          />
        ) : (
          <SelectLoader label="Filiale" />
        )}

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
          <SelectLoader label="Klassen" />
        )}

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
          render={({ field: { value, onBlur, onChange } }) => {
            return (
              <QuantityInput
                defaultValue={value}
                onBlur={onBlur}
                onChange={onChange}
                name="max_participants"
                label="Max Teilnehmer *"
                error={errors?.max_participants?.message}
              />
            );
          }}
        />
        <Textarea
          maxLength={500}
          autoComplete="off"
          label="Beschreibung"
          labelClassName="text-sm font-medium text-gray-900"
          placeholder="Kursbeschreibung"
          {...register('description')}
          error={errors?.description?.message}
          className="col-span-full"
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
    </SimpleBar>
  );
};

export default Body;
