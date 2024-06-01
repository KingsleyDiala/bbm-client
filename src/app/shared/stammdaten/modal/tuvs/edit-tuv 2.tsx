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
import { addTuvInput, addTuvSchema } from '@/utils/validators/tuv-schema';
import { Switch } from '@/components/ui/switch';
import useTuvStore from 'store/fs-manager/stammdaten/tuv-store';
import { useMutation } from 'react-query';
import { tuvsData, TuvModel } from '@/data/api/helper/fahrschule/tuv';
import { useParams, useRouter } from 'next/navigation';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';

export default function EditTuvModalView() {
  // @ts-ignore
  const [reset, setReset] = useState({});
  const [isLoading, setLoading] = useState(false);
  const [id, setId] = useState<string>('');
  const store = useTuvStore();
  const params = useParams();
  const router = useRouter();

  // Use to make api post request to crate new tuv
  const mutate = useMutation(tuvsData.update, {
    onSuccess: (data) => {
      store.updateTuv(data?.data);
    },
  });

  useEffect(() => {
    if (params['id']) {
      setId(params['id'][0]);
    }
  }, [params]);

  const onSubmit: SubmitHandler<addTuvInput> = async (data) => {
    try {
      setLoading(true);

      await mutate.mutateAsync({ ...data, id });

      setLoading(false);
      router.push(routes.fsManager.stammdaten.tuv.index);
      toast.success(
        <Text as="b" className="font-semibold">
          Tuv successfully Updated!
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

  const tuv: TuvModel | any = store.getTuv(id);

  if (!tuv) {
    return (
      <div className="flex h-[400px] w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="m-auto w-full">
      <Title as="h3" className="mb-6 text-lg">
        Edit Tuv Branch
      </Title>
      <Form<addTuvInput>
        validationSchema={addTuvSchema}
        resetValues={reset}
        onSubmit={onSubmit}
        defaultValues={{
          name: tuv?.name,
          address: tuv?.address,
          postcode: tuv?.postcode,
          city: tuv?.city,
          country: tuv?.country,
          is_active: tuv?.isActive,
        }}
      >
        {({ register, control, formState: { errors } }) => (
          <>
            <TuvForm control={control} register={register} errors={errors} />
            <div className="mt-8 flex justify-end gap-3">
              <Button
                className="w-auto"
                variant="outline"
                onClick={() =>
                  router.push(routes.fsManager.stammdaten.tuv.index)
                }
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={isLoading} className="w-auto">
                Save
              </Button>
            </div>
          </>
        )}
      </Form>
    </div>
  );
}

export function TuvForm({ register, control, errors }: any) {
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
        maxLength={50}
      />
      <Input
        autoComplete="off"
        type="text"
        label="Address"
        labelClassName="text-sm font-medium text-gray-900"
        placeholder="Tuv Address"
        {...register('address')}
        error={errors?.address?.message}
        maxLength={80}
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
          maxLength={5}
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
          maxLength={30}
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
