'use client';

import { Controller, useFormContext } from 'react-hook-form';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import React from 'react';
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';
import { TInstructor, TStudent } from 'store/fs-manager/types';
import { useFetchInstructors } from '@/hooks/api/use-fetch-instructors';
import { Input } from '@/components/ui/input';
import { PiEnvelopeSimple } from 'react-icons/pi';
import { Checkbox } from '@/components/ui/checkbox';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import { DatePicker } from '@/components/ui/datepicker';
import UserSelectorComponent from '@/components/ui/user-selector-component';
import { useQuery } from 'react-query';
import studentApi from '@/data/api/fs-manager/students-api';
import { toast as sonner } from 'sonner';
import { addMinutes, differenceInMilliseconds } from 'date-fns';
import { cn } from '@/lib/utils';
import { getSelectOptions } from '@/utils/format-select-options';
import { useCommonTranslation } from '@/hooks/use-translation';
import {
  priceListProductData,
  PriceListProductsCategory,
} from '@/data/api/helper/fahrschule/finSuite/price-list-products';
import { QUERY_KEYS } from '@/config/query-config';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

const QuantityInput = dynamic(() => import('@/components/ui/quantity-input'), {
  ssr: false,
  loading: () => <SelectLoader />,
});

export default function SelectFields(props: { student?: TStudent }) {
  const { t } = useCommonTranslation();
  const { fetchInstructors } = useFetchInstructors();
  const [unavailableVehicle, setUnavailableVehicle] = React.useState<string[]>(
    []
  );
  const [unavailableInstructors, setUnavailableInstructors] = React.useState<
    string[]
  >([]);

  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();
  const params = useParams();
  const store = useStudentStore();

  const selectedInstructor: string = watch('instructor');
  const selectedStart: Date = watch('start');
  const selectedEnd: Date = watch('end');
  const selectedUnits: number = watch('units');

  const { data: instructor } = fetchInstructors(selectedInstructor);

  const studentId = React.useMemo(() => {
    return props.student?.id ?? params?.id?.[0];
  }, [params, props.student]);

  // Query function to fetch instructors for given time range
  useQuery({
    queryKey: [QUERY_KEYS.AVAILABLE_INSTRUCTORS, selectedStart, selectedEnd],
    queryFn: () =>
      studentApi.getInstructors(studentId, {
        start: selectedStart.toISOString(),
        end: selectedEnd.toISOString(),
      }),
    enabled: !!selectedStart && !!selectedEnd, // Only run if selectedStart and selectedEnd is provided
    onSuccess: (response) => {
      const instructors = store
        .getStudent(studentId)
        ?.driving_instructors?.map((x) => x.id);
      const availableInstructors = response.data.map((x) => x.id);

      if (!response.data.length) {
        setUnavailableInstructors(instructors ?? []);
      } else {
        const unavailableIds = instructors
          ? instructors.filter((x) => !availableInstructors.includes(x))
          : [];
        setUnavailableInstructors(unavailableIds);
      }
    },
    onError: () => {
      sonner.error(t('forms.validation.apiError'), {
        description: t('forms.validation.fetchAvailableInstructors'),
      });
    },
  });

  // Make api call to get available vehicles
  useQuery({
    queryKey: [
      QUERY_KEYS.AVAILABLE_VEHICLES,
      selectedEnd,
      selectedStart,
      selectedInstructor,
    ],
    queryFn: () =>
      instructorApi.getAvailableVehicles(selectedInstructor, {
        start: selectedStart.toISOString(),
        end: selectedEnd.toISOString(),
      }),
    enabled: !!selectedEnd && !!selectedStart && !!selectedInstructor,
    onSuccess: (response) => {
      const available = response.data?.map((vehicle) => vehicle.id);
      const selectOptions = (instructor as TInstructor)?.vehicles
        ?.filter((vehicle) => !available.includes(vehicle.id))
        .map((vehicle) => vehicle.id);

      setUnavailableVehicle(selectOptions);
    },
    onError: () => {
      sonner.error(t('forms.validation.apiError'), {
        description: t('forms.validation.fetchAvailableVehicles'),
      });
    },
  });

  // Fetch appointment types/products
  const appointmentTypeQuery = useQuery(QUERY_KEYS.APPOINTMENT_TYPES, {
    queryFn: () =>
      priceListProductData.getAll({
        categories: [
          PriceListProductsCategory.PRAXIS,
          PriceListProductsCategory.SONDERFAHRT,
          PriceListProductsCategory.VERMISST,
        ],
      }),
    onError: () => {
      sonner.error(t('forms.validation.apiError'), {
        description: t('forms.validation.fetchAppointmentTypes'),
      });
    },
  });

  // Vehicles options
  const availableVehicles = React.useMemo(() => {
    if (selectedStart && selectedEnd && selectedInstructor) {
      const options = instructor
        ? (instructor as TInstructor)?.vehicles?.map((vehicle) => ({
            name: vehicle.name,
            label: vehicle.name,
            value: vehicle.id,
            key: vehicle.id,
          }))
        : [];
      return options;
    }
  }, [instructor]);

  // Instructor options
  const instructorOptions = React.useMemo(() => {
    const student = store.getStudent(studentId) as TStudent;
    // Return all instructors as options
    return student?.driving_instructors
      ? student?.driving_instructors?.map((instructor) => ({
          name: `${instructor.first_name} ${instructor.last_name}`,
          label: `${instructor.first_name} ${instructor.last_name}`,
          value: instructor.id,
          id: instructor.id,
          key: instructor.id,
          avatar: instructor.image?.url ?? '',
          email: instructor.email,
        }))
      : [];
  }, [store.students, selectedEnd, selectedStart, studentId]);

  // Update date accordingly when unit count changes.
  React.useEffect(() => {
    if (selectedUnits && selectedStart) {
      const newEnd = addMinutes(selectedStart, selectedUnits * 45);
      setValue('end', newEnd, { shouldValidate: true });
    }
  }, [selectedUnits]);

  // Update units
  React.useEffect(() => {
    if (selectedEnd && selectedStart) {
      const milliseconds = differenceInMilliseconds(selectedEnd, selectedStart);
      const minutes = Math.round(milliseconds / (1000 * 60));
      const isDivisible = minutes % 45 === 0;
      if (isDivisible) {
        setValue('units', minutes / 45, { shouldValidate: true });
      }
    }
  }, [selectedStart, selectedEnd]);

  const areOtherFieldsDisabled = !selectedStart || !selectedEnd;
  const minutes = React.useMemo(() => {
    if (watch('units')) {
      return (watch('units') as number) * 45;
    } else {
      return 45;
    }
  }, [watch('units')]);

  const classOption = React.useMemo(() => {
    if (!props.student) return [];
    return getSelectOptions(props.student?.classes, 'name', 'id', 'category');
  }, [props.student]);

  const trainingTypeOptions = React.useMemo(() => {
    return appointmentTypeQuery.error
      ? []
      : !appointmentTypeQuery.data
      ? []
      : appointmentTypeQuery.data?.data.map((type) => ({
          name: type.name,
          value: type.id,
        }));
  }, [appointmentTypeQuery.data]);

  return (
    <div className="grid !w-full grid-cols-1 gap-5 text-start md:grid-cols-2">
      {/* Class should render only if student is assigned multiple classes */}
      {props.student && props.student.classes.length > 1 && (
        <div className={cn('col-span-full')}>
          <Controller
            name="class"
            control={control}
            render={({ field: { onChange, value, onBlur } }) => {
              return (
                <SelectDropdown
                  returnType="string"
                  name="class"
                  withSection
                  onBlur={onBlur}
                  options={classOption}
                  selectedKeys={[value]}
                  value={value}
                  onChange={onChange}
                  label={`${t('forms.labels.class')} *`}
                  placeholder={t('forms.placeholders.selectClass')}
                  errorMessage={errors?.class?.message as string}
                />
              );
            }}
          />
        </div>
      )}
      <Controller
        name="date"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => (
          <DatePicker
            selected={value}
            label={t('forms.labels.date')}
            onChange={onChange}
            selectsStart
            onBlur={onBlur}
            minDate={new Date()}
            placeholderText={t('forms.placeholders.selectDate')}
            dateFormat="d MMMM, yyyy"
            error={errors?.date?.message as string}
          />
        )}
      />
      <div className="grid !w-full grid-cols-1 gap-5 text-start sm:grid-cols-2">
        <Controller
          name="start"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <DatePicker
              selected={value}
              label={t('forms.labels.timeFrom')}
              onChange={onChange}
              selectsStart
              showTimeSelectOnly
              startDate={value}
              minDate={new Date()}
              placeholderText={t('forms.placeholders.selectTime')}
              showTimeSelect
              timeIntervals={15}
              onBlur={onBlur}
              dateFormat="HH:mm' Uhr'"
              error={errors?.start?.message as string}
            />
          )}
        />
        <Controller
          name="end"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <DatePicker
              selected={value}
              onChange={(date) => {
                onChange(date);
              }}
              selectsEnd
              showTimeSelectOnly
              timeIntervals={15}
              onBlur={onBlur}
              minDate={selectedStart}
              startDate={selectedStart}
              placeholderText={t('forms.placeholders.selectTime')}
              endDate={value}
              label={t('forms.labels.timeTo')}
              showTimeSelect
              dateFormat="HH:mm 'Uhr'"
              error={errors?.end?.message as string}
            />
          )}
        />
      </div>

      <div className="col-span-full grid gap-5 text-start sm:grid-cols-2">
        <Controller
          name="units"
          control={control}
          render={({ field: { onChange, value } }) => {
            return (
              <QuantityInput
                onChange={onChange}
                isDisabled={areOtherFieldsDisabled}
                defaultValue={value}
                name="units"
                label={t('forms.labels.practicalLessons')}
                error={errors?.units?.message as string}
              />
            );
          }}
        />
        <Input
          type="text"
          disabled={areOtherFieldsDisabled}
          label={t('forms.labels.minutes')}
          value={minutes}
          readOnly
        />
      </div>

      {/* Instructor */}
      <div className="col-span-full">
        <Controller
          name="instructor"
          control={control}
          render={({ field: { onChange, value, onBlur } }) => {
            return (
              <UserSelectorComponent
                onBlur={onBlur}
                options={instructorOptions}
                disabledKeys={unavailableInstructors}
                value={value}
                isDisabled={areOtherFieldsDisabled}
                onChange={(e) => {
                  onChange(e);
                  setValue('vehicle', undefined);
                }}
                label={`${t('forms.labels.instructor')} *`}
                defaultSelectedKey={value}
                errorMessage={errors.instructor?.message as string}
              />
            );
          }}
        />
      </div>

      <Controller
        name="product_id"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => {
          return (
            <SelectDropdown
              returnType="string"
              onBlur={onBlur}
              isDisabled={areOtherFieldsDisabled}
              name="product_id"
              options={trainingTypeOptions}
              value={value}
              onChange={onChange}
              label={`${t('forms.labels.drive')} *`}
              selectedKeys={value}
              errorMessage={errors?.product_id?.message as string}
            />
          );
        }}
      />

      {/* Vehicle */}
      <Controller
        name="vehicle"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => {
          return (
            <SelectDropdown
              emptyMessage={t('forms.placeholders.selectInstructorFirst')}
              returnType="string"
              name="vehicle"
              onBlur={onBlur}
              isDisabled={areOtherFieldsDisabled}
              options={availableVehicles ?? []}
              disabledKeys={unavailableVehicle}
              value={value}
              onChange={onChange}
              label={`${t('forms.labels.vehicle')} *`}
              errorMessage={errors?.vehicle?.message as string}
            />
          );
        }}
      />

      <div className="sm-grid-col-2 w-full">
        <Controller
          name="email_invoice"
          render={({ field: { value, onChange } }) => (
            <div className="flex items-center gap-3">
              <Checkbox
                checked={value}
                value={value}
                disabled={areOtherFieldsDisabled}
                onChange={onChange}
              />
              <span className=" flex items-center gap-1">
                {t('forms.labels.sendInvoiceByEmail')}
                <PiEnvelopeSimple className="h-4 w-4" />
              </span>
            </div>
          )}
        />
      </div>
    </div>
  );
}
