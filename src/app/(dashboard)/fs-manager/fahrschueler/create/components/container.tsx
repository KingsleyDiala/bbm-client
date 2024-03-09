'use client';
import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { useClickAway } from '@/hooks/use-click-away';
import CreateStudentBody from './body';
import StudentCreateFooter from './footer';
import StudentCreateHeader from './header';
import {
  studentFormSchema,
  CreateStudentInput,
} from '@/utils/validators/create-student.schema';
import { useForm, FormProvider, SubmitHandler } from 'react-hook-form';
import { defaultValues } from './form-utils';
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
import useDrivingInstructorStore from 'store/fs-manager/driving-instructors';

// Hooks for fetching data
import { fetchBranches, fetchClasses, fetchPaymentMethods, fetchTuvs } from '@/data/api/fs-manager/stammdaten';

// View component Props
interface ViewProps {
  className?: string;
  student?: CreateStudentInput;
}

// Modal View Component
const View = ({ student, className }: ViewProps) => {
  const ref = useRef(null);
  const router = useRouter();
  const [isLoading, setLoading] = useState(false);

  // Instantiate sores
  const studentStore = useStudentStore();
  const branchStore = useBranchStore();
  const classStore = useClassStore();
  const paymentMethodStore = usePaymentMethodStore();
  const tuvStore = useTuvStore();
  const drivingInstructorStore = useDrivingInstructorStore();

  // Close modal when clicking outside
  useClickAway(ref, () => {
    // Go back to previous page
    router.push(routes.fsManager.fahrschueler.index);
  });

  const methods = useForm<CreateStudentInput>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: defaultValues(student),
  });

  // Submit form
  const onSubmit: SubmitHandler<CreateStudentInput> = async (data) => {
    setLoading(true);
    try {
      const response = await studentsApi.create({
        ...data,
        gender: data.salutation === 'Herr' ? 'Männlich' : 'Weiblich',
      });

      studentStore.addStudent(response.data);

      toast.success('Student created successfully');
      router.push(routes.fsManager.fahrschueler.index);
    } catch (error) {
      toast.error('Error registering student');
      console.error('Error creating student', error);
    } finally {
      setLoading(false);
    }
  };

  // ======================== FETCH DEPENDENT DATA ========================
  // Fetch branches
  const { data: branches, refetch: refreshBranches } = useQuery('branches', fetchBranches, {
    onSuccess: (data) => branchStore.setBranches(data),
    // Prevent refetching data if data is already in the store and the user navigates back to the page
    enabled: false,
  });

  // Fetch classes
  const { data: classes, refetch: refreshClasses } = useQuery('classes', fetchClasses, {
    onSuccess: (data) => classStore.setClasses(data),
    // Prevent refetching data if data is already in the store and the user navigates back to the page
    enabled: false,
  });

  // Fetch payment methods
  const { data: paymentMethods, refetch: refreshPaymentMethods } = useQuery('paymentMethods', fetchPaymentMethods, {
    onSuccess: (data) => paymentMethodStore.setPaymentMethods(data),
    // Prevent refetching data if data is already in the store and the user navigates back to the page
    enabled: false,
  });

  // Fetch tuvs
  const { data: tuvs, refetch: refreshTuvs } = useQuery('tuvs', fetchTuvs, {
    onSuccess: (data) => tuvStore.setTuvs(data),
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
  }, []);

  return (
    <>
      <div ref={ref} className="">
        <FormProvider {...methods}>
          <form
            onSubmit={methods.handleSubmit(onSubmit)}
            autoComplete="off"
            className={cn(
              'h-[90vh] min-h-[600px] w-[100%] px-[2%] py-[10px] dark:bg-gray-100 [&_label.block>span]:font-medium',
              className
            )}
          >
            <StudentCreateHeader />
            <CreateStudentBody />
            <StudentCreateFooter isLoading={isLoading} />
          </form>
        </FormProvider>
      </div>
    </>
  );
};

export default View;
