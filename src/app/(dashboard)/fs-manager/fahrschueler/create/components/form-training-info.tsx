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
  courseOption,
  issueTypeOption,
  costBearersOption,
} from './form-select-data';
import { Switch } from '@/components/ui/switch';
import { useQueryClient } from 'react-query';

// Types
import type { InstructorModel } from '@/utils/api/fs-manager/instructor-api';

// Stores
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import usePaymentMethodStore from 'store/fs-manager/stammdaten/payment-methods-store';
import useTuvStore from 'store/fs-manager/stammdaten/tuv-store';

// Dynamic imports
const Select = dynamic(() => import('@/components/ui/select'), {
  ssr: false,
  loading: () => <SelectLoader />,
});
const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader className="col-span-full h-[143px]" />,
});

// Types
interface Props {
  className?: string;
  instructors?: InstructorModel[];
  instructorOption?: SelectOption[];
};

type SelectOption = {
  value: string;
  name: string;
};

export default function TrainingInfoSection({
  className,
  instructorOption = [],
}: Props) {

  // Initialize module
  const queryClient = useQueryClient();
  const branches = useBranchStore((state) => state.branches);
  const classes = useClassStore((state) => state.classes);
  const paymentMethods = usePaymentMethodStore((state) => state.paymentMethods);
  const tuvs = useTuvStore((state) => state.tuvs);

  // Form context
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext();

  // Convert data to select options
  function getOptions(data: any) {
    return data.map((item: any) => ({
      value: item.id,
      name: item.name,
    })).sort((a: any, b: any) => {
      if (a.name < b.name) {
        return -1;
      }
      return 1;
    });
  }

  // Convert data with firstName and lastName to select options
  function getUserOptions(data: any) {
    return data.map((instructor: any) => ({
      value: instructor.id,
      name: instructor.firstName + ' ' + instructor.lastName,
    })).sort((a: any, b: any) => {
      if (a.name < b.name) {
        return -1;
      }
      return 1;
    });
  }
  
  // Convert data to select options
  const branchOption = getOptions(branches);
  const classOption = getOptions(classes);
  const paymentOption = getOptions(paymentMethods);
  const tuvOption = getOptions(tuvs);


  return (
    <FormGroup
      title="Training Information"
      description="Add necessary training information here"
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
        name="registration_date"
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
        name="issue_type"
        control={control}
        render={({ field: { onChange, value } }) => (
          <Select
            options={issueTypeOption}
            value={value}
            onChange={onChange}
            label="Issue Type"
            error={errors?.issueType?.message as string}
            getOptionValue={(option) => option.name}
            defaultValue={issueTypeOption[0]}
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
        name="price_list"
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
        name="payment_method"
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
        name="benefactor"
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
        name="driving_instructor"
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
        name="application_date"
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
              maxDate={new Date(new Date())}
            />
          );
        }}
      />

      <Input
        label="Rücklauf Nr:"
        autoComplete="off"
        placeholder="Rücklauf Nr:"
        type="number"
        {...register('return_no')}
        error={errors?.returnNo?.message as string}
      />

      <Input
        label="Test Center"
        autoComplete="off"
        placeholder="Test Center"
        type="text"
        {...register('test_center')}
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
        name="visual_aid"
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
        name="extra_training_info"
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
