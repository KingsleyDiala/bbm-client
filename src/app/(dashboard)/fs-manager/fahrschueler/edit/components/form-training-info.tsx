import { Controller, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import FormGroup from '@/app/shared/form-group';
import cn from '@/utils/class-names';
import { DatePicker } from '@/components/ui/datepicker';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import QuillLoader from '@/components/loader/quill-loader';
import {
  priceListOption,
  branchOption,
  classOption,
  courseOption,
  issueTypeOption,
  paymentOption,
  costBearersOption,
  tuvOption,
} from './form-select-data';
import { Switch } from '@/components/ui/switch';
import { InstructorModel } from '@/data/api/fs-manager/instructor-data';
import { StudentType } from 'store/fs-manager/types';


const Select = dynamic(() => import('@/components/ui/select'), {
  ssr: false,
  loading: () => <SelectLoader />,
});
const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader className="col-span-full h-[143px]" />,
});

export default function TrainingInfoSection({
  className,
  instructors = [],
  student,
}: {
  className?: string;
    instructors?: InstructorModel[];
    student: StudentType | undefined;
}) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext();


  const instructorOption: any = instructors &&
    instructors.map((instructor) => ({
        value: instructor.id,
        name: instructor.firstName + ' ' + instructor.lastName,
      }));

  // Sort countries alphabetically
  instructorOption.sort((a: any, b: any) => {
    if (a.name < b.name) {
      return -1;
    }
    return 1;
  });

  return (
    <FormGroup
      title="Training Information"
      description="Adjust training information here"
      className={cn(className)}
    >
      <Controller
        name="branch"
        control={control}
        render={({ field: { onChange, value } }) => (
          <Select
            options={branchOption}
            value={value}
            onChange={onChange}
            label="Branch"
            error={errors?.branch?.message as string}
            getOptionValue={(option) => option.name}
            defaultValue={branchOption[0]}
            clearable
            onClear={() => onChange(null)}
          />
        )}
      />
      <Controller
        name="registrationDate"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => {
          return (
            <DatePicker
              inputProps={{ label: 'Registration Date' }}
              placeholderText="Select Date"
              dateFormat="dd/MM/yyyy"
              onChange={onChange}
              onBlur={onBlur}
              selected={value}
              showYearDropdown
              scrollableYearDropdown
              showMonthDropdown
              scrollableMonthYearDropdown
              yearDropdownItemNumber={10}
              // Max date is today
              maxDate={new Date(new Date())}
            />
          );
        }}
      />
      <Controller
        name="class"
        control={control}
        render={({ field: { onChange, value } }) => (
          <Select
            options={classOption}
            value={value}
            onChange={onChange}
            label="Class"
            error={errors?.class?.message as string}
            getOptionValue={(option) => option.name}
            defaultValue={branchOption[0]}
            clearable
            onClear={() => onChange(null)}
          />
        )}
      />

      <Controller
        name="issueType"
        control={control}
        render={({ field: { onChange, value } }) => (
          <Select
            options={issueTypeOption}
            value={value}
            onChange={onChange}
            label="Issue Type"
            error={errors?.issueType?.message as string}
            getOptionValue={(option) => option.name}
            defaultValue={branchOption[0]}
            clearable
            onClear={() => onChange(null)}
          />
        )}
      />

      <Controller
        name="course"
        control={control}
        render={({ field: { onChange, value } }) => (
          <Select
            options={courseOption}
            value={value}
            onChange={onChange}
            label="Course"
            error={errors?.course?.message as string}
            getOptionValue={(option) => option.name}
            defaultValue={branchOption[0]}
            clearable
            onClear={() => onChange(null)}
          />
        )}
      />

      <Controller
        name="priceList"
        control={control}
        render={({ field: { onChange, value } }) => (
          <Select
            options={priceListOption}
            value={value}
            onChange={onChange}
            label="Price List"
            error={errors?.priceList?.message as string}
            getOptionValue={(option) => option.name}
            defaultValue={branchOption[0]}
            clearable
            onClear={() => onChange(null)}
          />
        )}
      />

      <Controller
        name="paymentMethod"
        control={control}
        render={({ field: { onChange, value } }) => (
          <Select
            options={paymentOption}
            value={value}
            onChange={onChange}
            label="Payment Method"
            error={errors?.paymentMethod?.message as string}
            getOptionValue={(option) => option.name}
            clearable
            onClear={() => onChange(null)}
          />
        )}
      />

      <Controller
        name="costBearer"
        control={control}
        render={({ field: { onChange, value } }) => (
          <Select
            options={costBearersOption}
            value={value}
            onChange={onChange}
            label="Cost Bearer"
            error={errors?.costBearer?.message as string}
            getOptionValue={(option) => option.name}
            defaultValue={branchOption[0]}
            clearable
            onClear={() => onChange(null)}
          />
        )}
      />

      <Controller
        name="drivingInstructor"
        control={control}
        render={({ field: { onChange, value } }) => (
          <Select
            options={instructorOption}
            value={value}
            onChange={onChange}
            label="Fahrlehrer"
            error={errors?.drivingInstructor?.message as string}
            getOptionValue={(option) => option.name}
            defaultValue={branchOption[0]}
            clearable
            onClear={() => onChange(null)}
          />
        )}
      />

      <Controller
        name="applicationDate"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => {
          return (
            <DatePicker
              inputProps={{ label: 'Application Date' }}
              placeholderText="Select Date"
              dateFormat="dd/MM/yyyy"
              onChange={onChange}
              onBlur={onBlur}
              selected={value}
              showYearDropdown
              scrollableYearDropdown
              showMonthDropdown
              scrollableMonthYearDropdown
              yearDropdownItemNumber={10}
              // Max date is today
              maxDate={
                new Date(new Date())
              }
            />
          );
        }}
      />

      <Input
        label="Rücklauf Nr:"
        autoComplete="off"
        placeholder="Rücklauf Nr:"
        type="number"
        {...register('returnNo')}
        error={errors?.returnNo?.message as string}
      />

      <Input
        label="Test Center"
        autoComplete="off"
        placeholder="Test Center"
        type="text"
        {...register('testCenter')}
        error={errors?.testCenter?.message as string}
      />

      <Controller
        name="tuv"
        control={control}
        render={({ field: { onChange, value } }) => (
          <Select
            options={tuvOption}
            value={value}
            onChange={onChange}
            label="TÜV"
            error={errors?.tuv?.message as string}
            getOptionValue={(option) => option.name}
            defaultValue={branchOption[0]}
          />
        )}
      />

      <Controller
        name="eyeAid"
        control={control}
        render={({ field: { value, onChange } }) => (
          <Switch
            label="Eye Aid?"
            value={value}
            checked={value}
            onChange={onChange}
            switchClassName="dark:border-gray-400"
            handlerClassName="dark:bg-gray-400"
            className="mt-5"
          />
        )}
      />

      <Controller
        control={control}
        name="extraTrainingInfo"
        render={({ field: { onChange, value } }) => (
          <QuillEditor
            value={value}
            onChange={onChange}
            label="Additional Information (Optional)"
            className="col-span-full [&_.ql-editor]:min-h-[100px]"
            labelClassName="font-medium text-gray-700 dark:text-gray-600 mb-1.5"
          />
        )}
      />
    </FormGroup>
  );
}
