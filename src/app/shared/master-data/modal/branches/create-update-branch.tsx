'use client';
import toast from 'react-hot-toast';
import { Controller, SubmitHandler } from 'react-hook-form';
import { Text, Title } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import useCountriesStore from 'store/countries-store';
import {
  addBrachInput,
  createAddBranchSchema,
} from '@/utils/validators/branch-schema';
import useBranchStore from 'store/fs-manager/master-data/branch-store';
import { useMutation, useQuery } from '@tanstack/react-query';
import { TBranch } from '@/data/api/helper/fahrschule/branch';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import cn from '@/utils/class-names';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import compareObjects from '@/utils/compare-objects';
import SwitchComponent from '@/components/ui/switch-component';
import { externalAPI } from '@/utils/api';
import React, { useEffect } from 'react';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { QUERY_KEYS } from '@/config/query-config';

const MultiSelect = dynamic(() => import('@/components/ui/multi-select'), {
  ssr: false,
  loading: () => <SelectLoader />,
});
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface ICreateUpdateBranchForm {
  branch?: TBranch;
  onClose?: VoidFunction;
}
export default function CreateUpdateBranchForm(props: ICreateUpdateBranchForm) {
  const store = useBranchStore();
  const router = useRouter();
  const countryStore = useCountriesStore();
  const formsT = useTranslations('forms');
  const { showError } = useFeedbackModal();

  // Create schema with proper translation function
  const addBranchSchema = createAddBranchSchema((key: string, params?: any) =>
    formsT(key as any, params)
  );

  const countriesQuery = useQuery({
    queryKey: [QUERY_KEYS.COUNTRIES],
    queryFn: () => externalAPI.getCountries(),
  });

  // Handle countries success
  useEffect(() => {
    if (countriesQuery.data) {
      countryStore.setCountries(countriesQuery.data as any);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countriesQuery.data]);

  // Handle countries error
  useEffect(() => {
    if (countriesQuery.error) {
      showError(formsT('branch.errors.fetchingCountries'), {
        title: formsT('error'),
      });
    }
  }, [countriesQuery.error, formsT, showError]);

  // Use to make api post request to crate new branch
  const createMutation = useMutation({ mutationFn: branchApi.create });

  // Use to make api post request to update branch
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TBranch> }) =>
      branchApi.update(id, data),
  });

  const onSubmit: SubmitHandler<addBrachInput> = async (data) => {
    try {
      if (!props.branch) {
        const res = await createMutation.mutateAsync(data);
        store.addBranch(res.data);
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.masterData.branches.index);
        toast.success(
          <Text as="b" className="font-semibold">
            {formsT('branch.success.created')}
          </Text>
        );
      } else {
        // @ts-ignore
        const update = compareObjects(props.branch, data);
        const response = await updateMutation.mutateAsync({
          id: props.branch.id,
          data: update,
        });
        store.updateBranch(response?.data);
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.masterData.branches.index);
        toast.success(
          <Text as="b" className="font-semibold">
            {formsT('branch.success.updated')}
          </Text>
        );
      }
    } catch (error: any) {
      showError(formsT('branch.errors.updateFailed'), {
        title: formsT('error'),
      });
    }
  };

  const defaultValue = {
    name: props.branch?.name || '',
    address: props.branch?.address || '',
    postcode: props.branch?.postcode || '',
    city: props.branch?.city || '',
    country: props.branch?.country || 'Deutschland',
    phone: props.branch?.phone || '',
    email: props.branch?.email || '',
    owner_name: props.branch?.owner_name || '',
    is_active: props.branch?.is_active || false,
  };

  return (
    <div className="m-auto w-full">
      <Title as="h3" className="mb-6 text-lg">
        {props.branch
          ? formsT('branch.title.edit')
          : formsT('branch.title.create')}
      </Title>
      <Form<addBrachInput>
        validationSchema={addBranchSchema}
        onSubmit={onSubmit}
        useFormProps={{ mode: 'all' }}
        defaultValues={defaultValue}
      >
        {({
          register,
          control,
          formState: { errors, isSubmitting, isDirty, isValid },
        }) => {
          const isDisabled = Boolean(isDirty && isValid);
          return (
            <>
              <BranchForm
                control={control}
                register={register}
                errors={errors}
              />
              <div className="mt-8 flex justify-end gap-3">
                <Button
                  className="w-auto"
                  variant="outline"
                  onClick={() =>
                    props.onClose
                      ? props.onClose()
                      : router.push(routes.fsManager.masterData.branches.index)
                  }
                >
                  {formsT('branch.buttons.cancel')}
                </Button>
                <Button
                  color="primary"
                  type="submit"
                  isLoading={
                    createMutation.isPending ||
                    updateMutation.isPending ||
                    isSubmitting
                  }
                  disabled={!isDisabled}
                  className={cn(`w-auto`)}
                >
                  {props.branch
                    ? formsT('branch.buttons.save')
                    : formsT('branch.buttons.create')}
                </Button>
              </div>
            </>
          );
        }}
      </Form>
    </div>
  );
}

