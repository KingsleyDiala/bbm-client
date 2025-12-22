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
import { CoverageCategory } from '@/data/api/helper/fahrschule/credit-transaction-data';
import CoveragePreview from '@/components/benefactor-coverage/coverage-preview';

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

const MultiSelect = dynamic(() => import('@/components/ui/multi-select'), {
  ssr: false,
  loading: () => <SelectLoader />,
});

export default function SelectFields(props: {
  student?: TStudent;
  instructor?: TInstructor;
}) {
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
  const selectedStudent: string = watch('student');
  const selectedStart: Date = watch('start');
  const selectedEnd: Date = watch('end');
  const selectedUnits: number = watch('units');
  const selectedClass: string = watch('class');

  const { data: instructor } = fetchInstructors(selectedInstructor);

  const studentId = React.useMemo(() => {
    return props.student?.id ?? selectedStudent ?? params?.id?.[0];
  }, [params, props.student, selectedStudent]);

  // Query function to fetch instructors for given time range
  // Skip this query when booking from instructor view since instructor is already selected
  useQuery({
    queryKey: [
      QUERY_KEYS.AVAILABLE_INSTRUCTORS,
      selectedStart,
      selectedEnd,
      studentId,
    ],
    queryFn: () =>
      studentApi.getInstructors(studentId, {
        start: selectedStart.toISOString(),
        end: selectedEnd.toISOString(),
      }),
    enabled:
      !!selectedStart && !!selectedEnd && !!studentId && !props.instructor, // Only run if we have student, dates, and not in instructor view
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

  // Get current instructor ID (from form selection or props)
  const currentInstructorId = React.useMemo(() => {
    return selectedInstructor || props.instructor?.id;
  }, [selectedInstructor, props.instructor]);

  // Make api call to get available vehicles
  useQuery({
    queryKey: [
      QUERY_KEYS.AVAILABLE_VEHICLES,
      selectedEnd,
      selectedStart,
      currentInstructorId,
    ],
    queryFn: () =>
      instructorApi.getAvailableVehicles(currentInstructorId as string, {
        start: selectedStart.toISOString(),
        end: selectedEnd.toISOString(),
      }),
    enabled: !!selectedEnd && !!selectedStart && !!currentInstructorId,
    onSuccess: (response) => {
      const available = response.data?.map((vehicle) => vehicle.id);
      const currentInstructor = instructor ?? props.instructor;

      // Handle different data structures consistently with availableVehicles
      let instructorData: any;
      if (Array.isArray(currentInstructor)) {
        instructorData = currentInstructor[0];
      } else if (currentInstructor && 'data' in currentInstructor) {
        instructorData = (currentInstructor as any).data;
      } else {
        instructorData = currentInstructor;
      }

      const selectOptions = instructorData?.vehicles
        ?.filter((vehicle: any) => !available.includes(vehicle.id))
        .map((vehicle: any) => vehicle.id);

      setUnavailableVehicle(selectOptions ?? []);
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

  // Vehicles options - always show when instructor has vehicles
  const availableVehicles = React.useMemo(() => {
    // Get instructor from either form selection or props
    const currentInstructor = instructor ?? props.instructor;

    // Handle different data structures:
    // 1. Query response: { data: { vehicles: [...] } }
    // 2. Props: { vehicles: [...] }
    // 3. Array: [{ vehicles: [...] }]
    let instructorData: any;
    if (Array.isArray(currentInstructor)) {
      instructorData = currentInstructor[0];
    } else if (currentInstructor && 'data' in currentInstructor) {
      // Response from query has data property
      instructorData = (currentInstructor as any).data;
    } else {
      // Props data is already the instructor object
      instructorData = currentInstructor;
    }

    if (!instructorData?.vehicles || !Array.isArray(instructorData.vehicles)) {
      return [];
    }

    const options = instructorData.vehicles.map((vehicle: any) => ({
      name: vehicle.name,
      label: vehicle.name,
      value: vehicle.id,
      key: vehicle.id,
    }));

    return options || [];
  }, [instructor, props.instructor]);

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

  // Student options for instructor view
  const studentOptions = React.useMemo(() => {
    if (!props.instructor?.students) return [];
    return props.instructor.students.map((student) => ({
      name: `${student.first_name} ${student.last_name}`,
      label: `${student.first_name} ${student.last_name}`,
      value: student.id,
      id: student.id,
      key: student.id,
      avatar: student.image?.url ?? '',
      email: student.email,
    }));
  }, [props.instructor]);

  // Get the current student (either from props or from store when selected in instructor view)
  const currentStudent = React.useMemo(() => {
    if (props.student) return props.student;

    // When booking from instructor view, get student from instructor's students array
    if (selectedStudent && props.instructor?.students) {
      const student = props.instructor.students.find(
        (s) => s.id === selectedStudent
      );
      return student || null;
    }

    // When booking from student view, get from store
    if (selectedStudent) {
      const student = store.getStudent(selectedStudent);
      return student as TStudent | null;
    }

    return null;
  }, [props.student, selectedStudent, props.instructor, store.students]);

  const classOption = React.useMemo(() => {
    if (
      !currentStudent ||
      !currentStudent.classes ||
      currentStudent.classes.length === 0
    )
      return [];
    return getSelectOptions(currentStudent.classes, 'name', 'id', 'category');
  }, [currentStudent]);

  // Auto-select class if student has only one class
  React.useEffect(() => {
    if (currentStudent?.classes) {
      if (currentStudent.classes.length === 1) {
        // Auto-select the single class only if not already set or set to empty
        const currentClassValue = selectedClass;
        if (!currentClassValue || currentClassValue === '') {
          setValue('class', currentStudent.classes[0].id, {
            shouldValidate: true,
          });
        }
      }
    }
  }, [currentStudent, setValue, selectedClass]);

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

  // Watch the selected product for coverage preview
  const selectedProductId: string | undefined = watch('product_id');

  // Calculate coverage preview data
  const coveragePreviewData = React.useMemo(() => {
    if (!selectedProductId || !appointmentTypeQuery.data?.data) {
      return { category: CoverageCategory.PRACTICE, amount: 0 };
    }

    const selectedProduct = appointmentTypeQuery.data.data.find(
      (p) => p.id === selectedProductId
    );

    if (!selectedProduct) {
      return { category: CoverageCategory.PRACTICE, amount: 0 };
    }

    // Map PriceListProductsCategory to CoverageCategory
    const categoryMap: Record<PriceListProductsCategory, CoverageCategory> = {
      [PriceListProductsCategory.PRAXIS]: CoverageCategory.PRACTICE,
      [PriceListProductsCategory.SONDERFAHRT]: CoverageCategory.SPECIAL_TRIP,
      [PriceListProductsCategory.THEORIE]: CoverageCategory.THEORY,
      [PriceListProductsCategory.PRÜFUNG]: CoverageCategory.EXAM,
      [PriceListProductsCategory.GEBÜHR]: CoverageCategory.FEE,
      [PriceListProductsCategory.MATERIAL]: CoverageCategory.MATERIAL,
      [PriceListProductsCategory.VERMISST]: CoverageCategory.FEE,
      [PriceListProductsCategory.SONSTIGE]: CoverageCategory.ALL,
    };

    const category =
      categoryMap[selectedProduct.category] || CoverageCategory.PRACTICE;

    // Get price from price_list_items - use main_class_price as default
    const priceItem = selectedProduct.price_list_items?.[0];
    const unitPrice = priceItem?.main_class_price ?? 0;
    const units = selectedUnits || 1;
    const amount = unitPrice * units;

    return { category, amount };
  }, [selectedProductId, appointmentTypeQuery.data, selectedUnits]);

  return (
    <div className="grid !w-full grid-cols-1 gap-5 text-start md:grid-cols-2">
      {/* Class should render only if student is assigned multiple classes */}
      {currentStudent &&
        currentStudent.classes &&
        currentStudent.classes.length > 1 && (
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

      {/* Student Selector - shown when booking from instructor view */}
      {props.instructor && (
        <div className="col-span-full">
          <Controller
            name="student"
            control={control}
            render={({ field: { onChange, value, onBlur } }) => {
              return (
                <MultiSelect
                  onBlur={onBlur}
                  options={studentOptions}
                  value={value ? [value] : []}
                  onChange={(values) => {
                    const newStudent = values[0] || undefined;
                    onChange(newStudent);
                    // Reset class when student changes
                    setValue('class', '', { shouldValidate: false });
                  }}
                  label={`${t('forms.labels.student')} *`}
                  placeholder={t('forms.placeholders.selectStudent')}
                  error={errors.student?.message as string}
                  multiple={false}
                  searchable
                  clearable={false}
                />
              );
            }}
          />
        </div>
      )}

      {/* Instructor Selector - shown when booking from student view */}
      {!props.instructor && (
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
      )}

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

      {/* Coverage Preview - shows how cost will be split between student and benefactors */}
      {selectedProductId && coveragePreviewData.amount > 0 && (
        <div className="col-span-full">
          <CoveragePreview
            studentId={studentId}
            category={coveragePreviewData.category}
            amount={coveragePreviewData.amount}
          />
        </div>
      )}
    </div>
  );
}
