'use client';
import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import CreateInstructorBody from './body';
import InstructorCreateFooter from './footer';
import StudentCreateHeader from './header';
import { useTranslations } from 'next-intl';
import {
  createInstructorFormSchema,
  CreateInstructorInput,
} from '@/utils/validators/create-instructor.schema';
import { useForm, FormProvider, SubmitHandler } from 'react-hook-form';
import { defaultValues } from './form-default-values';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import cn from '@/utils/class-names';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import { useQuery, useQueryClient } from 'react-query';
import compareObjects from '@/utils/compare-objects';

// Stores
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import useInstructorStore from 'store/fs-manager/instructors';

// for fetching data
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import axios from 'axios';
import { TInstructor } from 'store/fs-manager/types';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { QUERY_KEYS } from '@/config/query-config';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useCommonTranslation } from '@/hooks/use-translation';

// View component Props
interface IView {
  className?: string;
  instructor?: Omit<TInstructor, 'vehicles'> & { vehicles: TVehicle[] };
  onClose?: VoidFunction;
}

// Modal View Component
const CreateUpdateInstructorView = ({
  instructor,
  className,
  ...props
}: IView) => {
  const { t } = useCommonTranslation();
  const tForm = useTranslations('forms');
  const router = useRouter();
  const [isLoading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  // Instantiate sores
  const instructorStore = useInstructorStore();
  const classStore = useClassStore();
  const vehicleStore = useVehicleStore();
  const pathname = usePathname();
  const { closeModal } = useStackedModal();

  const methods = useForm<CreateInstructorInput>({
    resolver: zodResolver(createInstructorFormSchema(tForm)),
    defaultValues: defaultValues(instructor),
  });
  // Submit form data to create a new instructor

  const onSubmit: SubmitHandler<CreateInstructorInput> = async (data) => {
    try {
      if (instructor) {
        // Update instructor
        const defaultValue = defaultValues(instructor);

        // Changed input data
        const updates: Partial<CreateInstructorInput> = compareObjects(
          defaultValue,
          data
        );

        // Update instructor in the database
        // @ts-ignore
        const response = await instructorApi.update(instructor.id, updates);

        // Update instructor in the store
        instructorStore.updateInstructor(response.data);

        // Invalidate the instructor query to refetch the data
        await queryClient.invalidateQueries(['instructor', instructor.id]);

        // Send user to student details page accordingly
        if (pathname === routes.fsManager.fahrlehrer.create) {
          router.push(routes.fsManager.fahrlehrer.details(response.data.id));
        } else {
          closeModal(); // Close modal after update instead of opening a new one
        }

        toast.success(
          t('toast.success.updatedSuccessfully', {
            item: t('entities.instructor'),
          })
        );
      } else {
        // Create instructor record
        const payload: Partial<CreateInstructorInput> = {
          ...data,
          image_id: data.image_id === '' ? undefined : data.image_id,
        };
        // @ts-ignore
        const response = await instructorApi.create(payload);

        instructorStore.addInstructor(response.data);

        // Send user to student details page accordingly
        if (pathname === routes.fsManager.fahrlehrer.create) {
          router.push(routes.fsManager.fahrlehrer.details(response.data.id));
        } else {
          closeModal(); // Close modal after create instead of opening a new one
        }
        toast.success(t('toast.success.created'));
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.status === 409) {
        if (error.response?.data.message.toLowerCase() === 'email') {
          toast.error(t('forms.validation.emailAddressExists'));
          methods.setError(
            'email',
            {
              type: 'manual',
              message: t('forms.validation.emailAlreadyExists'),
            },
            { shouldFocus: true }
          );
        } else toast.error(t('forms.validation.dataConflict'));
      } else {
        toast.error(t('toast.errors.generalError'));
      }
    } finally {
      setLoading(false);
    }
  };

  // ======================== FETCH DEPENDENT DATA ========================

  // Fetch classes
  const { refetch: refreshClasses } = useQuery(
    QUERY_KEYS.CLASSES,
    classApi.getAll,
    {
      onSuccess: (data) => classStore.setClasses(data.data),
      // Prevent refetching data if data is already in the store and the user navigates back to the page
      enabled: false,
    }
  );

  // Fetch vehicles
  const { refetch: refreshVehicles } = useQuery(
    QUERY_KEYS.VEHICLES,
    vehicleApi.getAll,
    {
      onSuccess: (data) => vehicleStore.setVehicles(data.data),
      // Prevent refetching data if data is already in the store and the user navigates back to the page
      enabled: false,
    }
  );

  // Check if the data is already in the store and fetch it if it's not
  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      if (!mounted) return;

      // Check if we need to fetch any data
      const needsFetch =
        !classStore.classes.length || !vehicleStore.vehicles.length;

      if (!needsFetch) return; // Skip if all data is already loaded

      try {
        // Fetch data from the server on component mount if the data is not already in the store
        const promises = [];

        if (!classStore.classes.length) promises.push(refreshClasses());
        if (!vehicleStore.vehicles.length) promises.push(refreshVehicles());

        await Promise.allSettled(promises);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();

    return () => {
      mounted = false;
    };
  }, [
    refreshClasses,
    refreshVehicles,
    classStore.classes.length,
    vehicleStore.vehicles.length,
  ]); // Include refresh functions and store state to ensure proper reactivity

  return (
    <>
      <div>
        <FormProvider {...methods}>
          <form
            onSubmit={methods.handleSubmit(onSubmit)}
            autoComplete="off"
            autoSave="off"
            className={cn(
              'h-[87vh] min-h-[600px] w-[100%] px-[2%] [&_label.block>span]:font-medium',
              className
            )}
          >
            <StudentCreateHeader
              title={
                instructor
                  ? `${instructor?.first_name} ${instructor?.middle_name} ${instructor?.last_name}`
                  : t('forms.buttons.add') + ' ' + t('forms.labels.instructor')
              }
            />
            <CreateInstructorBody instructor={instructor as TInstructor} />
            <InstructorCreateFooter
              onClose={props.onClose}
              isLoading={isLoading}
            />
          </form>
        </FormProvider>
      </div>
    </>
  );
};

export default CreateUpdateInstructorView;
