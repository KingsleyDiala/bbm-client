'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import FormGroup from '@/app/shared/form-group';
import cn from '@/utils/class-names';
import { DatePicker } from '@/components/ui/datepicker';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import QuillLoader from '@/components/loader/quill-loader';
import { issueTypeOption } from './form-select-data';
import { useCommonTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/utils/format-date';

// Translations
import { registerLocale } from 'react-datepicker';
import de from 'date-fns/locale/de';
import en from 'date-fns/locale/en-US';

registerLocale('de', de);
registerLocale('en', en);

// Types
import type { TTrainingCourse } from '@/data/api/helper/fahrschule/course';

// Stores
import { TInstructor, TStudent } from 'store/fs-manager/types';
import { TBranch } from '@/data/api/helper/fahrschule/branch';
import { TPaymentMethod } from '@/data/api/helper/fahrschule/payment-methods-data';
import { TTuv } from '@/data/api/helper/fahrschule/tuv';
import { TClass } from '@/data/api/helper/fahrschule/class';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import { TPriceList } from 'store/fs-manager/finsuite/price-list-store';
import React from 'react';
import SwitchComponent from '@/components/ui/switch-component';

// Dynamic imports
const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader className="col-span-full h-[143px]" />,
});

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

const MultiSelect = dynamic(() => import('@/components/ui/multi-select'), {
  ssr: false,
  loading: () => <SelectLoader />,
});

// Types
interface Props {
  className?: string;
  instructors: TInstructor[];
  courses: TTrainingCourse[];
  branches: TBranch[];
  paymentMethods: TPaymentMethod[];
  tuvs: TTuv[];
  classes: TClass[];
  benefactors: TBenefactor[];
  priceList: TPriceList[];
  student?: TStudent;
}

type SelectOption = {
  value: string | number;
  name: string;
  label?: string;
  key?: string | number;
};

