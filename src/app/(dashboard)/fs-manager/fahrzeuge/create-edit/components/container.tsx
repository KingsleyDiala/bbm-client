import React, { useEffect } from 'react';
import ModalHeader from '@/components/modal/header';
import ModalFooter from '@/components/modal/footer';
import Body from './body';
import { Form } from '@/components/ui/form';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  createAddVehicleSchema,
  addVehicleInput,
} from '@/utils/validators/fahrzeug-schema';
import { SubmitHandler } from 'react-hook-form';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import toast from 'react-hot-toast';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import useClassStore from 'store/fs-manager/class-store';
import useInstructorStore from 'store/fs-manager/instructors';
import { useQueryClient } from 'react-query';
import {
  getPersonSelectOptions,
  getSelectOptions,
} from '@/utils/format-select-options';
import type { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import compareObjects from '@/utils/compare-objects';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import { cleanArray } from '@/utils/clean-array';
import {
  VehicleDefaultValues,
  mapTransmissionToGerman,
  mapStatusToGerman,
} from '../../[[...id]]/form-default-values';
import { carBrands } from '@/data/car-brands';

interface IContainer {
  vehicle?: TVehicle;
  onClose?: VoidFunction;
}

export type SelectOption = {
  name: string;
  value: string;
  category?: string;
  avatar?: string;
  email?: string;
};

interface FormUtils {
  classOptions: SelectOption[];
  instructorOptions: SelectOption[];
  brandOptions: SelectOption[];
  statusOptions: {
    name: string;
    value: string;
  }[];
  transmissionOptions: {
    name: string;
    value: string;
  }[];
  fuelTypeOptions: {
    name: string;
    value: string;
  }[];
  colorOptions: {
    name: string;
    value: string;
  }[];
}

// Vehicle status keys with English values for API
const vehicleStatusKeys = [
  'active',
  'inactive',
  'inMaintenance',
  'outOfService',
  'reserved',
  'waitingForApproval',
  'pendingMaintenance',
  'damaged',
  'archived',
] as const;

// Transmission types with English values for API
const transmissionKeys = ['manual', 'automatic'] as const;

// Fuel types with English values for API
const fuelTypeKeys = [
  'petrol',
  'diesel',
  'electric',
  'hybrid',
  'plugInHybrid',
  'cng',
  'lpg',
  'hydrogen',
] as const;

// Colors with English values for API
const colorKeys = [
  'black',
  'white',
  'silver',
  'gray',
  'red',
  'blue',
  'green',
  'yellow',
  'orange',
  'brown',
  'beige',
  'gold',
  'purple',
] as const;

// Helper functions to get localized options
export const getVehicleStatusOptions = (t: any) =>
  vehicleStatusKeys.map((key) => ({
    name: t(`vehicleStatuses.${key}`),
    value: key,
  }));

export const getTransmissionOptions = (t: any) =>
  transmissionKeys.map((key) => ({
    name: t(`vehicleTransmissions.${key}`),
    value: key,
  }));

export const getFuelTypeOptions = (t: any) =>
  fuelTypeKeys.map((key) => ({
    name: t(`vehicleOptions.fuelTypes.${key}`),
    value: key,
  }));

export const getColorOptions = (t: any) =>
  colorKeys.map((key) => ({
    name: t(`vehicleOptions.colors.${key}`),
    value: key,
  }));

const VehicleContainerView: React.FC<IContainer> = ({ vehicle, ...props }) => {
  // @ts-ignore
  const [reset, setReset] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const tForm = useTranslations('forms');
  const tCommon = useTranslations('common');

  const [formUtils, setFormUtils] = useState<FormUtils | undefined>({
    classOptions: [],
    instructorOptions: [],
    brandOptions: carBrands,
    statusOptions: getVehicleStatusOptions(tCommon),
    transmissionOptions: getTransmissionOptions(tCommon),
    fuelTypeOptions: getFuelTypeOptions(tCommon),
    colorOptions: getColorOptions(tCommon),
  });

  // Instantiate functions
  const router = useRouter();
  const vehicleStore = useVehicleStore();
  const classStore = useClassStore();
  const instructorStore = useInstructorStore();
  const queryClient = useQueryClient();

  // Onsubmit function
  const onSubmit: SubmitHandler<addVehicleInput> = async (data) => {
    setIsLoading(true);
    try {
      // Convert English values back to German for API
      const apiData = {
        ...data,
        transmission: mapTransmissionToGerman(data.transmission),
        status: mapStatusToGerman(data.status),
      };

      // Check if vehicle exists and create or update accordingly
      if (!vehicle) {
        const response = await vehicleApi.create(apiData);
        vehicleStore.addVehicle(response.data);
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.fahrzeuge.index);
        toast.success(tCommon('toast.success.vehicleCreated'));
      } else {
        const defaultValue = VehicleDefaultValues(vehicle);
        let updates: Partial<
          Omit<TVehicle, 'classes' | 'driving_instructors'>
        > & {
          classes?: string[];
          driving_instructors?: string[];
        } = compareObjects(defaultValue, apiData);

        updates = {
          ...updates,
          id: vehicle.id,
          ...(updates.classes && { classes: cleanArray(updates.classes) }),
          ...(updates.driving_instructors && {
            driving_instructors: cleanArray(updates.driving_instructors),
          }),
        };

        const response = await vehicleApi.update(updates);
        vehicleStore.updateVehicle(response.data);
        // Invalidate the vehicle query to refresh the data
        await queryClient.invalidateQueries(['vehicle', vehicle.id]);
        toast.success(tCommon('toast.success.vehicleUpdated'));
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.fahrzeuge.index);
      }
    } catch (error) {
      console.error(error);
      toast.error(tCommon('toast.errors.creatingVehicle'));
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch form utility data
  async function fetchFormData() {
    vehicleStore.setIsVehicleLoading(true);
    try {
      // API call
      const classResponse = await classApi.getAll();
      const instructorResponse = await instructorApi.getAll();

      // Convert response to option structure
      setFormUtils({
        statusOptions: getVehicleStatusOptions(tCommon),
        transmissionOptions: getTransmissionOptions(tCommon),
        brandOptions: carBrands,
        fuelTypeOptions: getFuelTypeOptions(tCommon),
        colorOptions: getColorOptions(tCommon),
        classOptions: getSelectOptions(
          classResponse.data.filter((x) => x.is_active),
          'name',
          'id',
          'category'
        ),
        instructorOptions: getPersonSelectOptions(
          instructorResponse.data,
          'first_name',
          'last_name',
          'id'
        ),
      });

      // Store data respectively
      classStore.setClasses(classResponse.data);
      instructorStore.setInstructor(instructorResponse.data);
    } catch (error) {
      toast.error(tCommon('toast.errors.fetchingResources'));
      vehicleStore.setVehicleError(error as string);
      instructorStore.setInstructorError(error as string);
      setFormUtils(undefined);
    } finally {
      vehicleStore.setIsVehicleLoading(false);
      instructorStore.setIsInstructorLoading(false);
    }
  }

  // Get required form utility data
  useEffect(() => {
    if (!classStore.classes.length || !instructorStore.instructors.length) {
      fetchFormData();
    } else {
      setFormUtils({
        transmissionOptions: getTransmissionOptions(tCommon),
        brandOptions: carBrands,
        fuelTypeOptions: getFuelTypeOptions(tCommon),
        colorOptions: getColorOptions(tCommon),
        instructorOptions: getPersonSelectOptions(
          instructorStore.instructors,
          'first_name',
          'last_name',
          'id'
        ),
        classOptions: getSelectOptions(
          classStore.classes.filter((x) => x.is_active),
          'name',
          'id',
          'category'
        ),
        statusOptions: getVehicleStatusOptions(tCommon),
      });
    }
  }, []);

  return (
    <Form<addVehicleInput>
      validationSchema={createAddVehicleSchema(tForm)}
      resetValues={reset}
      onSubmit={onSubmit}
      defaultValues={VehicleDefaultValues(vehicle)}
      useFormProps={{ mode: 'all' }}
    >
      {({
        register,
        control,
        trigger,
        formState: { errors, isSubmitting, isDirty, isValid },
      }) => {
        const isDisabled = Boolean(isValid && isDirty);
        return (
          <>
            <ModalHeader
              heading={
                !vehicle
                  ? tCommon('vehicleActions.createVehicle')
                  : tCommon('vehicleActions.editVehicle')
              }
            />
            <Body
              utils={formUtils}
              register={register}
              control={control}
              errors={errors}
              trigger={trigger}
              isEditMode={!!vehicle}
            />
            <ModalFooter
              onClose={props.onClose}
              isLoading={isLoading || isSubmitting}
              isDisabled={!isDisabled}
            />
          </>
        );
      }}
    </Form>
  );
};

export default VehicleContainerView;
