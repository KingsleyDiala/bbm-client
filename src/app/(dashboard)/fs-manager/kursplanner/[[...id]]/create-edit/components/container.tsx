import React, { useEffect } from 'react';
import ModalHeader from '@/components/modal/header';
import ModalFooter from '@/components/modal/footer';
import Body from './body';
import { Form } from '@/components/ui/form';
import { useState } from 'react';
import {
  addCourseSchema,
  addCourseInput,
} from '@/utils/validators/kursplanner-schema';
import { SubmitHandler } from 'react-hook-form';
import { CoursePlannerDefaultValues } from '../../form-default-values';
import { trainingCourse } from '@/data/api/helper/fahrschule/course';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import toast from 'react-hot-toast';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import { getSelectOptions } from '@/utils/format-select-options';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import type { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { camelCaseToUnderscore } from '@/utils/camelcase-to-underscore';
import compareObjects from '@/utils/compare-objects';

interface ContainerProps {
  course?: TTrainingCourse | undefined | null;
}

export type SelectOption = {
  name: string;
  value: string;
};

const Container: React.FC<ContainerProps> = ({ course }) => {
  // @ts-ignore
  const [reset, setReset] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [classesOptions, setClassesOptions] = useState<SelectOption[]>([]);

  // Instantiate functions
  const router = useRouter();
  const store = useTrainingCourseStore();
  const classStore = useClassStore();

  // Onsubmit function
  const onSubmit: SubmitHandler<addCourseInput> = async (data) => {
    setIsLoading(true);
    try {
      // Check if course exists and create or update accordingly
      if (!course) {
        const response = await trainingCourse.create(data);
        store.addCourse(response.data);
        toast.success('Kurs erfolgreich angelegt');
        router.push(routes.fsManager.kursplanner.index);
      } else {
        const updatedFields = compareObjects(
          CoursePlannerDefaultValues(selectedCourse),
          data as any
        );
        const response = await trainingCourse.update(course.id, updatedFields);
        store.updateCourse(response.data);
        toast.success('Kurs erfolgreich bearbeitet');
        router.push(routes.fsManager.kursplanner.index);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch classes
  async function getData() {
    classStore.setIsClassLoading(true);
    try {
      const response = await classApi.getAll();
      setClassesOptions(
        getSelectOptions(response.data, 'name', 'id', 'category')
      );
    } catch (error) {
      classStore.setClassError(error);
    } finally {
      classStore.setIsClassLoading(false);
    }
  }

  // Fetch classes if not available in store
  useEffect(() => {
    if (!classStore.classes.length) {
      getData();
    } else {
      setClassesOptions(
        getSelectOptions(classStore.classes, 'name', 'id', 'category')
      );
      classStore.setIsClassLoading(false);
    }
  }, [classStore.classes]);

  // Create array of selected classes for select options
  const classes = getSelectOptions(course?.classes || [], 'name', 'id').map(
    (item) => item.value
  );
  const selectedCourse = camelCaseToUnderscore({ ...course, classes } as any);

  return (
    <Form<addCourseInput>
      validationSchema={addCourseSchema}
      resetValues={reset}
      onSubmit={onSubmit}
      defaultValues={CoursePlannerDefaultValues(selectedCourse)}
      useFormProps={{ mode: 'all' }}
    >
      {({
        register,
        control,
        setError,
        clearErrors,
        watch,
        formState: { errors, isSubmitting, isDirty, isValid },
      }) => {
        const isDisabled = Boolean(isDirty && isValid);
        return (
          <>
            <ModalHeader
              heading={!course ? 'Kurs anlegen' : 'Kurs bearbeiten'}
            />
            <Body
              classOptions={classesOptions}
              register={register}
              control={control}
              errors={errors}
              setError={setError}
              clearErrors={clearErrors}
              watch={watch}
            />
            <ModalFooter
              isLoading={isLoading || isSubmitting}
              isDisabled={isDisabled}
            />
          </>
        );
      }}
    </Form>
  );
};

export default Container;
