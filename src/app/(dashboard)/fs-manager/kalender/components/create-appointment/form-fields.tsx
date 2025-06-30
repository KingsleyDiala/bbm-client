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
import de from 'date-fns/locale/de';
import en from 'date-fns/locale/en-US';
import CheckboxComponent from '@/components/ui/checkbox-component';
import useInstructorStore from 'store/fs-manager/instructors';
import UserSelectorComponent from '@/components/ui/user-selector-component';
import { useQuery } from 'react-query';
import { toast } from 'sonner';
import { addMinutes, differenceInMinutes } from 'date-fns';
import {
  priceListProductData,
  PriceListProductsCategory,
} from '@/data/api/helper/fahrschule/finSuite/price-list-products';
import { getSelectOptions } from '@/utils/format-select-options';
import { cn } from '@/lib/utils';

registerLocale('de', de);
registerLocale('en', en);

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
  isUpdate: boolean;
  student?: TStudent;
}
export default function FormFields(props: SelectFieldsProps) {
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
        message: 'Bitte wähl eine Zeit, die im 45-Minuten-Intervall liegt.',
      });
      setError('start', {
        type: 'manual',
        message: 'Bitte wähl eine Zeit, die im 45-Minuten-Intervall liegt.',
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

  useQuery('available-vehicles', getAvailableVehicles, {
    onSuccess: (data) => {
      const available = data?.map((vehicle) => vehicle.id);
      const selectOptions = instructor.vehicles
        ?.filter((vehicle) => !available.includes(vehicle.id))
        .map((vehicle) => vehicle.id);

      setUnavailableVehicle(selectOptions);
    },
    onError: () => {
      toast.error('Fehler beim Abrufen von Fahrzeugen');
    },
    retry: 1,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    cacheTime: 10 * 1000 * 60,
  });

  // Fetch appointment types/products
  const appointmentTypeQuery = useQuery('appointment-types', {
    queryFn: () =>
      priceListProductData.getAll({
        categories: [
          PriceListProductsCategory.PRAXIS,
          PriceListProductsCategory.SONDERFAHRT,
          PriceListProductsCategory.VERMISST,
        ],
      }),
    onError: () => {
      toast.error('Fehler beim Laden von Termintypen');
    },
    retry: 1,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    cacheTime: 10 * 1000 * 60,
  });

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
  }, [props.start, props.end, props.instructorId, selectedStart, selectedEnd]);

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
  }, [instructorStore.instructors]);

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
                  label="Fahrstunden"
                  error={errors?.units?.message as string}
                />
              );
            }}
          />
          <Input
            type="text"
            label="Minuten"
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
                label="Fahrlehrer *"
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
              label="Fahrt *"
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
              emptyMessage="Für die ausgewählten Termine sind keine Fahrzeuge verfügbar."
              returnType="string"
              name="vehicle"
              isDisabled={drive === DrivingAppointmentTypes.SimulatorSession}
              onBlur={onBlur}
              options={availableVehicles ?? []}
              disabledKeys={unavailableVehicle}
              selectedKeys={[value]}
              value={value}
              onChange={onChange}
              label="Fahrzeug *"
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
                label="Fahrschüler *"
                defaultSelectedKey={value}
                errorMessage={errors.student?.message as string}
              />
            );
          }}
        />
      </div>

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
                  onBlur={onBlur}
                  options={classOption}
                  selectedKeys={[value]}
                  value={value}
                  onChange={onChange}
                  label="Klassen *"
                  placeholder="Eine Klasse auswählen"
                  errorMessage={errors?.class?.message as string}
                />
              );
            }}
          />
        </div>
      )}

      <Controller
        name="start"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => (
          <DatePicker
            selected={value}
            label="Startdatum & Uhrzeit"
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
            label="Enddatum & Uhrzeit"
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
                  Rechnung per E-Mail senden
                  <PiEnvelopeSimple className="h-4 w-4" />
                </span>
              </div>
            )}
          />
        </div>
      )}
    </div>
  );
}
