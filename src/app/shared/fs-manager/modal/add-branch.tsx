'use client';

import { useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { Controller, SubmitHandler } from 'react-hook-form';
import { useModal } from '@/app/shared/modal-views/use-modal';
import { Text, Title } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import SelectBox from '@/components/ui/select';
import useCountriesStore from 'store/countries-store';
import {
  addBrachInput,
  addBranchSchema,
} from '@/utils/validators/branch-schema';
import { Switch } from '@/components/ui/switch';
import useBranchStore from 'store/fs-manager/branch-store';
import { useMutation } from 'react-query';
import { branchesData } from '@/data/fahrschule/branches-data';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { useClickAway } from '@/hooks/use-click-away';


export default function AddBranchModalView() {
  const { closeModal } = useModal();
  const [reset, setReset] = useState({});
  const [isLoading, setLoading] = useState(false);
  const store = useBranchStore();
  const router = useRouter();
  const ref = useRef(null);

  useClickAway(ref, () => {
    // Go back to previous page
    router.push(routes.fsManager.stammdaten.branches.page);
  });

  // Use to make api post request to crate new branch
  const mutate = useMutation(branchesData.create, {
    onSuccess: (data) => {
      store.addBranch(data?.data);
    },
    onError: (error: any) => {
      console.log('error:', error);
      toast.error(
        <Text as="b" className="font-semibold">
          {error?.message}
        </Text>
      );
    }
  });

  const onSubmit: SubmitHandler<addBrachInput> = async (data) => {
    try {
      setLoading(true);

      await mutate.mutateAsync(data);

      setLoading(false);
      closeModal();
      toast.success(
        <Text as="b" className="font-semibold">
          Branch successfully created and added!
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

  return (
    <div ref={ref} className="m-auto p-6">
      <Title as="h3" className="mb-6 text-lg">
        Add New Branch
      </Title>
      <Form<addBrachInput>
        validationSchema={addBranchSchema}
        resetValues={reset}
        onSubmit={onSubmit}
        defaultValues={{
          name: null,
          address: null,
          postcode: null,
          city: null,
          country: 'Deutschland',
          is_active: true,
        }}
      >
        {({ register, control, formState: { errors } }) => (
          <>
            <BranchForm control={control} register={register} errors={errors} />
            <div className="mt-8 flex justify-end gap-3">
              <Button
                className="w-auto"
                variant="outline"
                onClick={() => router.push(routes.fsManager.stammdaten.branches.page)}
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={isLoading} className="w-auto">
                Add Branch
              </Button>
            </div>
          </>
        )}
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
        placeholder="Branch Address"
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
