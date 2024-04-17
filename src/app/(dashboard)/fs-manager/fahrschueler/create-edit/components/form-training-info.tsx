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
  issueTypeOption,
  costBearersOption,
} from './form-select-data';
import { Switch } from '@/components/ui/switch';

// Translations
import { registerLocale } from 'react-datepicker';
import de from 'date-fns/locale/de';
import en from 'date-fns/locale/en-US';

registerLocale('de', de);
registerLocale('en', en);

// Types
import type { InstructorModel } from '@/utils/api/fs-manager/instructor-api';
import type { TrainingCourseModel } from '@/data/fahrschule/course-data';

// Stores
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import usePaymentMethodStore from 'store/fs-manager/stammdaten/payment-methods-store';
import useTuvStore from 'store/fs-manager/stammdaten/tuv-store';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';

// Dynamic imports
const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader className="col-span-full h-[143px]" />,
});

const SelectDropdown = dynamic(() => import('@/components/ui/select-dropdown'), {
  ssr: false,
  loading: () => <SelectLoader />,
});

const AutocompleteInput = dynamic(() => import('@/components/ui/autocomplete'), {
  ssr: false,
  loading: () => <SelectLoader />,
});

// Types
interface Props {
  className?: string;
  instructors?: InstructorModel[];
  instructorOption?: SelectOption[];
  courses?: TrainingCourseModel[];
  setBenefactor?: (value: string) => void;
};

type SelectOption = {
  value: string;
  name: string;
};

export default function TrainingInfoSection({
  className,
  instructorOption = [],
  setBenefactor,
}: Props) {

  // Initialize module
  const branches = useBranchStore((state) => state.branches);
  const classes = useClassStore((state) => state.classes);
  const paymentMethods = usePaymentMethodStore((state) => state.paymentMethods);
  const tuvs = useTuvStore((state) => state.tuvs);
  const courses = useTrainingCourseStore((state) => state.courses);

  // Form context
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext();


  // Convert data to select options
  function getOptions(data: any): SelectOption[] {
    return data?.map((item: any) => ({
      value: item.id,
      name: item.name,
      category: item.category,
    }))}

  // Convert data with firstName and lastName to select options
  // function getUserOptions(data: any): SelectOption[] {
  //   return data.map((instructor: any) => ({
  //     value: instructor.id,
  //     name: instructor.firstName + ' ' + instructor.lastName,
  //   })).sort((a: any, b: any) => {
  //     if (a.name < b.name) {
  //       return -1;
  //     }
  //     return 1;
  //   });
  // }
  
  // Convert data to select options
  const branchOption = getOptions(branches);
  const classOption = getOptions(classes);
  const paymentOption = getOptions(paymentMethods);
  const tuvOption = getOptions(tuvs);
  const courseOption = getOptions(courses);

  return (
    <FormGroup
      title="Informationen zur Ausbildung"
      description="Füg hier die erforderlichen Ausbildungsinformationen hinzu"
      className={cn(className)}
    >
      <Controller
        name="branch"
        control={control}
        render={({ field: { onChange, value } }) => (
          <SelectDropdown
            options={branchOption}
            label="Filiale"
            name="branch"
            value={value}
            onChange={onChange}
            defaultSelectedKeys={[value?.id]}
            errorMessage={errors?.branch?.message as string}
            returnType="string"
          />
        )}
      />
      <Controller
        name="registration_date"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => {
          return (
            <DatePicker
              locale={'de'}
              inputProps={{ label: 'Anmeldedatum' }}
              placeholderText="Datum auswählen"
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
        name="classes"
        control={control}
        render={({ field: { onChange, value } }) => (
          <AutocompleteInput
            options={classOption}
            label="Klasse"
            name="classes"
            value={value}
            onInputChange={onChange}
            selectedKey={value.map((item: any) => item.id)[0]}
            errorMessage={errors?.classes?.message as string}
            withSection
            returnType="array"
          />
        )}
      />

      <Controller
        name="issue_type"
        control={control}
        render={({ field: { onChange, value } }) => (
          <SelectDropdown
            options={issueTypeOption}
            label="Erteilung"
            name="issue_type"
            value={value}
            onChange={onChange}
            defaultSelectedKeys={[value]}
            errorMessage={errors?.issue_type?.message as string}
            returnType="string"
          />
        )}
      />

      <Controller
        name="courses"
        control={control}
        render={({ field: { onChange, value } }) => (
          <SelectDropdown
            options={courseOption}
            label="Kurs"
            name="courses"
            value={value}
            onChange={onChange}
            defaultSelectedKeys={value.map((item: any) => item.id)}
            errorMessage={errors?.courses?.message as string}
          />
        )}
      />

      <Controller
        name="price_list"
        control={control}
        render={({ field: { onChange, value } }) => (
          <SelectDropdown
            options={priceListOption}
            label="Preisliste"
            name="price_list"
            value={value}
            onChange={onChange}
            defaultSelectedKeys={[value]}
            errorMessage={errors?.price_list?.message as string}
            returnType="string"
          />
        )}
      />

      <Controller
        name="payment_methods"
        control={control}
        render={({ field: { onChange, value } }) => (
          <SelectDropdown
            options={paymentOption}
            label="Zahlungsmethode"
            name="payment_methods"
            value={value}
            onChange={onChange}
            defaultSelectedKeys={value.map((item: any) => item.id)}
            errorMessage={errors?.payment_methods?.message as string}
          />
        )}
      />

      <Controller
        name="benefactors"
        control={control}
        render={({ field: { onChange, value } }) => (
          <SelectDropdown
            options={costBearersOption}
            label="Kostenträger"
            name="benefactors"
            value={value}
            onChange={(e) => {
              onChange(e);
              setBenefactor && setBenefactor(e[0]);
            }}
            defaultSelectedKeys={value.map((item: any) => item.id)}
            errorMessage={errors?.benefactors?.message as string}
          />
        )}
      />

      <Controller
        name="driving_instructors"
        control={control}
        render={({ field: { onChange, value } }) => (
          <SelectDropdown
            options={instructorOption}
            label="Fahrlehrer"
            name="driving_instructors"
            value={value}
            onChange={onChange}
            defaultSelectedKeys={value.map((item: any) => item.id)}
            errorMessage={errors?.driving_instructors?.message as string}
          />
        )}
      />

      <Controller
        name="application_date"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => {
          return (
            <DatePicker
              locale={'de'}
              inputProps={{ label: 'Antragsdatum' }}
              placeholderText="Datum auswählen"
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
        {...register('return_number')}
        error={errors?.return_number?.message as string}
        maxLength={20}
      />

      <Input
        label="Test Center"
        autoComplete="off"
        placeholder="Test Center"
        type="text"
        {...register('test_center')}
        error={errors?.test_center?.message as string}
      />

      <Controller
        name="tuvs"
        control={control}
        render={({ field: { onChange, value } }) => {
          return (
            <SelectDropdown
              options={tuvOption}
              label="TÜV"
              name="tuvs"
              value={value}
              onChange={onChange}
              defaultSelectedKeys={value.map((item: any) => item.id)}
              errorMessage={errors?.tuvs?.message as string}
            />
          );
        }}
      />

      <Controller
        name="visual_aid"
        control={control}
        render={({ field: { value, onChange } }) => (
          <Switch
            label="Sehhilfe?"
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
            label="Zusätzliche Informationen (optional)"
            className="col-span-full [&_.ql-editor]:min-h-[100px]"
            labelClassName="font-medium text-gray-700 dark:text-gray-600 mb-1.5"
          />
        )}
      />
    </FormGroup>
  );
}
