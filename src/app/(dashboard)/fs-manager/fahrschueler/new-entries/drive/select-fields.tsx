import { Controller, useFormContext } from 'react-hook-form';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import React from 'react';
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';
import {
  DrivingAppointmentTypes,
  TInstructor,
  TStudent,
} from 'store/fs-manager/types';
import { useFetchInstructors } from '@/hooks/api/use-fetch-instructors';
import { Input } from '@/components/ui/input';
import { PiEnvelopeSimple } from 'react-icons/pi';
import { Checkbox } from '@/components/ui/checkbox';
import combineDateAndTime from '@/utils/combine-date-time';
import { formatTime } from '@/utils/format-time';
import { addMinutes } from 'date-fns';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import toast from 'react-hot-toast';
import toISODateFormat from '@/utils/to-iso-date-format';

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

export default function SelectFields() {
  const { fetchInstructors } = useFetchInstructors();
  const [unavailableVehicle, setUnavailableVehicle] = React.useState<string[]>(
    []
  );

  const {
    control,
    watch,
    trigger,
    formState: { errors },
  } = useFormContext();
  const params = useParams();
  const store = useStudentStore();

  const selectedInstructor = watch('instructor');
  const selectedDate: string = watch('start_date');
  const selectedTime: string = watch('time');
  const selectedUnits: number = watch('units');
  const { data: instructor } = fetchInstructors(selectedInstructor);

  const getAvailableVehicles = async (instructorId: string) => {
    try {
      const start = combineDateAndTime(
        new Date(selectedDate),
        formatTime(selectedTime).timeDate
      );

      const response = await instructorApi.getAvailableVehicles(instructorId, {
        start: toISODateFormat(start),
        end: toISODateFormat(
          addMinutes(start, selectedUnits * 45).toISOString()
        ),
      });

      const available = response.data?.map((vehicle) => vehicle.id);
      const selectOptions = (instructor as TInstructor)?.vehicles
        ?.filter((vehicle) => !available.includes(vehicle.id))
        .map((vehicle) => vehicle.id);

      setUnavailableVehicle(selectOptions);
    } catch (error) {
      toast.error('Fehler beim Abrufen von Fahrzeugen');
    }
  };

  const availableVehicles = React.useMemo(() => {
    if (selectedDate && selectedTime && selectedUnits && selectedInstructor) {
      const options = instructor
        ? (instructor as TInstructor)?.vehicles?.map((vehicle) => ({
            name: vehicle.name,
            label: vehicle.name,
            value: vehicle.id,
            key: vehicle.id,
          }))
        : [];
      getAvailableVehicles(selectedInstructor);
      return options;
    }
  }, [selectedDate, selectedTime, selectedUnits, selectedInstructor]);

  const studentId = React.useMemo(() => {
    return params?.id?.[0];
  }, [params]);

  const instructorOptions = React.useMemo(() => {
    const student = store.getStudent(studentId) as TStudent;
    return student?.driving_instructors?.map((instructor) => ({
      name: `${instructor.first_name} ${instructor.last_name}`,
      label: `${instructor.first_name} ${instructor.last_name}`,
      value: instructor.id,
    }));
  }, [store.students]);

  const trainingTypeOptions = React.useMemo(() => {
    return Object.values(DrivingAppointmentTypes).map((type) => ({
      name: type,
      value: type,
    }));
  }, []);

  React.useEffect(() => {
    if (selectedDate && selectedTime && selectedUnits && selectedInstructor)
      trigger('vehicle', { shouldFocus: true });
  }, [selectedDate && selectedTime && selectedUnits && selectedInstructor]);

  return (
    <div className="grid !w-full grid-cols-1 gap-5 text-start">
      <Controller
        name="type"
        control={control}
        render={({ field: { onChange, value } }) => {
          return (
            <SelectDropdown
              returnType="string"
              name="type"
              options={trainingTypeOptions}
              value={value}
              onChange={onChange}
              label="Fahrt *"
              selectedKeys={value}
              errorMessage={errors?.type?.message as string}
            />
          );
        }}
      />

      {/* Instructor */}
      <Controller
        name="instructor"
        control={control}
        render={({ field: { onChange, value } }) => {
          return (
            <SelectDropdown
              returnType="string"
              name="instructor"
              options={instructorOptions ?? []}
              value={value}
              onChange={onChange}
              label="Fahrlehrer *"
              selectedKeys={value}
              errorMessage={errors?.instructor?.message as string}
            />
          );
        }}
      />

      <>
        {/* Vehicle */}
        <Controller
          name="vehicle"
          control={control}
          render={({ field: { onChange, value } }) => {
            return (
              <SelectDropdown
                emptyMessage="Uhrzeit und Datum des Termins wählen"
                returnType="string"
                name="vehicle"
                options={availableVehicles ?? []}
                disabledKeys={unavailableVehicle}
                value={value}
                onChange={(e) => {
                  onChange(e);
                  trigger('vehicle', { shouldFocus: true });
                }}
                label="Fahrzeug *"
                errorMessage={errors?.vehicle?.message as string}
              />
            );
          }}
        />
        <div className="grid gap-5 text-start sm:grid-cols-2">
          <Controller
            name="units"
            control={control}
            render={({ field: { onChange, value } }) => {
              return (
                <QuantityInput
                  onChange={onChange}
                  defaultValue={value}
                  name="units"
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
      </>

      <div className="sm-grid-col-2 w-full">
        <Controller
          name="email_invoice"
          render={({ field: { value, onChange } }) => (
            <div className="flex items-center gap-3">
              <Checkbox checked={value} value={value} onChange={onChange} />
              <span className=" flex items-center gap-1">
                Rechnung per E-Mail senden
                <PiEnvelopeSimple className="h-4 w-4" />
              </span>
            </div>
          )}
        />
      </div>
    </div>
  );
}
