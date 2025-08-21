'use client';
import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import dynamic from 'next/dynamic';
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
import { toast as sonner } from 'sonner';
import { useCommonTranslation } from '@/hooks/use-translation';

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
import { StudentCreateInput } from '@/data/api/helper/fahrschule/students-data';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { isAxiosError } from 'axios';
import { cleanObject } from '@/utils/clean-object';
import { QUERY_KEYS } from '@/config/query-config';
import benefactorApi from '@/data/api/fs-manager/benefactors-api';

// Dynamically import heavy subcomponents
const StudentCreateHeader = dynamic(() => import('./header'), { ssr: false });
const CreateStudentBody = dynamic(() => import('./body'), { ssr: false });
const StudentCreateFooter = dynamic(() => import('./footer'), { ssr: false });
const StudentDetailsView = dynamic(
  () => import('../../details/student-details-view'),
  {
    ssr: false,
  }
);
const AlertComponent = dynamic(() => import('@/components/alert'), {
  ssr: false,
});

// View component Props
interface IView {
  className?: string;
  student?: TStudent;
  onClose?: VoidFunction;
}

// Modal View Component
const CreateStudentFormView = ({ student, className, onClose }: IView) => {
  const { t } = useCommonTranslation();
  const router = useRouter();
  const [isLoading, setLoading] = useState(false);
  const { openModal, closeModal } = useStackedModal();
  const pathname = usePathname();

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
    mode: 'all',
  });

  // Submit form data to create a new student
  const onSubmit: SubmitHandler<CreateStudentInput> = async (data) => {
    if (student) {
      try {
        // Update student

        // Changed input data
        let comparedObject: Partial<CreateStudentInput> = compareObjects(
          defaultValue,
          data
        );

        const updates: Partial<StudentCreateInput> = {
          ...comparedObject,
          ...(comparedObject.salutation && {
            gender:
              comparedObject.salutation === 'Herr' ? 'Männlich' : 'Weiblich',
          }),
          registration_date: comparedObject.registration_date?.toISOString(),
          birthday: comparedObject.birthday?.toISOString(),
          application_date: comparedObject.application_date?.toISOString(),
        };

        // Make api request and await response
        const response = await studentsApi.update(student.id, updates);

        // Update student in the store
        studentStore.updateStudent(response.data);

        // Notify user
        toast.success(
          t('toast.success.updatedSuccessfully', {
            item: t('entities.student'),
          })
        );

        // Send user to student details page accordingly
        if (pathname === routes.fsManager.fahrschueler.create) {
          router.push(routes.fsManager.fahrschueler.details(response.data.id));
        } else onClose && onClose();
      } catch (error) {
        if (isAxiosError(error)) {
          if (error.status === 404) {
            openModal(
              <AlertComponent
                title="Nicht gefunden!"
                description={error.response?.data.message ?? ''}
                cancelButton={{
                  label: 'Schließen',
                  onClick: closeModal,
                  variant: 'solid',
                }}
              />
            );
          } else {
            sonner.error('Konflikt in der Datenbank', {
              description: error.response?.data.message,
              closeButton: true,
            });
          }
        } else {
          toast.error(
            'Fehler beim Aktualisieren der Schülerinformationen. Versuch es noch einmal.'
          );
        }
      }
    } else {
      try {
        // Prepare student object
        const payload: StudentCreateInput = {
          ...data,
          gender: data.salutation === 'Herr' ? 'Männlich' : 'Weiblich',
          registration_date: data.registration_date?.toISOString(),
          application_date: data.application_date?.toISOString(),
          birthday: data.birthday.toISOString(),
        };

        // Make api request and await response
        const response = await studentsApi.create(cleanObject(payload));

        // Add the new student to store
        studentStore.addStudent(response.data);

        // Notify user
        toast.success(t('toast.success.createdSuccessfully'));

        // Send user to student details page accordingly
        if (pathname === routes.fsManager.fahrschueler.create) {
          router.push(routes.fsManager.fahrschueler.details(response.data.id));
        } else {
          openStudentDetailsModal(response.data);
        }
      } catch (error) {
        if (isAxiosError(error)) {
          sonner.error('Datenkonflikt', {
            description: error.response?.data.message,
            closeButton: true,
          });
        } else {
          toast.error(
            'Fehler beim Speichern von Schülerinformationen. Versuch es noch einmal.'
          );
        }
      }
    }
  };

  // ======================== FETCH DATA DEPENDENCIES ========================
  // Fetch branches
  const { refetch: refreshBranches } = useQuery(
    QUERY_KEYS.BRANCHES,
    branchApi.getAll,
    {
      onSuccess: (data) => branchStore.setBranches(data.data),
      // Prevent refetching data if data is already in the store and the user navigates back to the page
      enabled: false,
    }
  );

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

  // Fetch payment methods
  const { refetch: refreshPaymentMethods } = useQuery(
    QUERY_KEYS.PAYMENT_METHODS,
    paymentMethodApi.getAll,
    {
      onSuccess: (data) => paymentMethodStore.setPaymentMethods(data.data),
      // Prevent refetching data if data is already in the store and the user navigates back to the page
      enabled: false,
    }
  );

  // Fetch tuvs
  const { refetch: refreshTuvs } = useQuery(QUERY_KEYS.TUVS, tuvApi.getAll, {
    onSuccess: (data) => tuvStore.setTuvs(data.data),
    // Prevent refetching data if data is already in the store and the user navigates back to the page
    enabled: false,
  });

  // Fetch training course
  const { refetch: refreshTrainingCourse } = useQuery(
    QUERY_KEYS.TRAINING_COURSES,
    trainingCourseApi.getAll,
    {
      onSuccess: (data) => trainingCourseStore.setCourses(data.data),
      // Prevent refetching data if data is already in the store and the user navigates back to the page
      enabled: false,
    }
  );

  // Fetch instructor
  const { refetch: refreshInstructor } = useQuery(
    QUERY_KEYS.INSTRUCTORS,
    instructorApi.getAll,
    {
      onSuccess: (data) => instructorStore.setInstructor(data.data),
      // Prevent refetching data if data is already in the store and the user navigates back to the page
      enabled: false,
    }
  );

  // Fetch benefactor
  const { refetch: refreshBenefactor } = useQuery(
    QUERY_KEYS.BENEFACTORS,
    benefactorApi.getAll,
    {
      onSuccess: (data) => benefactorStore.setBenefactors(data.data),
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
      const needsFetch = isEmpty(branchStore.branches) ||
                        isEmpty(classStore.classes) ||
                        isEmpty(paymentMethodStore.paymentMethods) ||
                        isEmpty(tuvStore.tuvs) ||
                        isEmpty(trainingCourseStore.courses) ||
                        isEmpty(instructorStore.instructors) ||
                        isEmpty(benefactorStore.benefactors);
      
      if (!needsFetch) return; // Skip if all data is already loaded
      
      setLoading(true);
      try {
        // Fetch data from the server on component mount if the data is not already in the store
        const promises = [];
        
        if (isEmpty(branchStore.branches)) promises.push(refreshBranches());
        if (isEmpty(classStore.classes)) promises.push(refreshClasses());
        if (isEmpty(paymentMethodStore.paymentMethods)) promises.push(refreshPaymentMethods());
        if (isEmpty(tuvStore.tuvs)) promises.push(refreshTuvs());
        if (isEmpty(trainingCourseStore.courses)) promises.push(refreshTrainingCourse());
        if (isEmpty(instructorStore.instructors)) promises.push(refreshInstructor());
        if (isEmpty(benefactorStore.benefactors)) promises.push(refreshBenefactor());
        
        await Promise.allSettled(promises);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchData();
    
    return () => {
      mounted = false;
    };
  }, [
    refreshBranches,
    refreshClasses,
    refreshPaymentMethods,
    refreshTuvs,
    refreshTrainingCourse,
    refreshInstructor,
    refreshBenefactor,
    branchStore.branches,
    classStore.classes,
    paymentMethodStore.paymentMethods,
    tuvStore.tuvs,
    trainingCourseStore.courses,
    instructorStore.instructors,
    benefactorStore.benefactors
  ]); // Include refresh functions and store state to ensure proper reactivity

  // Memoize modal openers for performance
  const openStudentDetailsModal = React.useCallback(
    (studentData: TStudent) => {
      openModal(
        <StudentDetailsView student={studentData} onClose={closeModal} />,
        {
          size: '5xl',
          backdrop: 'opaque',
          className: 'max-w-[1900px] dark:bg-gray-30',
          isDismissible: false,
        }
      );
    },
    [openModal, closeModal]
  );

  return (
    <>
      <div>
        <FormProvider {...methods}>
          <form
            onSubmit={methods.handleSubmit(onSubmit)}
            autoComplete="none"
            autoSave="off"
            className={cn(
              'h-[87vh] min-h-[600px] w-[100%] px-[2%]  dark:bg-gray-50 [&_label.block>span]:font-medium',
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
            <CreateStudentBody student={student} />
            <StudentCreateFooter onClose={onClose} isLoading={isLoading} />
          </form>
        </FormProvider>
      </div>
    </>
  );
};

export default CreateStudentFormView;
