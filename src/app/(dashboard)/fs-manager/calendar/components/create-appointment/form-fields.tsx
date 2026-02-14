'use client';

import { Controller, useFormContext } from 'react-hook-form';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import React from 'react';
import {
  DrivingAppointmentTypes,
  TInstructor,
  TStudent,
} from 'store/fs-manager/types';
import { Input } from '@/components/ui/input';
import { PiEnvelopeSimple } from 'react-icons/pi';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import { DatePicker } from '@/components/ui/datepicker';
// Translations
import { registerLocale } from 'react-datepicker';
import { de, enUS } from 'date-fns/locale';
import CheckboxComponent from '@/components/ui/checkbox-component';
import useInstructorStore from 'store/fs-manager/instructors';
import UserSelectorComponent from '@/components/ui/user-selector-component';
import { useQuery } from '@tanstack/react-query';
import { addMinutes, differenceInMinutes } from 'date-fns';
import {
  priceListProductData,
  PriceListProductsCategory,
} from '@/data/api/helper/fahrschule/finSuite/price-list-products';
import { getSelectOptions } from '@/utils/format-select-options';
import { cn } from '@/lib/utils';
import { QUERY_KEYS } from '@/config/query-config';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

registerLocale('de', de);
registerLocale('en', enUS);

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

