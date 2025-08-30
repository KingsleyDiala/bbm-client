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
import {
  getPersonSelectOptions,
  getSelectOptions,
} from '@/utils/format-select-options';
import type { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import compareObjects from '@/utils/compare-objects';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import { cleanArray } from '@/utils/clean-array';
import { VehicleDefaultValues } from '../../[[...id]]/form-default-values';

interface IContainer {
  vehicle?: TVehicle;
  onClose?: VoidFunction;
}

export type SelectOption = {
  name: string;
  value: string;
};

interface FormUtils {
  classOptions: SelectOption[];
  instructorOptions: SelectOption[];
  statusOptions: {
    name: string;
    value: string;
  }[];
  transmissionOptions: {
    name: string;
    value: string;
  }[];
}

export const vehicleStatus = [
  { name: 'Aktiv', value: 'Aktiv' },
  { name: 'Inaktiv', value: 'Inaktiv' },
  { name: 'In Wartung', value: 'In Wartung' },
  { name: 'Außer Betrieb', value: 'Außer Betrieb' },
  { name: 'Reserviert', value: 'Reserviert' },
  { name: 'Warte auf Genehmigung', value: 'Warte auf Genehmigung' },
  { name: 'Ausstehende Wartung', value: 'Ausstehende Wartung' },
  { name: 'Beschädigt', value: 'Beschädigt' },
  { name: 'Archiviert', value: 'Archiviert' },
];

export const vehicleTransmission = [
  { name: 'Schaltung', value: 'Schaltung' },
  { name: 'Automatik', value: 'Automatik' },
];

const VehicleContainerView: React.FC<IContainer> = ({ vehicle, ...props }) => {
  // @ts-ignore
  const [reset, setReset] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const tForm = useTranslations('forms');

  const [formUtils, setFormUtils] = useState<FormUtils | undefined>({
    classOptions: [],
    instructorOptions: [],
    statusOptions: vehicleStatus,
    transmissionOptions: vehicleTransmission,
  });

  // Instantiate functions
  const router = useRouter();
  const vehicleStore = useVehicleStore();
  const classStore = useClassStore();
  const instructorStore = useInstructorStore();

  // Onsubmit function
  const onSubmit: SubmitHandler<addVehicleInput> = async (data) => {
    setIsLoading(true);
    try {
      // Check if vehicle exists and create or update accordingly
      if (!vehicle) {
        const response = await vehicleApi.create(data);
        vehicleStore.addVehicle(response.data);
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.fahrzeuge.index);
        toast.success('fahrzeug erfolgreich angelegt');
      } else {
        const defaultValue = VehicleDefaultValues(vehicle);
        let updates: Partial<
          Omit<TVehicle, 'classes' | 'driving_instructors'>
        > & {
          classes?: string[];
          driving_instructors?: string[];
        } = compareObjects(defaultValue, data);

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
        toast.success('fahrzeug erfolgreich bearbeitet');
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.fahrzeuge.index);
      }
    } catch (error) {
      console.error(error);
      toast.error('Fehler beim Erstellen des fahrzeugs!');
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
        statusOptions: vehicleStatus,
        transmissionOptions: vehicleTransmission,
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
      toast.error('Fehler beim Abrufen von Ressourcen');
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
        transmissionOptions: vehicleTransmission,
        instructorOptions: getPersonSelectOptions(
          instructorStore.instructors,
          'first_name',
          'last_name',
          'id'
        ),
        classOptions: getSelectOptions(
          classStore.classes,
          'name',
          'id',
          'category'
        ),
        statusOptions: vehicleStatus,
      });
    }
  }, []);

  return (
    <Form<addVehicleInput>
      validationSchema={createAddVehicleSchema(tForm)}
      resetValues={reset}
      onSubmit={onSubmit}
      defaultValues={VehicleDefaultValues(vehicle)}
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
              heading={!vehicle ? 'Fahrzeug anlegen' : 'Fahrzeug bearbeiten'}
            />
            <Body
              utils={formUtils}
              register={register}
              control={control}
              errors={errors}
              trigger={trigger}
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
