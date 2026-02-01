'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Controller, SubmitHandler } from 'react-hook-form';
import { Text, Title } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import {
  addClassInput,
  createAddClassSchema,
} from '@/utils/validators/class-schema';
import useClassStore from 'store/fs-manager/master-data/class-store';
import { useMutation } from '@tanstack/react-query';
import { TClass } from '@/data/api/helper/fahrschule/class';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import cn from '@/utils/class-names';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import compareObjects from '@/utils/compare-objects';
import SwitchComponent from '@/components/ui/switch-component';
import Select from '@/components/ui/select-dropdown';
import { useSafeBack } from '@/hooks/use-safe-back';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface AddClassModalViewProps {
  class?: TClass;
  onClose?: VoidFunction;
}
export default function CreateUpdateClassModalView(
  props: AddClassModalViewProps
) {
  // @ts-ignore
  const [reset, setReset] = useState({});
  const store = useClassStore();
  const router = useRouter();
  const safeBack = useSafeBack();
  const tForm = useTranslations('forms');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  const defaultValues = {
    name: props.class?.name ?? '',
    category: props.class?.category ?? '',
    description: props.class?.description ?? '',
    is_active:
      props.class?.is_active === undefined ? true : props.class?.is_active,
  };

  // Use to make api post request to crate or update class
  const createMutation = useMutation({ mutationFn: classApi.create });
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TClass> }) =>
      classApi.update(id, data),
  });

  const onSubmit: SubmitHandler<addClassInput> = async (data) => {
    if (!props.class) {
      try {
        const res = await createMutation.mutateAsync(data);
        store.addClass(res.data);
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.masterData.classes.index);
        toast.success(
          <Text as="b" className="font-semibold">
            Klasse erfolgreich angelegt!
          </Text>
        );
      } catch (error: any) {
        const errorMessage =
          error?.response?.data?.message ||
          'Fehler beim Erstellen der Klasse! Versuch es noch einmal.';
        showError(errorMessage, { title: tCommon('error') });
      }
    } else {
      try {
        const compare = compareObjects(defaultValues, data);
        const res = await updateMutation.mutateAsync({
          id: props.class.id,
          data: compare,
        });
        store.updateClass(res.data);
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.masterData.classes.index);
        toast.success(
          <Text as="b" className="font-semibold">
            Klasse erfolgreich aktualisiert!
          </Text>
        );
      } catch (error: any) {
        const errorMessage =
          error?.response?.data?.message ||
          'Fehler beim Aktualisieren der Klasse! Versuch es noch einmal.';
        showError(errorMessage, { title: tCommon('error') });
      }
    }
  };

  return (
    <div className="m-auto w-full">
      <Title as="h3" className="mb-6 text-lg">
        Klasse anlegen
      </Title>
      <Form<addClassInput>
        validationSchema={createAddClassSchema(tForm)}
        resetValues={reset}
        onSubmit={onSubmit}
        defaultValues={defaultValues}
        useFormProps={{ mode: 'all' }}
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
                  onClick={() => (props.onClose ? props.onClose() : safeBack())}
                >
                  Abbrechen
                </Button>
                <Button
                  type="submit"
                  isLoading={isSubmitting}
                  disabled={!isDisabled}
                  color="primary"
                  className={cn(`w-auto`)}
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
    <div className="flex flex-col gap-5 text-gray-700">
      <Input
        autoComplete="off"
        type="text"
        label="Name *"
        labelClassName="text-sm font-medium text-gray-900"
        placeholder="Name der Klasse"
        {...register('name')}
        error={errors?.name?.message}
      />
      <Input
        autoComplete="off"
        type="text"
        label="Beschreibung (optional)"
        labelClassName="text-sm font-medium text-gray-900"
        placeholder="Klassenbeschreibung"
        {...register('description')}
        maxLength={100}
        error={errors?.description?.message}
      />
      <Controller
        control={control}
        name="category"
        render={({ field: { onChange, value, onBlur } }) => (
          <Select
            name="category"
            label="Kategorie *"
            placeholder="Kategorie auswählen"
            options={categories}
            selectedKeys={value}
            onBlur={onBlur}
            onChange={onChange}
            value={value}
            returnType="string"
            errorMessage={errors?.category?.message as string}
          />
        )}
      />

      <Controller
        name="is_active"
        control={control}
        render={({ field: { value, onChange } }) => (
          <SwitchComponent
            name="is_active"
            value={value}
            checked={value}
            onChange={onChange}
            defaultSelected={value}
          >
            Active status
          </SwitchComponent>
        )}
      />
    </div>
  );
}
