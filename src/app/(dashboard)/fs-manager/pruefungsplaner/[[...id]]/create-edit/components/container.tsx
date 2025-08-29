import React, { useEffect } from 'react';
import ModalHeader from '@/components/modal/header';
import ModalFooter from '@/components/modal/footer';
import Body from './body';
import { Form } from '@/components/ui/form';
import { useState } from 'react';
import {
  addTestPlanInput,
  createAddTestPlanSchema,
} from '@/utils/validators/test-planner-schema';
import { SubmitHandler } from 'react-hook-form';
import {
  DrivingTestPlanStatus,
  TestPlanDefaultValues,
  TrainingTestType,
} from '../../form-default-values';
import testsPlanApi from '@/data/api/fs-manager/test-planner-api';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import toast from 'react-hot-toast';
import { getSelectOptions } from '@/utils/format-select-options';
import { TTestPlan } from 'store/fs-manager/test-store';
import compareObjects from '@/utils/compare-objects';
import useTestPlanStore from 'store/fs-manager/test-store';
import tuvApi from '@/data/api/fs-manager/stammdaten/tuv-api';
import useTuvStore from 'store/fs-manager/stammdaten/tuv-store';
import axios from 'axios';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import useClassStore from 'store/fs-manager/class-store';
import { useTranslations } from 'next-intl';

interface IContainer {
  testPlan?: Omit<TTestPlan, 'class'> & { class: string };
  onClose?: VoidFunction;
}

export type SelectOption = {
  name: string;
  value: string;
};

interface FormUtils {
  tuvOptions: SelectOption[];
  statusOptions: SelectOption[];
  typeOptions: SelectOption[];
  classOptions: SelectOption[];
}

const ExamPlannerContainerView: React.FC<IContainer> = ({
  testPlan,
  ...props
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const tForm = useTranslations('forms');

  const [formUtils, setFormUtils] = useState<FormUtils | undefined>({
    typeOptions: Object.values(TrainingTestType).map((item) => ({
      name: item,
      value: item,
    })),
    statusOptions: Object.values(DrivingTestPlanStatus).map((item) => ({
      name: item,
      value: item,
    })),
    tuvOptions: [],
    classOptions: [],
  });

  // Instantiate functions
  const router = useRouter();
  const testPlanStore = useTestPlanStore();
  const tuvStore = useTuvStore();
  const classStore = useClassStore();

  // Onsubmit function
  const onSubmit: SubmitHandler<addTestPlanInput> = async (data) => {
    setIsLoading(true);
    try {
      // Check if testPlan exists and create or update accordingly
      if (!testPlan) {
        const payload = {
          ...data,
          date: new Date(data.date).toISOString(),
          seats_available: JSON.parse(data.seats_available) as number,
          status: data.status as DrivingTestPlanStatus,
        };
        const response = await testsPlanApi.create(payload);
        testPlanStore.addTest(response.data);
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.pruefungsplaner.index);
        toast.success('Prüfung erfolgreich angelegt');
      } else {
        const defaultValue = TestPlanDefaultValues(testPlan);
        // @ts-ignore
        let updates: Partial<
          Omit<TTestPlan, 'test_center' | 'type' | 'status'>
        > & {
          test_center?: string;
          type?: TrainingTestType;
          status?: DrivingTestPlanStatus;
          id: string;
          deleted_at?: string;
          archived_at?: string;
          classes?: string[];
        } = compareObjects(defaultValue, data);

        updates = {
          ...updates,
        };

        const response = await testsPlanApi.update(testPlan.id, updates);
        testPlanStore.updateTest(response.data);
        toast.success('Prüfung erfolgreich bearbeitet');
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.pruefungsplaner.index);
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            'Es ist ein Fehler beim Speichern der Daten aufgetreten.'
        );
      } else {
        console.error(error);
        toast.error('Es ist ein Fehler beim Speichern der Daten aufgetreten.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch form utility data
  async function fetchFormData() {
    testPlanStore.setIsTestLoading(true);
    classStore.setIsClassLoading(true);
    try {
      // API call
      const tuvResponse = await tuvApi.getAll();
      const classResponse = await classApi.getAll();

      // Convert response to option structure
      setFormUtils({
        statusOptions: Object.values(DrivingTestPlanStatus).map((item) => ({
          name: item,
          value: item,
        })),
        typeOptions: Object.values(TrainingTestType).map((item) => ({
          name: item,
          value: item,
        })),
        tuvOptions: getSelectOptions(tuvResponse.data, 'name', 'id'),
        classOptions: getSelectOptions(
          classResponse.data.filter((x) => x.is_active),
          'name',
          'id',
          'category'
        ),
      });

      // Store data respectively
      tuvStore.setTuvs(tuvResponse.data);
      classStore.setClasses(classResponse.data);
    } catch (error) {
      setFormUtils(undefined);
    } finally {
      testPlanStore.setIsTestLoading(false);
      classStore.setIsClassLoading(false);
    }
  }

  // Get required form utility data
  useEffect(() => {
    if (!tuvStore.tuvs.length || !classStore.classes.length) {
      fetchFormData();
    } else {
      setFormUtils({
        typeOptions: Object.values(TrainingTestType).map((item) => ({
          name: item,
          value: item,
        })),
        tuvOptions: getSelectOptions(tuvStore.tuvs, 'name', 'id'),
        statusOptions: Object.values(DrivingTestPlanStatus).map((item) => ({
          name: item,
          value: item,
        })),
        classOptions: getSelectOptions(
          classStore.classes,
          'name',
          'id',
          'category'
        ),
      });
    }
  }, []);

  return (
    <Form<addTestPlanInput>
      validationSchema={createAddTestPlanSchema(tForm)}
      resetValues={{}}
      onSubmit={onSubmit}
      defaultValues={TestPlanDefaultValues(testPlan)}
      useFormProps={{ mode: 'all' }}
    >
      {({
        register,
        control,
        formState: { errors, isSubmitting, isDirty, isValid },
      }) => {
        const isDisabled = Boolean(isDirty && isValid);
        return (
          <>
            <ModalHeader
              heading={!testPlan ? 'Prüfung anlegen' : 'Prüfung bearbeiten'}
            />
            <Body
              utils={formUtils}
              register={register}
              control={control}
              errors={errors}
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

export default ExamPlannerContainerView;
