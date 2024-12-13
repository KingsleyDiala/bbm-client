'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import CreateStudentBody from './body';
import StudentCreateFooter from './footer';
import StudentCreateHeader from './header';
import {
  studentFormSchema,
  CreateStudentInput,
} from '@/utils/validators/create-student.schema';
import { useForm, FormProvider, SubmitHandler } from 'react-hook-form';
import { defaultValues } from './form-default-values';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import cn from '@/utils/class-names';
import studentsApi from '@/data/api/fs-manager/students-api';
import { useQuery } from 'react-query';
import compareObjects from '@/utils/compare-objects';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';

// Stores
import useStudentStore from 'store/fs-manager/students';
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import usePaymentMethodStore from 'store/fs-manager/stammdaten/payment-methods-store';
import useTuvStore from 'store/fs-manager/stammdaten/tuv-store';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';

// for fetching data
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import paymentMethodApi from '@/data/api/fs-manager/stammdaten/payment-method-api';
import tuvApi from '@/data/api/fs-manager/stammdaten/tuv-api';
import trainingCourseApi from '@/data/api/fs-manager/stammdaten/training-course-api';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import useInstructorStore from 'store/fs-manager/instructors';
import { isEmpty } from 'lodash';
import useBenefactorStore from 'store/fs-manager/benefactors';
import { TStudent } from 'store/fs-manager/types';

// View component Props
interface IView {
  className?: string;
  student?: TStudent;
}

