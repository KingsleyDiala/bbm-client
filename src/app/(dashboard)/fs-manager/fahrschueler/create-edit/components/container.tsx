'use client';
import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import {
  createStudentFormSchema,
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
import studentFormDependenciesApi from '@/data/api/fs-manager/student-form-dependencies-api';
import { toast as sonner } from 'sonner';
import { useCommonTranslation } from '@/hooks/use-translation';

// Stores
import useStudentStore from 'store/fs-manager/students';
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import usePaymentMethodStore from 'store/fs-manager/stammdaten/payment-methods-store';
import useTuvStore from 'store/fs-manager/stammdaten/tuv-store';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';
import useInstructorStore from 'store/fs-manager/instructors';
import useBenefactorStore from 'store/fs-manager/benefactors';
import usePriceListStore from 'store/fs-manager/finsuite/price-list-store';
import { isEmpty } from 'lodash';
import { TStudent } from 'store/fs-manager/types';
import { StudentCreateInput } from '@/data/api/helper/fahrschule/students-data';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { isAxiosError } from 'axios';
import { cleanObject } from '@/utils/clean-object';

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
  const tForm = useTranslations('forms');
  const router = useRouter();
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
  const priceListStore = usePriceListStore();

  // @ts-ignore
  const defaultValue = defaultValues(student);

  const methods = useForm<CreateStudentInput>({
    resolver: zodResolver(createStudentFormSchema(tForm)),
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

        // CRITICAL: Remove classes from the update payload
        // Classes are now managed through dedicated endpoints:
        // - POST /api/v1/fahrschule/students/:id/classes
        // - DELETE /api/v1/fahrschule/students/:id/classes/:classId
        // Including classes in the student update will result in a 400 error
        const { classes, ...updateData } = comparedObject;

        const updates: Partial<StudentCreateInput> = {
          ...updateData,
          ...(updateData.salutation && {
            gender: updateData.salutation === 'Herr' ? 'Männlich' : 'Weiblich',
          }),
          registration_date: updateData.registration_date?.toISOString(),
          birthday: updateData.birthday?.toISOString(),
          application_date: updateData.application_date?.toISOString(),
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
                title={t('forms.validation.notFound')}
                description={error.response?.data.message ?? ''}
                cancelButton={{
                  label: t('close'),
                  onClick: closeModal,
                  variant: 'solid',
                }}
              />
            );
          } else {
            sonner.error(t('forms.validation.databaseConflict'), {
              description: error.response?.data.message,
              closeButton: true,
            });
          }
        } else {
          toast.error(t('forms.validation.updateStudentError'));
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

        closeModal();

        // Notify user
        toast.success(
          t('toast.success.createdSuccessfully', {
            item: t('entities.student'),
          })
        );

        // Send user to student details page accordingly
        if (pathname === routes.fsManager.fahrschueler.create) {
          router.push(routes.fsManager.fahrschueler.details(response.data.id));
        } else {
          openStudentDetailsModal(response.data);
        }
      } catch (error) {
        if (isAxiosError(error)) {
          sonner.error(t('forms.validation.dataConflictShort'), {
            description: error.response?.data.message,
            closeButton: true,
          });
        } else {
          toast.error(t('forms.validation.saveStudentError'));
        }
      }
    }
  };

  // ======================== FETCH DATA DEPENDENCIES ========================
  // Fetch all student form dependencies in a single API call (optimized bulk endpoint)
  // Shares cache with filter component using the same query key
  const { refetch: refreshFormDependencies, isLoading } = useQuery(
    'STUDENT_DEPENDENCIES', // Shared cache key with filter component
    studentFormDependenciesApi.getAll,
    {
      onSuccess: (response) => {
        const data = response.data.data;
        // Populate all stores with the fetched data
        branchStore.setBranches(data.branches);
        classStore.setClasses(data.classes);
        paymentMethodStore.setPaymentMethods(data.paymentMethods);
        tuvStore.setTuvs(data.tuvs);
        trainingCourseStore.setCourses(data.trainingCourses);
        instructorStore.setInstructor(data.instructors);
        benefactorStore.setBenefactors(data.benefactors);
        priceListStore.setPriceLists(data.priceLists);
      },
      staleTime: 5 * 60 * 1000, // Cache data for 5 minutes
      refetchOnWindowFocus: false, // Don't refetch on window focus
      // Prevent refetching data if data is already in the store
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
        isEmpty(branchStore.branches) ||
        isEmpty(classStore.classes) ||
        isEmpty(paymentMethodStore.paymentMethods) ||
        isEmpty(tuvStore.tuvs) ||
        isEmpty(trainingCourseStore.courses) ||
        isEmpty(instructorStore.instructors) ||
        isEmpty(benefactorStore.benefactors) ||
        isEmpty(priceListStore.priceLists);

      if (!needsFetch) return; // Skip if all data is already loaded

      try {
        // Fetch all dependencies in a single API call
        await refreshFormDependencies();
      } catch (error) {
        console.error('Error fetching form dependencies:', error);
        sonner.error('Failed to load form data', {
          description: 'Please refresh the page to try again',
        });
      }
    };

    fetchData();

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount - stores are checked inside the effect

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
              'h-[87vh] min-h-[600px] w-[100%] px-[2%]  dark:bg-gray-30 [&_label.block>span]:font-medium',
              className
            )}
          >
            <StudentCreateHeader
              title={
                student
                  ? `${student?.first_name} ${student?.middle_name} ${student?.last_name}`
                  : t('forms.buttons.add') + ' ' + t('forms.labels.student')
              }
            />
            <CreateStudentBody isLoading={isLoading} student={student} />
            <StudentCreateFooter onClose={onClose} isLoading={isLoading} />
          </form>
        </FormProvider>
      </div>
    </>
  );
};

export default CreateStudentFormView;
