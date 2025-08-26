'use client';

import React, { useEffect } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import PersonalInfoSection from './form-personal-info';
import StudentMedia from './form-media';
import TrainingInfoSection from './form-training-info';
import { useQuery } from 'react-query';
import { externalAPI } from '@/utils/api';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
// Stores
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import usePaymentMethodStore from 'store/fs-manager/stammdaten/payment-methods-store';
import useTuvStore from 'store/fs-manager/stammdaten/tuv-store';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';
import useInstructorStore from 'store/fs-manager/instructors';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import paymentMethodApi from '@/data/api/fs-manager/stammdaten/payment-method-api';
import tuvApi from '@/data/api/fs-manager/stammdaten/tuv-api';
import trainingCourseApi from '@/data/api/fs-manager/stammdaten/training-course-api';
import useBenefactorStore from 'store/fs-manager/benefactors';
import benefactorApi from '@/data/api/fs-manager/benefactors-api';
import usePriceListStore from 'store/fs-manager/finsuite/price-list-store';
import priceListApi from '@/data/api/fs-manager/finSuite/price-list-api';
import { TStudent } from 'store/fs-manager/types';
import { QUERY_KEYS } from '@/config/query-config';
import { useCommonTranslation } from '@/hooks/use-translation';

const CreateStudentBody = (props: { student?: TStudent }) => {
  const { t } = useCommonTranslation();
  const branchStore = useBranchStore();
  const classStore = useClassStore();
  const paymentMethodStore = usePaymentMethodStore();
  const tuvStore = useTuvStore();
  const trainingCourseStore = useTrainingCourseStore();
  const instructorStore = useInstructorStore();
  const benefactorStore = useBenefactorStore();
  const priceListStore = usePriceListStore();

  // Fetch data
  const { data, isLoading, error, refetch } = useQuery(
    QUERY_KEYS.STUDENT_FORM_DEPENDENCY_DATA,
    {
      queryFn: async () => {
        const countries = await externalAPI.getCountries();
        const instructors = instructorStore.instructors.length
          ? instructorStore.instructors
          : (await instructorApi.getAll()).data;
        const branches = branchStore.branches.length
          ? branchStore.branches
          : (await branchApi.getAll()).data;
        const classes = classStore.classes.length
          ? classStore.classes
          : (await classApi.getAll()).data;
        const paymentMethods = paymentMethodStore.paymentMethods.length
          ? paymentMethodStore.paymentMethods
          : (await paymentMethodApi.getAll()).data;
        const tuvs = tuvStore.tuvs.length
          ? tuvStore.tuvs
          : (await tuvApi.getAll()).data;
        const courses = trainingCourseStore.courses.length
          ? trainingCourseStore.courses
          : (await trainingCourseApi.getAll()).data;
        const benefactors = benefactorStore.benefactors.length
          ? benefactorStore.benefactors
          : (await benefactorApi.getAll()).data;
        const priceLists = priceListStore.priceLists.length
          ? priceListStore.priceLists
          : (await priceListApi.getAll()).data;
        return {
          countries,
          instructors,
          branches,
          classes,
          paymentMethods,
          tuvs,
          courses,
          benefactors,
          priceLists,
        };
      },
    }
  );

  // Refetch data on mount
  useEffect(() => {
    refetch();
  }, []);

  // Error handling
  if (error) {
    toast.error(t('toast.errors.loadFormData'));
  }

  // Loading handling
  if (isLoading) {
    return (
      <div className="relative flex h-[calc(100%-160px)] w-full flex-col items-center justify-center gap-4">
        <LoadingSpinner
          height={50}
          width={50}
          label={t('loadingStates.loadingData')}
        />
      </div>
    );
  }

  return (
    <SimpleBar className="relative h-[calc(100%-160px)] w-full">
      <div className="@container">
        <div className="mb-10 grid gap-7 divide-y divide-dashed divide-gray-200 pt-7 @2xl:gap-9 @2xl:pt-9 @3xl:gap-11 @3xl:pt-11">
          <StudentMedia image={props.student?.image} />
          <PersonalInfoSection
            className="pt-9"
            countries={data?.countries?.data}
          />
          {data?.branches &&
            data.classes &&
            data.courses &&
            data.instructors &&
            data.paymentMethods &&
            data.benefactors &&
            data.priceLists &&
            data.tuvs && (
              <TrainingInfoSection
                student={props.student}
                priceList={data.priceLists}
                courses={data.courses}
                className="pt-9"
                classes={data.classes}
                branches={data.branches.filter((x) => x.is_active)}
                instructors={data.instructors}
                paymentMethods={data.paymentMethods}
                tuvs={data.tuvs}
                benefactors={data.benefactors}
              />
            )}
        </div>
      </div>
    </SimpleBar>
  );
};

export default CreateStudentBody;
