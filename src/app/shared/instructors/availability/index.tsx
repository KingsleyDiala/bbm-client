import SelectLoader from '@/components/loader/select-loader';
import DrawerComponent from '@/components/ui/drawer-component';
import SwitchComponent from '@/components/ui/switch-component';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import { useCommonTranslation } from '@/hooks/use-translation';
import { getSelectOptions } from '@/utils/format-select-options';
import { generateTimes } from '@/utils/times';
import dynamic from 'next/dynamic';
import React from 'react';
import {
  Controller,
  FormProvider,
  useForm,
  useFormContext,
} from 'react-hook-form';
import toast from 'react-hot-toast';
import SimpleBar from 'simplebar-react';
import useInstructorStore from 'store/fs-manager/instructors';
import { TInstructor } from 'store/fs-manager/types';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

interface IUpdateAvailability {
  onClose: () => void;
  onOpenChange: () => void;
  isOpen: boolean;
  instructor: TInstructor;
}
const UpdateAvailability: React.FC<IUpdateAvailability> = (props) => {
  const { t } = useCommonTranslation();
  const { showError } = useFeedbackModal();
  const defaultValues = React.useMemo(() => {
    return props.instructor.availability.reduce(
      (acc: Record<string, any>, availability) => {
        acc[`${availability.id}-from`] = availability.from_time;
        acc[`${availability.id}-till`] = availability.till_time;
        acc[`${availability.id}-available`] = availability.is_available;
        return acc;
      },
      {}
    );
  }, [props.instructor]);

  const methods = useForm({
    defaultValues: defaultValues,
  });

  // Reset default value
  React.useEffect(() => {
    methods.reset(defaultValues);
  }, [defaultValues, methods.reset]);

  const store = useInstructorStore();

  const onSubmit = async (data: Record<string, any>) => {
    try {
      // Extract data from form
      const availabilityData = props.instructor.availability.map(
        (availability) => ({
          id: availability.id,
          from_time: data[`${availability.id}-from`],
          till_time: data[`${availability.id}-till`],
          is_available: data[`${availability.id}-available`],
        })
      );

      // Filter only the objects with changed data
      const changedAvailabilityData = availabilityData.filter(
        (availability) => {
          const original = props.instructor.availability.find(
            (orig) => orig.id === availability.id
          );
          return (
            original &&
            (original.from_time !== availability.from_time ||
              original.till_time !== availability.till_time ||
              original.is_available !== availability.is_available)
          );
        }
      );

      const response = await instructorApi.update(props.instructor.id, {
        availability: changedAvailabilityData,
      });

      store.updateInstructor(response.data);
      toast.success(t('table.columns.availabilityUpdateSuccess'));
      props.onClose();
    } catch (error) {
      showError(t('table.columns.availabilityUpdateError'), {
        title: t('error'),
      });
    }
  };

  return (
    <FormProvider {...methods}>
      <DrawerComponent
        onClose={props.onClose}
        onOpenChange={props.onOpenChange}
        isOpen={props.isOpen}
        size="4xl"
        hideCloseButton
        classNames={{
          base: 'data-[placement=right]:sm:m-2 data-[placement=left]:sm:m-2 bg-gray-100 dark:bg-gray-0 rounded-medium',
        }}
        header={
          <>
            <Header
              name={`${props.instructor.first_name} ${props.instructor.last_name}`}
              t={t}
            />
          </>
        }
        bodyContent={<Body instructor={props.instructor} />}
        footerActionButtons={[
          {
            text: t('cancel'),
            onClick: props.onClose,
            variant: 'flat',
          },
          {
            text: t('save'),
            onClick: () => methods.handleSubmit(onSubmit)(),
            color: 'primary',
            type: 'submit',
            isDisabled: !methods.formState.isDirty,
            isLoading: methods.formState.isSubmitting,
          },
        ]}
      />
    </FormProvider>
  );
};

export default UpdateAvailability;

const Header = (props: {
  name: string;
  t: ReturnType<typeof useCommonTranslation>['t'];
}) => {
  return (
    <div>
      <h2>{props.t('table.columns.adjustAvailability')}</h2>
      <p className="text-[0.9rem] font-[400]">
        {props.t('table.columns.weeklyAvailabilityDescription', {
          name: props.name,
        })}
      </p>
    </div>
  );
};

const Body = (props: { instructor: TInstructor }) => {
  const { control, watch } = useFormContext();
  const { t } = useCommonTranslation();
  const timeOptions = getSelectOptions(
    generateTimes(30, '00:00', '24:00'),
    'value',
    'value'
  );
  return (
    <SimpleBar className="relative h-[calc(100%)] w-full">
      <div className="flex flex-col justify-center gap-5 py-5">
        {props.instructor.availability.map((availability) => {
          return (
            <div
              className="grid grid-cols-1 justify-center gap-4 sm:grid-cols-4"
              key={availability.id}
            >
              <div className="col-span-1 flex items-center gap-4">
                <Controller
                  name={`${availability.id}-available`}
                  control={control}
                  render={({ field: { onChange, value } }) => {
                    return value !== undefined ? (
                      <SwitchComponent
                        defaultSelected={value}
                        isSelected={value}
                        onChange={onChange}
                      />
                    ) : (
                      <></>
                    );
                  }}
                />
                <p>{availability.day}</p>
              </div>
              <div className="col-span-3 flex items-center gap-3">
                <Controller
                  name={`${availability.id}-from`}
                  control={control}
                  render={({ field: { onChange, value } }) => {
                    return (
                      <SelectDropdown
                        name={'from-time'}
                        onChange={onChange}
                        placeholder={t('lessons.from')}
                        value={value}
                        isDisabled={!watch(`${availability.id}-available`)}
                        selectedKeys={value}
                        aria-label="from-time"
                        options={timeOptions}
                        returnType="string"
                      />
                    );
                  }}
                />
                <Controller
                  name={`${availability.id}-till`}
                  control={control}
                  render={({ field: { onChange, value } }) => {
                    return (
                      <SelectDropdown
                        name="till-time"
                        placeholder={t('lessons.to')}
                        onChange={onChange}
                        value={value}
                        selectedKeys={value}
                        isDisabled={!watch(`${availability.id}-available`)}
                        aria-label="till-time"
                        options={timeOptions}
                        returnType="string"
                      />
                    );
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </SimpleBar>
  );
};
