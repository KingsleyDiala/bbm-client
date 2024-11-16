'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Controller, SubmitHandler } from 'react-hook-form';
import { Text, Title } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import SelectBox from '@/components/ui/select';
import { addClassInput, addClassSchema } from '@/utils/validators/class-schema';
import { Switch } from '@/components/ui/switch';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import { useMutation } from 'react-query';
import { classesData } from '@/data/api/helper/fahrschule/class';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import cn from '@/utils/class-names';

export default function AddClassModalView() {
  // @ts-ignore
  const [reset, setReset] = useState({});
  const [isLoading, setLoading] = useState(false);
  const store = useClassStore();
  const router = useRouter();

  // Use to make api post request to crate new class
  const mutate = useMutation(classesData.create, {
    onSuccess: (data) => {
      store.addClass(data?.data);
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

  const onSubmit: SubmitHandler<addClassInput> = async (data) => {
    try {
      setLoading(true);

      await mutate.mutateAsync(data);

      setLoading(false);
      router.push(routes.fsManager.stammdaten.classes.index);
      toast.success(
        <Text as="b" className="font-semibold">
          Klasse erfolgreich erstellt und hinzugefügt!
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
    <div className="m-auto w-full">
      <Title as="h3" className="mb-6 text-lg">
        Klasse anlegen
      </Title>
      <Form<addClassInput>
        validationSchema={addClassSchema}
        resetValues={reset}
        onSubmit={onSubmit}
        defaultValues={{
          name: null,
          category: null,
          description: '',
          is_active: true,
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
                  disabled={!isDisabled}
                  className={cn(
                    `w-auto ${
                      !isDisabled ? 'bg-primary-lighter' : 'bg-primary'
                    } ${
                      isDisabled && 'hover:bg-primary-dark'
                    } dark:text-gray-1000`
                  )}
                >
                  Klasse hinzufügen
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
        placeholder="Class name"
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
        maxLength={100}
        error={errors?.address?.message}
      />
      <Controller
        control={control}
        name="category"
        render={({ field: { onChange, value } }) => (
          <SelectBox
            name="category"
            label="Category"
            dropdownClassName="w-full h-[230px]"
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
