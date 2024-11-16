'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Controller, SubmitHandler } from 'react-hook-form';
import { Text, Title } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import SelectBox from '@/components/ui/select';
import { routes } from '@/config/routes';
import { addClassInput, addClassSchema } from '@/utils/validators/class-schema';
import { Switch } from '@/components/ui/switch';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import { useMutation } from 'react-query';
import { TClass, classesData } from '@/data/api/helper/fahrschule/class';
import { useParams, useRouter } from 'next/navigation';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import cn from '@/utils/class-names';

export default function EditClassModalView() {
  // @ts-ignore
  const [reset, setReset] = useState({});
  const [isLoading, setLoading] = useState(false);
  const [id, setId] = useState<string>('');
  const store = useClassStore();
  const params = useParams();
  const router = useRouter();

  // Use to make api post request to crate new class
  const mutate = useMutation(classesData.update, {
    onSuccess: (data) => {
      store.updateClass(data?.data);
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

  const onSubmit: SubmitHandler<addClassInput> = async (data) => {
    try {
      setLoading(true);

      await mutate.mutateAsync({ ...data, id });

      setLoading(false);
      router.push(routes.fsManager.stammdaten.classes.index);
      toast.success(
        <Text as="b" className="font-semibold">
          Klasse erfolgreich aktualisiert!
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

  const data: TClass | any = store.getClass(id);

  if (!data) {
    return (
      <div className="flex h-[400px] w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="m-auto  w-full">
      <Title as="h3" className="mb-6 text-lg">
        Klasse bearbeiten
      </Title>
      <Form<addClassInput>
        validationSchema={addClassSchema}
        resetValues={reset}
        onSubmit={onSubmit}
        defaultValues={{
          name: data?.name,
          category: data?.category,
          description: data?.description,
          is_active: data?.isActive,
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
              <ClassForm
                control={control}
                register={register}
                errors={errors}
              />
              <div className="mt-8 flex justify-end gap-3">
                <Button
                  className="w-auto"
                  variant="outline"
                  onClick={() =>
                    router.push(routes.fsManager.stammdaten.classes.index)
                  }
                >
                  Abbrechen
                </Button>
                <Button
                  type="submit"
                  isLoading={isLoading || isSubmitting}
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

export function ClassForm({ register, control, errors }: any) {
  // Class categories
  const categories: any = [
    { value: 'Motorrad', label: 'Motorrad' },
    { value: 'PKW', label: 'PKW' },
    { value: 'LKW', label: 'LKW' },
    { value: 'Bus', label: 'Bus' },
    { value: 'Traktor', label: 'Traktor' },
    { value: 'Seminar', label: 'Seminar' },
    { value: 'Qualifikation', label: 'Qualifikation' },
    { value: 'Boot', label: 'Boot' },
    { value: 'Drohne', label: 'Drohne' },
    { value: 'Sonstiges', label: 'Sonstiges' },
  ];

  return (
    <div className="flex flex-col gap-4 text-gray-700">
      <Input
        autoComplete="off"
        type="text"
        label="Name"
        labelClassName="text-sm font-medium text-gray-900"
        placeholder="Class Name"
        {...register('name')}
        error={errors?.name?.message}
      />
      <Input
        autoComplete="off"
        type="text"
        label="Description (optional)"
        labelClassName="text-sm font-medium text-gray-900"
        placeholder="Class description"
        {...register('description')}
        error={errors?.address?.message}
      />
      <Controller
        control={control}
        name="category"
        render={({ field: { onChange, value } }) => (
          <SelectBox
            name="category"
            label="Category"
            labelClassName="text-sm font-medium text-gray-900"
            // @ts-ignore
            placeholder="Select category"
            options={categories}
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
