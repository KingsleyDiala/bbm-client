'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Controller, SubmitHandler } from 'react-hook-form';
import { Text, Title } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import SelectBox from '@/components/ui/select';
import useCountriesStore from 'store/countries-store';
import { routes } from '@/config/routes';
import {
  addBrachInput,
  addBranchSchema,
} from '@/utils/validators/branch-schema';
import { Switch } from '@/components/ui/switch';
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import { useMutation } from 'react-query';
import { TBranch } from '@/data/api/helper/fahrschule/branch';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import { useParams, useRouter } from 'next/navigation';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import cn from '@/utils/class-names';

export default function EditBranchModalView() {
  // @ts-ignore
  const [reset, setReset] = useState({});
  const [isLoading, setLoading] = useState(false);
  const [id, setId] = useState<string>('');
  const store = useBranchStore();
  const params = useParams();
  const router = useRouter();

  // Use to make api post request to crate new branch
  const mutate = useMutation(branchApi.update, {
    onSuccess: (data) => {
      store.updateBranch(data?.data);
    },
    onError: (error: any) => {
      console.log('error:', error);
      toast.error(
        <Text as="b" className="font-semibold">
          {error?.message}
        </Text>
      );
    },
  });

  useEffect(() => {
    if (params['id']) {
      setId(params['id'][0]);
    }
  }, [params]);

  const onSubmit: SubmitHandler<addBrachInput> = async (data) => {
    try {
      setLoading(true);

      await mutate.mutateAsync({ ...data, id });

      setLoading(false);
      router.push(routes.fsManager.stammdaten.branches.index);
      toast.success(
        <Text as="b" className="font-semibold">
          TBranch successfully Updated!
        </Text>
      );
    } catch (error: any) {
      toast.error(
        <Text as="b" className="font-semibold">
          {error?.message}
        </Text>
      );
      setLoading(false);
    }
  };

  const branch: TBranch | any = store.getBranch(id);

  if (!branch) {
    return (
      <div className="flex h-[400px] w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="m-auto w-full">
      <Title as="h3" className="mb-6 text-lg">
        Filiale bearbeiten
      </Title>
      <Form<addBrachInput>
        validationSchema={addBranchSchema}
        resetValues={reset}
        onSubmit={onSubmit}
        defaultValues={{
          name: branch?.name,
          address: branch?.address,
          postcode: branch?.postcode,
          city: branch?.city,
          country: branch?.country,
          is_active: branch?.isActive,
        }}
      >
        {({
          register,
          control,
          formState: { errors, isSubmitting, isValid, isDirty },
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
                    router.push(routes.fsManager.stammdaten.branches.index)
                  }
                >
                  Abbrechen
                </Button>
                <Button
                  type="submit"
                  isLoading={isLoading || isSubmitting}
                  disabled={!isDisabled}
                  className={cn(
                    `w-auto ${
                      !isDisabled ? 'bg-primary-lighter' : 'bg-primary'
                    } ${
                      isDisabled && 'hover:bg-primary-dark'
                    } dark:text-gray-1000`
                  )}
                >
                  Speichern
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

  return (
    <div className="flex flex-col gap-4 text-gray-700">
      <Input
        autoComplete="off"
        type="text"
        label="Name"
        labelClassName="text-sm font-medium text-gray-900"
        placeholder="Brach Name"
        {...register('name')}
        error={errors?.name?.message}
      />
      <Input
        autoComplete="off"
        type="text"
        label="Address"
        labelClassName="text-sm font-medium text-gray-900"
        placeholder="TBranch Address"
        {...register('address')}
        error={errors?.address?.message}
      />
      <div className="flex flex-col gap-4 xs:flex-row xs:items-center">
        <Input
          autoComplete="off"
          type="text"
          label="Postcode"
          placeholder="Postal Code"
          labelClassName="text-sm font-medium text-gray-900"
          {...register('postcode')}
          error={errors?.postcode?.message}
          className="flex-grow"
        />
        <Input
          autoComplete="off"
          type="text"
          label="City"
          placeholder="City"
          labelClassName="text-sm font-medium text-gray-900"
          {...register('city')}
          error={errors?.city?.message}
          className="flex-grow"
        />
      </div>
      <Controller
        control={control}
        name="country"
        render={({ field: { onChange, value } }) => (
          <SelectBox
            name="country"
            label="Country"
            labelClassName="text-sm font-medium text-gray-900"
            // @ts-ignore
            placeholder="Select Country"
            options={store.countries as any}
            onChange={onChange}
            value={value}
            clearable
            onClear={() => onChange(null)}
            getOptionValue={(option) => option.value}
            error={errors?.country?.message as string}
          />
        )}
      />

      <Controller
        name="is_active"
        control={control}
        render={({ field: { value, onChange } }) => (
          <Switch
            name="is_active"
            label="Active status"
            value={value}
            checked={value}
            onChange={onChange}
            switchClassName="dark:border-gray-400"
            handlerClassName="dark:bg-gray-400"
            className="mt-5"
          />
        )}
      />
    </div>
  );
}
