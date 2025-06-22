'use client';

import { Controller, SubmitHandler } from 'react-hook-form';
import { Title } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import Select from '@/components/ui/select-dropdown';
import { usePathname, useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import SwitchComponent from '@/components/ui/switch-component';
import cn from '@/utils/class-names';
import { TTrainingHour } from '@/data/api/helper/fahrschule/finSuite/training-hours';
import useTrainingHoursStore from 'store/fs-manager/finsuite/training-hours-store';
import useClassStore from 'store/fs-manager/class-store';
import trainingHoursApi from '@/data/api/fs-manager/finSuite/training-details';
import QuantityInput from '@/components/ui/quantity-input';
import {
  addUpdateTrainingHourSchema,
  AddUpdateTrainingHourInput,
} from '@/utils/validators/create-update-training-hours.schema.';
import toast from 'react-hot-toast';
import compareObjects from '@/utils/compare-objects';
import axios, { isAxiosError } from 'axios';
import { useQuery } from 'react-query';
import priceListEntryTypeApi from '@/data/api/fs-manager/static-data/entry-types-api';
import { useModal } from '../../modal-views/use-modal';
import AlertComponent from '@/components/alert';

export default function TrainingHoursFormModalView(props: {
  trainingHour?: TTrainingHour;
  onClose?: () => void;
}) {
  const store = useTrainingHoursStore();
  const router = useRouter();
  const pathname = usePathname();
  const { openModal, closeModal } = useModal();

  const defaultValues = {
    duplicate_class_details: false,
    type: props.trainingHour?.product?.id ?? undefined,
    class_id: props.trainingHour?.class_id ?? undefined,
    mandatory_hours: props.trainingHour?.mandatory_hours ?? 0,
    duplicate_class_id: undefined,
    mins_per_hour: props.trainingHour?.mins_per_hour ?? 45,
  };

  const onSubmit: SubmitHandler<AddUpdateTrainingHourInput> = async (data) => {
    try {
      if (props.trainingHour) {
        // Update training data
        //@ts-ignore
        const payload = compareObjects(defaultValues, data);

        const response = await trainingHoursApi.update(
          props.trainingHour.id,
          payload
        );

        store.updateTrainingHour(response.data);
        toast.success('Eintrag erfolgreich bearbeitet!');

        // Close modal
        pathname ===
        routes.fsManager.finSuite.trainingHours.update(props.trainingHour.id)
          ? router.push(routes.fsManager.finSuite.trainingHours.index)
          : props.onClose && props.onClose();
      } else {
        // Create new training detail record
        const response = await trainingHoursApi.create(data);

        // Handle response
        if (Array.isArray(response.data)) {
          const data = [...store.trainingHours, ...response.data];
          store.setTrainingHours(data);
        } else {
          store.addTrainingHour(response.data);
        }
        toast.success('Eintrag erfolgreich angelegt!');

        // Close modal
        pathname === routes.fsManager.finSuite.trainingHours.create
          ? router.push(routes.fsManager.finSuite.trainingHours.index)
          : props.onClose && props.onClose();
      }
    } catch (error: any) {
      if (isAxiosError(error)) {
        if (error.status === 400) {
          openModal({
            view: (
              <AlertComponent
                title="Ungültige Eingabe"
                description={
                  error.response?.data?.message ||
                  error.response?.data?.msg ||
                  'Ungültige Eingabe. Bitte überprüfe deine Angaben.'
                }
                cancelButton={{
                  onClick: () => closeModal(),
                  label: 'Schließen',
                  color: 'primary',
                  variant: 'solid',
                }}
              />
            ),
          });
        } else if (error.status === 409) {
          openModal({
            view: (
              <AlertComponent
                title="Doppelter Eintrag"
                description={
                  error.response?.data?.message ||
                  error.response?.data?.msg ||
                  'Ein Eintrag mit diesen Daten existiert bereits.'
                }
                cancelButton={{
                  onClick: () => closeModal(),
                  label: 'Schließen',
                  color: 'primary',
                  variant: 'solid',
                }}
              />
            ),
          });
        } else {
          openModal({
            view: (
              <AlertComponent
                title="Unbekannter Fehler"
                description={
                  error.response?.data?.message ||
                  error.response?.data?.msg ||
                  'Fehler beim Speichern von Daten. Versuch es erneut oder kontaktiere den Support.'
                }
                cancelButton={{
                  onClick: () => closeModal(),
                  label: 'Schließen',
                  color: 'primary',
                  variant: 'solid',
                }}
              />
            ),
          });
        }
      } else {
        toast.error(
          'Fehler beim Speichern von Daten. Versuch es erneut oder kontaktiere den Support.'
        );
      }
    }
  };

  return (
    <div className="m-auto w-full">
      <Title as="h3" className="mb-5 py-3 text-lg">
        {props.trainingHour
          ? `${props.trainingHour.type} bearbeiten`
          : 'Neuer Eintrag'}
      </Title>
      <Form<AddUpdateTrainingHourInput>
        validationSchema={addUpdateTrainingHourSchema}
        resetValues={{}}
        onSubmit={onSubmit}
        defaultValues={defaultValues}
        useFormProps={{ mode: 'all' }}
      >
        {({
          register,
          control,
          watch,
          formState: { errors, isDirty, isValid, isSubmitting },
        }) => {
          const disabled = Boolean(isValid && isDirty);

          return (
            <>
              <TrainingHoursForm
                control={control}
                register={register}
                errors={errors}
                trainingHour={props.trainingHour}
                watch={watch}
              />
              <div className="mt-8 flex justify-end gap-3">
                <Button
                  className="w-auto"
                  variant="flat"
                  onClick={() =>
                    pathname ===
                      routes.fsManager.finSuite.trainingHours.create ||
                    (props.trainingHour &&
                      pathname ===
                        routes.fsManager.finSuite.trainingHours.update(
                          props.trainingHour.id
                        ))
                      ? router.push(
                          routes.fsManager.finSuite.trainingHours.index
                        )
                      : props.onClose && props.onClose()
                  }
                >
                  Abbrechen
                </Button>
                <Button
                  type="submit"
                  isLoading={isSubmitting}
                  disabled={!disabled}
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

export function TrainingHoursForm({
  control,
  errors,
  trainingHour,
  watch,
}: any) {
  const store = useClassStore();

  // Fetch entry types/products
  const entryTypesQuery = useQuery(
    'fetch-all-entry-types',
    priceListEntryTypeApi.getAll,
    {
      onError: (error) => {
        if (axios.isAxiosError(error)) {
          toast.error(
            error.response?.data?.message ||
              error.response?.data?.msg ||
              error.message
          );
        } else toast.error('Fehler beim Abrufen der Einträge');
      },
      cacheTime: 1000 * 60 * 10,
      refetchOnWindowFocus: true,
      // Retry failed requests up to 3 times with exponential delay
      retry: 1,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s
    }
  );

  const options = store.classes
    .filter((x) => x.training_details.length && x.is_active)
    .map((item) => ({
      value: item.id,
      label: item.name,
      name: item.name,
    }));

  const classOption = store.classes
    .filter((x) => x.is_active)
    .map((item) => ({
      value: item.id,
      label: item.name,
      name: item.name,
    }));

  const productOptions = entryTypesQuery.data?.data
    ? entryTypesQuery.data.data?.map((entry) => ({
        value: entry.id,
        name: entry.name,
        label: entry.description,
      }))
    : [];

  return (
    <div className="flex flex-col gap-5 text-gray-700">
      <Controller
        name="duplicate_class_details"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => (
          <SwitchComponent
            name="duplicate_class_details"
            value={value}
            checked={value}
            onChange={onChange}
            onBlur={onBlur}
            className="ml-1 mt-1"
            isDisabled={Boolean(!!trainingHour)}
          >
            <p className="text-[0.9rem]">Daten übertragen</p>
          </SwitchComponent>
        )}
      />
      {watch('duplicate_class_details') && !trainingHour && (
        <Controller
          control={control}
          name="duplicate_class_id"
          render={({ field: { onChange, value, onBlur } }) => (
            <Select
              name="duplicate_class_id"
              label="Daten übertragen"
              placeholder="Klasse auswählen"
              options={options}
              onChange={onChange}
              value={value}
              errorMessage={errors?.duplicate_class_id?.message as string}
              returnType="string"
              selectedKeys={value}
              onBlur={onBlur}
            />
          )}
        />
      )}
      <Controller
        control={control}
        name="class_id"
        render={({ field: { onChange, value, onBlur } }) => (
          <Select
            name="class_id"
            label="Klasse *"
            placeholder="Klasse auswählen"
            options={classOption}
            onChange={onChange}
            value={value}
            errorMessage={errors?.class_id?.message as string}
            returnType="string"
            selectedKeys={value}
            onBlur={onBlur}
          />
        )}
      />
      {!watch('duplicate_class_details') && (
        <Controller
          control={control}
          name="type"
          render={({ field: { onChange, value, onBlur } }) => {
            return (
              <Select
                name="type"
                label="Ausbildungsart *"
                placeholder="Ausbildungsart auswählen"
                options={productOptions}
                onChange={onChange}
                value={value}
                errorMessage={errors?.type?.message as string}
                returnType="string"
                selectedKeys={value}
                onBlur={onBlur}
              />
            );
          }}
        />
      )}
      <div className="grid grid-cols-2 gap-3">
        {!watch('duplicate_class_details') && (
          <Controller
            name="mandatory_hours"
            control={control}
            render={({ field: { onChange, value, onBlur } }) => {
              return (
                <QuantityInput
                  minDecrement={0}
                  onChange={onChange}
                  defaultValue={value}
                  name="mandatory_hours"
                  onBlur={onBlur}
                  label="Pflichtstunden *"
                  error={errors?.mandatory_hours?.message as string}
                />
              );
            }}
          />
        )}

        {!watch('duplicate_class_details') && (
          <Controller
            name="mins_per_hour"
            control={control}
            render={({ field: { onChange, value, onBlur } }) => {
              return (
                <QuantityInput
                  min={0}
                  minDecrement={0}
                  incrementBy={5}
                  onChange={onChange}
                  defaultValue={value}
                  name="mins_per_hour"
                  onBlur={onBlur}
                  label="Min. pro Stunde *"
                  error={errors?.mins_per_hour?.message as string}
                />
              );
            }}
          />
        )}
      </div>
    </div>
  );
}
