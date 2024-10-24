import React, { useEffect } from 'react';
import ModalHeader from '@/components/modal/header';
import ModalFooter from '@/components/modal/footer';
import Body from './body';
import { Form } from '@/components/ui/form';
import { useState } from 'react';
import {
  addTestPlanInput,
  addTestPlanSchema,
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
import useInstructorStore from 'store/fs-manager/instructors';
import { getSelectOptions } from '@/utils/format-select-options';
import { TTestPlannerStore } from 'store/fs-manager/test-store';
import compareObjects from '@/utils/compare-objects';
import useTestPlanStore from 'store/fs-manager/test-store';
import tuvApi from '@/data/api/fs-manager/stammdaten/tuv-api';
import useTuvStore from 'store/fs-manager/stammdaten/tuv-store';
import instructorApi from '@/data/api/fs-manager/instructor-api';

interface IContainer {
  testPlan?: TTestPlannerStore;
}

export type SelectOption = {
  name: string;
  value: string;
};

interface FormUtils {
  tuvOptions: SelectOption[];
  instructorOptions: SelectOption[];
  statusOptions: SelectOption[];
  typeOptions: SelectOption[];
}

const Container: React.FC<IContainer> = ({ testPlan }) => {
  // @ts-ignore
  const [reset, setReset] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const [formUtils, setFormUtils] = useState<FormUtils | undefined>({
    typeOptions: Object.values(TrainingTestType).map((item) => ({
      name: item,
      value: item,
    })),
    instructorOptions: [],
    statusOptions: Object.values(DrivingTestPlanStatus).map((item) => ({
      name: item,
      value: item,
    })),
    tuvOptions: [],
  });

  // Instantiate functions
  const router = useRouter();
  const testPlanStore = useTestPlanStore();
  const tuvStore = useTuvStore();
  const instructorStore = useInstructorStore();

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
        router.push(routes.fsManager.pruefungsplaner.index);
        toast.success('Prüfung erfolgreich angelegt');
      } else {
        const defaultValue = TestPlanDefaultValues(testPlan);
        // @ts-ignore
        let updates: Partial<
          Omit<TTestPlannerStore, 'test_center' | 'type' | 'status'>
        > & {
          test_center?: string;
          type?: TrainingTestType;
          status?: DrivingTestPlanStatus;
          id: string;
          deleted_at?: string;
          archived_at?: string;
        } = compareObjects(defaultValue, data);

        updates = {
          ...updates,
          id: testPlan.id,
        };

        const response = await testsPlanApi.update(updates);
        testPlanStore.updateTest(response.data);
        toast.success('Prüfung erfolgreich bearbeitet');
        router.push(routes.fsManager.pruefungsplaner.index);
      }
    } catch (error) {
      console.error(error);
      toast.error('Fehler beim Erstellen der Prüfung!');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch form utility data
  async function fetchFormData() {
    testPlanStore.setIsTestLoading(true);
    try {
      // API call
      const tuvResponse = await tuvApi.getAll();
      const instructorResponse = await instructorApi.getAll();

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
        instructorOptions: [],
        tuvOptions: getSelectOptions(tuvResponse.data, 'name', 'id'),
      });

      // Store data respectively
      tuvStore.setTuvs(tuvResponse.data);
      instructorStore.setInstructor(instructorResponse.data);
    } catch (error) {
      testPlanStore.setTestError(error as string);
      setFormUtils(undefined);
    } finally {
      testPlanStore.setIsTestLoading(false);
    }
  }

  // Get required form utility data
  useEffect(() => {
    if (!tuvStore.tuvs.length || !instructorStore.instructors.length) {
      fetchFormData();
    } else {
      setFormUtils({
        typeOptions: Object.values(TrainingTestType).map((item) => ({
          name: item,
          value: item,
        })),
        instructorOptions: getSelectOptions(
          instructorStore.instructors,
          'name',
          'id'
        ),
        tuvOptions: getSelectOptions(tuvStore.tuvs, 'name', 'id'),
        statusOptions: Object.values(DrivingTestPlanStatus).map((item) => ({
          name: item,
          value: item,
        })),
      });
    }
  }, []);

  return (
    <Form<addTestPlanInput>
      validationSchema={addTestPlanSchema}
      resetValues={reset}
      onSubmit={onSubmit}
      defaultValues={TestPlanDefaultValues(testPlan)}
    >
      {({ register, control, formState: { errors } }) => (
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
          <ModalFooter isLoading={isLoading} />
        </>
      )}
    </Form>
  );
};

export default Container;
