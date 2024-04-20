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
import { studentsApi } from '@/utils/api/fs-manager/students-api';
import { useQuery } from 'react-query';

// Stores
import useStudentStore from 'store/fs-manager/students';
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import usePaymentMethodStore from 'store/fs-manager/stammdaten/payment-methods-store';
import useTuvStore from 'store/fs-manager/stammdaten/tuv-store';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';


// Hooks for fetching data
import { fetchBranches, fetchClasses, fetchPaymentMethods, fetchTuvs, fetchTrainingCourse } from '@/data/api/fs-manager/stammdaten';

// View component Props
interface ViewProps {
  className?: string;
  student?: any;
}

// Modal View Component
const View = ({ student, className }: ViewProps) => {
  const router = useRouter();
  const [isLoading, setLoading] = useState(false);

  // Instantiate sores
  const studentStore = useStudentStore();
  const branchStore = useBranchStore();
  const classStore = useClassStore();
  const paymentMethodStore = usePaymentMethodStore();
  const tuvStore = useTuvStore();
  const trainingCourseStore = useTrainingCourseStore();


  const methods = useForm<CreateStudentInput>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: defaultValues(student),
  });

  // Submit form data to create a new student
  const onSubmit: SubmitHandler<CreateStudentInput> = async (data) => {
    setLoading(true);
    try {
      if (student) {
        // Update student
        const payload = {
        ...data,
        gender: data.salutation === 'Herr' ? 'Männlich' : 'Weiblich',
        branch_id: data?.branch,
        registration_date: new Date(data?.registration_date).toISOString(),
      };
      // remove value from data temporarily
      delete payload?.image_id;
      // @ts-ignore
      delete payload?.branch;

        // Update student in the database
      const response = await studentsApi.update(student.id, payload);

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
      // remove value from data temporarily
      delete payload.image_id;
      // @ts-ignore
      delete payload.branch;

      const response = await studentsApi.create(payload);

      studentStore.addStudent(response.data);

      router.push(routes.fsManager.fahrschueler.details(response.data.id));
      toast.success('Schüler erfolgreich registriert');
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
  const { refetch: refreshBranches } = useQuery('branches', fetchBranches, {
    onSuccess: (data) => branchStore.setBranches(data.data),
    // Prevent refetching data if data is already in the store and the user navigates back to the page
    enabled: false,
  });

  // Fetch classes
  const { refetch: refreshClasses } = useQuery('classes', fetchClasses, {
    onSuccess: (data) => classStore.setClasses(data.data),
    // Prevent refetching data if data is already in the store and the user navigates back to the page
    enabled: false,
  });

  // Fetch payment methods
  const { refetch: refreshPaymentMethods } = useQuery('paymentMethods', fetchPaymentMethods, {
    onSuccess: (data) => paymentMethodStore.setPaymentMethods(data.data),
    // Prevent refetching data if data is already in the store and the user navigates back to the page
    enabled: false,
  });

  // Fetch tuvs
  const { refetch: refreshTuvs } = useQuery('tuvs', fetchTuvs, {
    onSuccess: (data) => tuvStore.setTuvs(data.data),
    // Prevent refetching data if data is already in the store and the user navigates back to the page
    enabled: false,
  });

  // Fetch training course
  const { refetch: refreshTrainingCourse } = useQuery('trainingCourse', fetchTrainingCourse, {
    onSuccess: (data) => trainingCourseStore.setCourses(data.data),
    // Prevent refetching data if data is already in the store and the user navigates back to the page
    enabled: false,
  });


  // Check if the data is already in the store and fetch it if it's not
  useEffect(() => {
    // Fetch data from the server on component mount if the data is not already in the store
    !branchStore.branches.length && refreshBranches();
    !classStore.classes.length && refreshClasses();
    !paymentMethodStore.paymentMethods.length && refreshPaymentMethods();
    !tuvStore.tuvs.length && refreshTuvs();
    !trainingCourseStore.courses.length && refreshTrainingCourse();

  }, []);

  return (
    <>
      <div>
        <FormProvider {...methods}>
          <form
            onSubmit={methods.handleSubmit(onSubmit)}
            autoComplete="off"
            autoSave='off'
            className={cn(
              'h-[87vh] min-h-[600px] w-[100%] px-[2%]  dark:bg-gray-100 [&_label.block>span]:font-medium',
              className
            )}
          >
            <StudentCreateHeader
              title={student ? `${student?.first_name} ${student?.middle_name} ${student?.last_name}` : 'Schüler anmelden'}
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
