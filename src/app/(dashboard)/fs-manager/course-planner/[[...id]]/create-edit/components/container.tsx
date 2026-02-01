import React from 'react';
import ModalHeader from '@/components/modal/header';
import ModalFooter from '@/components/modal/footer';
import Body from './body';
import { Form } from '@/components/ui/form';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useCommonTranslation } from '@/hooks/use-translation';
import {
  createAddCourseSchema,
  addCourseInput,
} from '@/utils/validators/kursplanner-schema';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { SubmitHandler } from 'react-hook-form';
import { CoursePlannerDefaultValues } from '../../form-default-values';
import { trainingCourse } from '@/data/api/helper/fahrschule/course';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import toast from 'react-hot-toast';
import useTrainingCourseStore from 'store/fs-manager/course-planner';
import { getSelectOptions } from '@/utils/format-select-options';
import type { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { camelCaseToUnderscore } from '@/utils/camelcase-to-underscore';
import compareObjects from '@/utils/compare-objects';
import { useModal } from '@/app/shared/modal-views/use-modal';
import { isAxiosError } from 'axios';
import AlertComponent from '@/components/alert';

interface ContainerProps {
  course?: TTrainingCourse | undefined | null;
  onClose?: VoidFunction;
}

export type SelectOption = {
  name: string;
  value: string;
};

const CoursePlanContainerView: React.FC<ContainerProps> = ({
  course,
  ...props
}) => {
  // @ts-ignore
  const [reset, setReset] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const tForm = useTranslations('forms');
  const { t } = useCommonTranslation();
  const { openModal, closeModal } = useModal();
  const { showError } = useFeedbackModal();

  // Instantiate functions
  const router = useRouter();
  const store = useTrainingCourseStore();

  // Onsubmit function
  const onSubmit: SubmitHandler<addCourseInput> = async (data) => {
    setIsLoading(true);
    try {
      // Check if course exists and create or update accordingly
      if (!course) {
        const response = await trainingCourse.create(data);
        store.addCourse(response.data.data);
        toast.success(t('courses.createSuccess'));
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.coursePlanner.index);
      } else {
        const updatedFields = compareObjects(
          CoursePlannerDefaultValues(selectedCourse),
          data as any
        );
        const response = await trainingCourse.update(course.id, updatedFields);
        store.updateCourse(response.data.data);
        toast.success(t('courses.updateSuccess'));
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.coursePlanner.index);
      }
    } catch (error) {
      if (isAxiosError(error)) {
        // Handle conflict (409) or validation errors (400, 422) with modal
        const statusCode = error.response?.status;
        if (statusCode === 409 || statusCode === 400 || statusCode === 422) {
          openModal({
            view: (
              <AlertComponent
                cancelButton={{
                  onClick: () => closeModal(),
                  label: t('dialogs.buttons.ok'),
                  variant: 'solid',
                  color: 'primary',
                }}
                description={error.response?.data.message ?? ''}
                title={
                  error.response?.data.title ??
                  t('dialogs.titles.actionBlocked')
                }
              />
            ),
          });
        } else {
          // Show generic error for other status codes
          showError(
            error.response?.data?.message || t('courses.saveError'),
            { title: t('error') }
          );
        }
      } else {
        showError(t('courses.saveError'), { title: t('error') });
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Create array of selected classes for select options
  const classes = getSelectOptions(course?.classes || [], 'name', 'id').map(
    (item) => item.value
  );
  const selectedCourse = camelCaseToUnderscore({ ...course, classes } as any);

  return (
    <Form<addCourseInput>
      validationSchema={createAddCourseSchema(tForm)}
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
        getValues,
        formState: { errors, isSubmitting, isDirty, isValid },
      }) => {
        const isDisabled = Boolean(isDirty && isValid);
        return (
          <div className="flex max-h-[85vh] flex-col overflow-hidden">
            <ModalHeader
              heading={
                !course ? t('courses.createCourse') : t('courses.editCourse')
              }
            />
            <Body
              register={register}
              control={control}
              errors={errors}
              setError={setError}
              clearErrors={clearErrors}
              watch={watch}
              getValues={getValues}
            />
            <ModalFooter
              onClose={props.onClose}
              isLoading={isLoading || isSubmitting}
              isDisabled={!isDisabled}
            />
          </div>
        );
      }}
    </Form>
  );
};

export default CoursePlanContainerView;