export default function TrainingInfoSection({
  className,
  branches,
  classes,
  paymentMethods,
  courses,
  tuvs,
  instructors,
  benefactors,
  priceList,
  ...props
}: Props) {
  const { t } = useCommonTranslation();
  // Form context
  const {
    register,
    control,
    getValues,
    formState: { errors },
  } = useFormContext();

  // Convert data to select options
  function getOptions(data: any): SelectOption[] {
    return data?.map((item: any) => ({
      value: item.id,
      name: item.name,
      label: item.name,
      key: item.id,
      ...{ ...(item.category && { category: item.category }) },
    }));
  }

  // Convert data with firstName and lastName to select options
  function getUserOptions(data: any): SelectOption[] {
    return data
      .map((instructor: any) => ({
        value: instructor.id,
        name: instructor.first_name + ' ' + instructor.last_name,
        email: instructor.email,
        avatar: instructor.image?.url,
      }))
      .sort((a: any, b: any) => {
        if (a.name < b.name) {
          return -1;
        }
        return 1;
      });
  }

  // Convert data to select options
  const branchOption = getOptions(branches);
  const paymentOption = getOptions(paymentMethods);
  const tuvOption = getOptions(tuvs);
  const instructorOption = getUserOptions(instructors);
  const benefactorOption = getOptions(benefactors);
  const priceListOption = getOptions(priceList);

  // Selected class
  const selectedClasses: string[] = getValues('classes');

  const courseOption = React.useMemo(() => {
    // Return only available courses for selected class else return all courses
    if (selectedClasses && selectedClasses.length) {
      const filteredCourses = courses
        .filter((course) =>
          course.classes.some((x) => selectedClasses.includes(x.id))
        )
        .filter(
          (course) =>
            course.students.length < course.max_participants &&
            !course.archived_at &&
            !course.deleted_at
        );
      return filteredCourses.map((course) => ({
        value: course.id,
        name: course.name,
        label: course.name,
        key: course.id,
        description: `${formatDate(
          course.start_date,
          'DD.MM.YYYY'
        )} - ${formatDate(course.end_date, 'DD.MM.YYYY')}`,
        ...(course.classes[0]?.category && {
          category: course.classes[0].category,
        }),
      }));
    } else {
      return courses.map((course) => ({
        value: course.id,
        name: course.name,
        label: course.name,
        key: course.id,
        description: `${formatDate(
          course.start_date,
          'DD.MM.YYYY'
        )} - ${formatDate(course.end_date, 'DD.MM.YYYY')}`,
        ...(course.classes[0]?.category && {
          category: course.classes[0].category,
        }),
      }));
    }
  }, [courses, selectedClasses]);

  const classOption = React.useMemo(() => {
    if (props.student) {
      const classIds = props.student.classes.map((x) => x.id);
      const filteredClass = classes.filter(
        (x) => x.is_active || classIds.includes(x.id)
      );
      return getOptions(filteredClass);
    } else return getOptions(classes);
  }, [classes]);

  return (
    <FormGroup
      title={t('forms.sections.trainingInfo')}
      description={t('forms.descriptions.trainingInfo')}
      className={cn(className)}
    >
      <Controller
        name="branch_id"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => (
          <SelectDropdown
            onBlur={onBlur}
            options={branchOption}
            label={`${t('forms.labels.branch')} *`}
            name="branch"
            value={value}
            onChange={onChange}
            selectedKeys={[value]}
            errorMessage={errors?.branch_id?.message as string}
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
              inputProps={{
                label: `${t('forms.labels.startDate')} (optional)`,
              }}
              placeholderText={t('forms.placeholders.selectDate')}
              dateFormat="dd.MM.yyyy"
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
        render={({ field: { onChange, value, onBlur } }) => (
          <MultiSelect
            options={classOption}
            label={`${t('forms.labels.class')} *`}
            onBlur={onBlur}
            value={value}
            multiple={true}
            withCheckbox={true}
            withChips={true}
            onChange={onChange}
            error={errors?.classes && (errors?.classes?.message as string)}
            withSection
            searchable
            clearable
          />
        )}
      />

      <Controller
        name="issue_type"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => (
          <SelectDropdown
            options={issueTypeOption}
            label={`${t('forms.labels.issuance')} *`}
            name="issue_type"
            onBlur={onBlur}
            value={value}
            onChange={onChange}
            selectedKeys={[value]}
            errorMessage={errors?.issue_type?.message as string}
            returnType="string"
          />
        )}
      />

      <Controller
        name="courses"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => (
          <MultiSelect
            options={courseOption}
            label={`${t('forms.labels.course')} (optional)`}
            onBlur={onBlur}
            value={value}
            multiple={true}
            withCheckbox={true}
            withChips={true}
            onChange={onChange}
            error={errors?.courses?.message as string}
            searchable
            clearable
          />
        )}
      />

      <Controller
        name="price_list_id"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => {
          return (
            <MultiSelect
              options={priceListOption}
              label={`${t('forms.labels.price')} *`}
              onBlur={onBlur}
              value={value ? [value] : []}
              onChange={(vals) => onChange(vals[0] || '')}
              error={errors?.price_list_id?.message as string}
              searchable
              clearable
              withCheckbox={false}
            />
          );
        }}
      />

      <Controller
        name="payment_methods"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => {
          return (
            <SelectDropdown
              options={paymentOption}
              label={`${t('forms.labels.paymentMethod')} *`}
              name="payment_methods"
              value={value}
              onBlur={onBlur}
              onChange={onChange}
              selectedKeys={value}
              errorMessage={
                errors.payment_methods &&
                (errors?.payment_methods?.message as string)
              }
              multiple
            />
          );
        }}
      />

      <Controller
        name="benefactors"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => {
          return (
            <MultiSelect
              options={benefactorOption}
              label={`${t('forms.labels.costCenter')} (optional)`}
              onBlur={onBlur}
              value={value}
              onChange={onChange}
              error={errors?.benefactors?.message as string}
              multiple={true}
              withCheckbox={true}
              withChips={true}
              searchable
              clearable
            />
          );
        }}
      />

      <Controller
        name="driving_instructors"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => {
          return (
            <MultiSelect
              options={instructorOption}
              label={`${t('forms.labels.instructor')} (optional)`}
              value={value}
              onBlur={onBlur}
              multiple={true}
              withCheckbox={true}
              withChips={true}
              onChange={onChange}
              error={errors?.driving_instructors?.message as string}
              searchable
              clearable
            />
          );
        }}
      />

      <Controller
        name="application_date"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => {
          return (
            <DatePicker
              locale={'de'}
              inputProps={{ label: `${t('forms.labels.date')} (optional)` }}
              placeholderText={t('forms.placeholders.selectDate')}
              dateFormat="dd.MM.yyyy"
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
        label={`${t('forms.labels.returnNumber')} (optional)`}
        autoComplete="off"
        placeholder={t('forms.placeholders.enterReturnNumber')}
        type="number"
        {...register('return_number')}
        error={errors?.return_number?.message as string}
        maxLength={20}
      />

      <Input
        label={`${t('forms.labels.testCenter')} (optional)`}
        autoComplete="off"
        placeholder="Test Center"
        type="text"
        {...register('test_center')}
        error={errors?.test_center?.message as string}
      />

      <Controller
        name="tuvs"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => {
          return (
            <SelectDropdown
              options={tuvOption}
              label={`${t('forms.labels.tuv')} (optional)`}
              name="tuvs"
              onBlur={onBlur}
              value={value}
              onChange={onChange}
              selectionMode="multiple"
              withChips
              withCheckBox
              selectedKeys={value}
              errorMessage={errors?.tuvs?.message as string}
            />
          );
        }}
      />

      <Controller
        name="visual_aid"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => (
          <SwitchComponent
            color="primary"
            value={value}
            onBlur={onBlur}
            checked={value}
            onChange={onChange}
            className="mt-5"
          >
            {`${t('forms.labels.visualAid')} (optional)`}
          </SwitchComponent>
        )}
      />

      <Controller
        control={control}
        name="extra_training_info"
        render={({ field: { onChange, value, onBlur } }) => (
          <QuillEditor
            value={value}
            onBlur={onBlur}
            onChange={onChange}
            label={`${t('forms.labels.notes')} (optional)`}
            className="col-span-full [&_.ql-editor]:min-h-[100px]"
            labelClassName="font-medium text-gray-700 dark:text-gray-600 mb-1.5"
          />
        )}
      />
    </FormGroup>
  );
}