// Modal View Component
const View = ({ student, className }: IView) => {
  const router = useRouter();
  const [isLoading, setLoading] = useState(false);

  // Instantiate sores
  const studentStore = useStudentStore();
  const branchStore = useBranchStore();
  const classStore = useClassStore();
  const paymentMethodStore = usePaymentMethodStore();
  const tuvStore = useTuvStore();
  const trainingCourseStore = useTrainingCourseStore();
  const instructorStore = useInstructorStore();
  const benefactorStore = useBenefactorStore();

  // @ts-ignore
  const defaultValue = defaultValues(student);

  const methods = useForm<CreateStudentInput>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: defaultValue,
  });

  // Submit form data to create a new student
  const onSubmit: SubmitHandler<CreateStudentInput> = async (data) => {
    setLoading(true);
    try {
      if (student) {
        // Update student

        // Changed input data
        let updates: Partial<CreateStudentInput> = compareObjects(
          defaultValue,
          data
        );

        // check if gender, branch and registration date exists in the updates object
        if (updates.salutation) {
          // add gender to the updates object
          updates = {
            ...updates,
            // @ts-ignore
            gender: updates.salutation === 'Herr' ? 'Männlich' : 'Weiblich',
          };
        }
        if (updates.branch) {
          // add branch to the updates object
          // @ts-ignore
          updates = { ...updates, branch_id: updates.branch };
          delete updates.branch;
        }
        if (updates.registration_date) {
          // add registration date to the updates object
          // @ts-ignore
          updates = {
            ...updates,
            registration_date: new Date(
              updates.registration_date
            ).toISOString(),
          };
        }

        // @ts-ignore
        updates = { ...updates, id: student.id };

        // Update student in the database
        // @ts-ignore
        const response = await studentsApi.update(updates);

        // Update student in the store
        studentStore.updateStudent(response.data);

        router.push(routes.fsManager.fahrschueler.index);
        toast.success('Schüler erfolgreich aktualisiert');
      } else {
        // Create student
        const payload = {
          ...data,
          gender: data.salutation === 'Herr' ? 'Männlich' : 'Weiblich',
          branch_id: data?.branch,
          registration_date: new Date(data?.registration_date).toISOString(),
        };

        // @ts-ignore
        payload.branch && delete payload.branch;

        const response = await studentsApi.create(payload);

        studentStore.addStudent(response.data);

        router.push(routes.fsManager.fahrschueler.details(response.data.id));
        toast.success('Schüler erfolgreich angelegt');
      }
    } catch (error) {
      toast.error('Fehler beim Erstellen des Schülers');
      console.error('Error creating student', error);
    } finally {
      setLoading(false);
    }
  };

  // ======================== FETCH DEPENDENT DATA ========================
  // Fetch branches
  const { refetch: refreshBranches } = useQuery('branches', branchApi.getAll, {
    onSuccess: (data) => branchStore.setBranches(data.data),
    // Prevent refetching data if data is already in the store and the user navigates back to the page
    enabled: false,
  });

  // Fetch classes
  const { refetch: refreshClasses } = useQuery('classes', classApi.getAll, {
    onSuccess: (data) => classStore.setClasses(data.data),
    // Prevent refetching data if data is already in the store and the user navigates back to the page
    enabled: false,
  });

  // Fetch payment methods
  const { refetch: refreshPaymentMethods } = useQuery(
    'paymentMethods',
    paymentMethodApi.getAll,
    {
      onSuccess: (data) => paymentMethodStore.setPaymentMethods(data.data),
      // Prevent refetching data if data is already in the store and the user navigates back to the page
      enabled: false,
    }
  );

  // Fetch tuvs
  const { refetch: refreshTuvs } = useQuery('tuvs', tuvApi.getAll, {
    onSuccess: (data) => tuvStore.setTuvs(data.data),
    // Prevent refetching data if data is already in the store and the user navigates back to the page
    enabled: false,
  });

  // Fetch training course
  const { refetch: refreshTrainingCourse } = useQuery(
    'trainingCourse',
    trainingCourseApi.getAll,
    {
      onSuccess: (data) => trainingCourseStore.setCourses(data.data),
      // Prevent refetching data if data is already in the store and the user navigates back to the page
      enabled: false,
    }
  );

  // Fetch instructor
  const { refetch: refreshInstructor } = useQuery(
    'instructor',
    instructorApi.getAll,
    {
      onSuccess: (data) => instructorStore.setInstructor(data.data),
      // Prevent refetching data if data is already in the store and the user navigates back to the page
      enabled: false,
    }
  );

  // Fetch benefactor
  const { refetch: refreshBenefactor } = useQuery(
    'instructor',
    instructorApi.getAll,
    {
      onSuccess: (data) => instructorStore.setInstructor(data.data),
      // Prevent refetching data if data is already in the store and the user navigates back to the page
      enabled: false,
    }
  );

  // Check if the data is already in the store and fetch it if it's not
  useEffect(() => {
    setLoading(true);
    // Fetch data from the server on component mount if the data is not already in the store
    isEmpty(branchStore.branches) && refreshBranches();
    isEmpty(classStore.classes) && refreshClasses();
    isEmpty(paymentMethodStore.paymentMethods) && refreshPaymentMethods();
    isEmpty(tuvStore.tuvs) && refreshTuvs();
    isEmpty(trainingCourseStore.courses) && refreshTrainingCourse();
    isEmpty(instructorStore.instructors) && refreshInstructor();
    isEmpty(benefactorStore.benefactors) && refreshBenefactor();
    setLoading(false);
  }, []);

  return (
    <>
      <div>
        <FormProvider {...methods}>
          <form
            onSubmit={methods.handleSubmit(onSubmit)}
            autoComplete="none"
            autoSave="off"
            className={cn(
              'h-[87vh] min-h-[600px] w-[100%] px-[2%]  dark:bg-gray-100 [&_label.block>span]:font-medium',
              className
            )}
          >
            <StudentCreateHeader
              title={
                student
                  ? `${student?.first_name} ${student?.middle_name} ${student?.last_name}`
                  : 'Schüler anmelden'
              }
            />
            <CreateStudentBody />
            <StudentCreateFooter isLoading={isLoading} />
          </form>
        </FormProvider>
      </div>
    </>
  );
};

export default View;