export function BranchForm({ register, control, errors }: any) {
  const store = useCountriesStore();
  const formsT = useTranslations('forms');

  const countryOption = React.useMemo(() => {
    if (!store.countries?.length) return [];
    return store.countries
      .map((country) => ({
        value: country.translations?.deu?.common || country.name?.common,
        name: country.translations?.deu?.common || country.name?.common,
        description:
          country.translations?.deu?.official || country.name?.official,
        avatar: country.flags?.png,
      }))
      .filter((item) => item.name)
      .sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''));
  }, [store.countries]);

  return (
    <div className="flex flex-col gap-4 text-gray-700">
      <Input
        autoComplete="off"
        type="text"
        label={formsT('branch.labels.name')}
        labelClassName="text-sm font-medium text-gray-900"
        placeholder={formsT('branch.placeholders.name')}
        {...register('name')}
        error={errors?.name?.message}
        color="primary"
      />
      <div className="flex flex-col gap-4 xs:flex-row xs:items-center">
        <Input
          autoComplete="off"
          type="tel"
          label={formsT('branch.labels.phone')}
          placeholder={formsT('branch.placeholders.phone')}
          labelClassName="text-sm font-medium text-gray-900"
          {...register('phone')}
          error={errors?.phone?.message}
          className="flex-grow"
          color="primary"
        />
        <Input
          autoComplete="off"
          type="email"
          label={formsT('branch.labels.email')}
          placeholder={formsT('branch.placeholders.email')}
          labelClassName="text-sm font-medium text-gray-900"
          {...register('email')}
          error={errors?.email?.message}
          className="flex-grow"
          color="primary"
        />
      </div>
      <Input
        autoComplete="off"
        type="text"
        label={formsT('branch.labels.street')}
        labelClassName="text-sm font-medium text-gray-900"
        placeholder={formsT('branch.placeholders.address')}
        {...register('address')}
        error={errors?.address?.message}
        color="primary"
      />
      <div className="flex flex-col gap-4 xs:flex-row xs:items-center">
        <Input
          autoComplete="off"
          type="number"
          maxLength={5}
          max={5}
          label={formsT('branch.labels.postalCode')}
          placeholder={formsT('branch.placeholders.postalCode')}
          labelClassName="text-sm font-medium text-gray-900"
          {...register('postcode')}
          error={errors?.postcode?.message}
          className="flex-grow"
          color="primary"
        />
        <Input
          autoComplete="off"
          type="text"
          label={formsT('branch.labels.city')}
          placeholder={formsT('branch.placeholders.city')}
          labelClassName="text-sm font-medium text-gray-900"
          {...register('city')}
          error={errors?.city?.message}
          className="flex-grow"
          color="primary"
        />
      </div>
      <Controller
        control={control}
        name="country"
        render={({ field: { onChange, value, onBlur } }) => (
          <MultiSelect
            searchable
            color="primary"
            options={countryOption}
            value={value ? [value] : []}
            onChange={(vals) => onChange((vals[0] as string) || '')}
            onBlur={onBlur}
            label={formsT('branch.labels.country')}
            placeholder={formsT('branch.placeholders.country')}
            error={errors?.country?.message as string}
            disablePortal
          />
        )}
      />
      <Input
        autoComplete="off"
        type="text"
        label={formsT('branch.labels.ownerName')}
        labelClassName="text-sm font-medium text-gray-900"
        placeholder={formsT('branch.placeholders.ownerName')}
        {...register('owner_name')}
        error={errors?.owner_name?.message}
        color="primary"
      />

      <Controller
        name="is_active"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => (
          <SwitchComponent
            name="is_active"
            value={value}
            onChange={onChange}
            className="mt-5"
            defaultSelected={value}
            onBlur={onBlur}
          >
            {formsT('branch.labels.active')}
          </SwitchComponent>
        )}
      />
    </div>
  );
}