interface SelectFieldsProps {
  start: Date;
  end: Date;
  instructorId: string;
  isUpdate?: boolean;
  student?: TStudent;
}
export default function FormFields(props: SelectFieldsProps) {
  const { t } = useCommonTranslation();
  const tForms = useTranslations('forms');
  const { showError } = useFeedbackModal();
  const [unavailableVehicle, setUnavailableVehicle] = React.useState<string[]>(
    []
  );
  const instructorStore = useInstructorStore();

  const {
    control,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useFormContext();

  const start = watch('start');
  const end = watch('end');
  const drive = watch('type');

  React.useEffect(() => {
    if (!start || !end) return;

    const mins = differenceInMinutes(end, start);
    const isValid = mins % 45 === 0;

    if (!isValid) {
      setError('end', {
        type: 'manual',
        message: tForms('errors.invalidTimeInterval'),
      });
      setError('start', {
        type: 'manual',
        message: tForms('errors.invalidTimeInterval'),
      });
    } else {
      clearErrors(['end', 'start']);
      setValue('units', Math.ceil(mins / 45), { shouldValidate: true });
    }
  }, [start, end, setError, clearErrors]);

  const instructor = instructorStore.getInstructor(
    props.instructorId
  ) as TInstructor;

  const selectedStart: Date = watch('start');
  const selectedEnd: Date = watch('end');
  const selectedUnits: number = watch('units');

  const getAvailableVehicles = async () => {
    const response = await instructorApi.getAvailableVehicles(
      props.instructorId,
      {
        start: props.start.toISOString(),
        end: props.end.toISOString(),
      }
    );
    return response.data;
  };

  const availableVehicleQuery = useQuery({
    queryKey: [QUERY_KEYS.AVAILABLE_VEHICLES],
    queryFn: getAvailableVehicles,
    enabled: Boolean(props.instructorId && props.start && props.end),
  });

  // Handle available vehicles query success/error
  React.useEffect(() => {
    if (availableVehicleQuery.data) {
      const available = availableVehicleQuery.data?.map(
        (vehicle) => vehicle.id
      );
      const selectOptions = instructor?.vehicles
        ?.filter((vehicle) => !available.includes(vehicle.id))
        .map((vehicle) => vehicle.id);

      setUnavailableVehicle(selectOptions);
    }
  }, [availableVehicleQuery.data, instructor?.vehicles]);

  React.useEffect(() => {
    if (availableVehicleQuery.error) {
      showError(t('toast.errors.loadVehicles'), { title: t('error') });
    }
  }, [availableVehicleQuery.error, t, showError]);

  const instructorQuery = useQuery({
    queryKey: [QUERY_KEYS.INSTRUCTORS],
    queryFn: instructorApi.getAll,
    enabled: !instructorStore.instructors.length,
  });

  // Handle instructors query success/error
  React.useEffect(() => {
    if (instructorQuery.data) {
      instructorStore.setInstructor(instructorQuery.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instructorQuery.data]);

  React.useEffect(() => {
    if (instructorQuery.error) {
      showError(t('toast.errors.loadInstructors'), { title: t('error') });
    }
  }, [instructorQuery.error, t, showError]);

  // Fetch appointment types/products
  const appointmentTypeQuery = useQuery({
    queryKey: [QUERY_KEYS.APPOINTMENT_TYPES],
    queryFn: () =>
      priceListProductData.getAll({
        categories: [
          PriceListProductsCategory.PRACTICE,
          PriceListProductsCategory.SPECIAL_TRIP,
          PriceListProductsCategory.MISSING,
        ],
      }),
  });

  // Handle appointment types query error
  React.useEffect(() => {
    if (appointmentTypeQuery.error) {
      showError(t('toast.errors.loadAppointmentTypes'), { title: t('error') });
    }
  }, [appointmentTypeQuery.error, t, showError]);

  const availableVehicles = React.useMemo(() => {
    if (props.start && props.end && selectedUnits && props.instructorId) {
      const options = instructor
        ? instructor.vehicles?.map((vehicle) => ({
            name: vehicle.name,
            label: vehicle.name,
            value: vehicle.id,
            key: vehicle.id,
          }))
        : [];
      return options;
    }
  }, [
    props.start,
    props.end,
    props.instructorId,
    selectedStart,
    selectedEnd,
    availableVehicleQuery,
    instructorQuery,
  ]);

  const instructorOptions = React.useMemo(() => {
    const instructors = instructorStore.instructors;
    return instructors
      ? instructors?.map((instructor) => ({
          name: `${instructor.first_name} ${instructor.last_name}`,
          label: `${instructor.first_name} ${instructor.last_name}`,
          value: instructor.id,
          id: instructor.id,
          key: instructor.id,
          avatar: instructor.image?.url as string,
          email: instructor.email,
        }))
      : [];
  }, [instructorStore.instructors]);

  const studentOptions = React.useMemo(() => {
    const students = instructorStore.getInstructor(props.instructorId)
      ?.students;
    return students
      ? students?.map((student) => ({
          name: `${student.first_name} ${student.last_name}`,
          label: `${student.first_name} ${student.last_name}`,
          value: student.id,
          id: student.id,
          key: student.id,
          avatar: student.image?.url as string,
          email: student.email,
        }))
      : [];
  }, [instructorStore.instructors, props.instructorId]);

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

  React.useEffect(() => {
    const newTime = addMinutes(selectedStart, 45 * selectedUnits);
    const duration = differenceInMinutes(selectedEnd, selectedStart);

    if (duration % 45 === 0 && newTime) {
      setValue('end', newTime, {
        shouldValidate: true,
      });
    }
  }, [selectedUnits]);

  const classOption = React.useMemo(() => {
    if (!props.student) return [];
    return getSelectOptions(props.student?.classes, 'name', 'id', 'category');
  }, [props.student]);

  const showClassDropdownSelect = React.useMemo(() => {
    return props.student ? props.student.classes.length > 1 : false;
  }, [props.student]);

  return (
    <div className="grid !w-full grid-cols-2 gap-5 text-start">
      {props.instructorId && (
        <div className="col-span-full grid gap-5 text-start sm:grid-cols-2">
          <Controller
            name="units"
            control={control}
            render={({ field: { onChange, value, onBlur } }) => {
              return (
                <QuantityInput
                  onChange={onChange}
                  defaultValue={value}
                  name="units"
                  onBlur={onBlur}
                  label={t('forms.labels.practicalLessons')}
                  error={errors?.units?.message as string}
                />
              );
            }}
          />
          <Input
            type="text"
            label={tForms('labels.minutes')}
            value={`${watch('units') * 45}`}
            readOnly
          />
        </div>
      )}
      {/* Instructor */}
      {!props.instructorId && (
        <Controller
          name="instructor"
          control={control}
          render={({ field: { onChange, value, onBlur } }) => {
            return (
              <UserSelectorComponent
                isDisabled={true}
                onBlur={onBlur}
                options={instructorOptions}
                value={value}
                onChange={onChange}
                label={`${tForms('labels.instructor')} *`}
                defaultSelectedKey={value}
                errorMessage={errors?.instructor?.message as string}
              />
            );
          }}
        />
      )}

      <Controller
        name="product_id"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => {
          return (
            <SelectDropdown
              returnType="string"
              name="product_id"
              onBlur={onBlur}
              options={trainingTypeOptions}
              value={value}
              isLoading={appointmentTypeQuery.isLoading}
              onChange={onChange}
              label={`${tForms('labels.drive')} *`}
              selectedKeys={[value]}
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
              emptyMessage={tForms('messages.noVehiclesAvailable')}
              returnType="string"
              name="vehicle"
              isDisabled={drive === DrivingAppointmentTypes.SimulatorSession}
              onBlur={onBlur}
              options={availableVehicles ?? []}
              disabledKeys={unavailableVehicle}
              selectedKeys={[value]}
              value={value}
              onChange={onChange}
              label={`${tForms('labels.vehicle')} *`}
              errorMessage={errors?.vehicle?.message as string}
            />
          );
        }}
      />
      {/* Student */}
      <div className={cn('col-span-full')}>
        <Controller
          name="student"
          control={control}
          render={({ field: { onChange, value, onBlur } }) => {
            return (
              <UserSelectorComponent
                onBlur={onBlur}
                options={studentOptions}
                value={value}
                onChange={onChange}
                isLoading={instructorQuery.isLoading}
                label={`${tForms('labels.student')} *`}
                defaultSelectedKey={value}
                errorMessage={errors.student?.message as string}
              />
            );
          }}
        />
      </div>

      {/* Class should render only if student is assigned multiple classes */}
      <Controller
        name="class"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => {
          // Only show dropdown if multiple classes, otherwise render nothing or a hidden input
          return showClassDropdownSelect ? (
            <div className={cn('col-span-full')}>
              <SelectDropdown
                returnType="string"
                name="class"
                onBlur={onBlur}
                options={classOption}
                selectedKeys={[value]}
                value={value}
                withSection
                onChange={onChange}
                label={`${tForms('labels.classes')} *`}
                placeholder={tForms('labels.selectClass')}
                errorMessage={errors?.class?.message as string}
              />
            </div>
          ) : (
            // Optionally render a hidden input to keep the field registered
            <input type="hidden" value={value || ''} readOnly />
          );
        }}
      />

      <Controller
        name="start"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => (
          <DatePicker
            selected={value}
            label={tForms('labels.startDateTime')}
            onChange={onChange}
            selectsStart
            startDate={value}
            minDate={new Date()}
            showTimeSelect
            timeIntervals={15}
            onBlur={onBlur}
            dateFormat="d MMMM, yyyy HH:mm a"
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
            timeIntervals={15}
            onBlur={onBlur}
            minDate={selectedStart}
            startDate={selectedStart}
            endDate={value}
            label={tForms('labels.endDateTime')}
            showTimeSelect
            dateFormat="d MMMM, yyyy HH:mm a"
            error={errors?.end?.message as string}
          />
        )}
      />
      {!props.isUpdate && (
        <div className="col-span-full mt-2 w-fit">
          <Controller
            name="email_invoice"
            render={({ field: { value, onChange } }) => (
              <div className="ml-2 flex items-center gap-3">
                <CheckboxComponent
                  checked={value}
                  value={value}
                  onChange={onChange}
                  size="lg"
                />
                <span className=" flex items-center gap-1">
                  {tForms('labels.sendInvoiceByEmail')}
                  <PiEnvelopeSimple className="h-4 w-4" />
                </span>
              </div>
            )}
          />
        </div>
      )}

      {/* Note: Admin Request Configuration has been moved to a dedicated step (AppointmentOptionsStep) */}
    </div>
  );
}
