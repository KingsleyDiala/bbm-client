'use client';

import React from 'react';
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
import useBenefactorStore from 'store/fs-manager/benefactors';
import usePriceListStore from 'store/fs-manager/finsuite/price-list-store';
import { TStudent } from 'store/fs-manager/types';
import { QUERY_KEYS } from '@/config/query-config';
import { useCommonTranslation } from '@/hooks/use-translation';

const CreateStudentBody = (props: {
  student?: TStudent;
  isLoading: boolean;
}) => {
  const { t } = useCommonTranslation();
  const branchStore = useBranchStore();
  const classStore = useClassStore();
  const paymentMethodStore = usePaymentMethodStore();
  const tuvStore = useTuvStore();
  const trainingCourseStore = useTrainingCourseStore();
  const instructorStore = useInstructorStore();
  const benefactorStore = useBenefactorStore();
  const priceListStore = usePriceListStore();

  // Fetch only countries (the only data not provided by the bulk endpoint)
  // All other data is fetched by the container component via the bulk endpoint
  const { data, isLoading, error } = useQuery(
    QUERY_KEYS.STUDENT_FORM_DEPENDENCY_DATA,
    async () => {
      const countries = await externalAPI.getCountries();
      // Use data from stores (already populated by container's bulk API call)
      return {
        countries,
        instructors: instructorStore.instructors,
        branches: branchStore.branches,
        classes: classStore.classes,
        paymentMethods: paymentMethodStore.paymentMethods,
        tuvs: tuvStore.tuvs,
        courses: trainingCourseStore.courses,
        benefactors: benefactorStore.benefactors,
        priceLists: priceListStore.priceLists,
      };
    },
    {
      // Only fetch countries once stores are populated by container
      enabled:
        !!branchStore.branches?.length &&
        !!classStore.classes?.length &&
        !!instructorStore.instructors?.length,
      staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    }
  );

  // Error handling
  if (error) {
    toast.error(t('toast.errors.loadFormData'));
  }

  // Loading handling - show spinner while waiting for container to load dependencies
  if (isLoading || props.isLoading) {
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
