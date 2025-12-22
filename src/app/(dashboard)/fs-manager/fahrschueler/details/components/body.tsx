import React, { useEffect } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';
import { TStudent } from 'store/fs-manager/types';
import ApiError from '@/components/ui/api-error';
import PersonalInformation from '../widgets/personal-information/personal-information';
import Training from '../widgets/training/training';
import ProfileCard from '../widgets/profile-card/profile-card';
import Appointment from '../widgets/appointment/appointment';
import Balance from '../widgets/balance/balance';
import Payments from '../widgets/payment/index';
import Exams from '../widgets/exams/exams';
import ComplianceDocuments from '../widgets/compliance-documents';
import LicenseApplications from '../widgets/license-applications';
import BenefactorCoverage from '../widgets/benefactor-coverage';
import { useTranslations } from 'next-intl';

const StudentDetailsBody = (props: {
  student?: TStudent;
  isLoading: boolean;
  isError: boolean;
  error: any;
  refetch: VoidFunction;
}) => {
  const store = useStudentStore();
  const isLoading = store.isStudentLoading;
  const param = useParams();
  const [id, setId] = React.useState('');
  const t = useTranslations('dashboard');

  const student = props.student
    ? props.student
    : (store?.getStudent(id) as TStudent);

  useEffect(() => {
    // Check that id is not undefined
    if (param['id']) {
      setId(param['id'][0] as string);
    }
  }, [param]);

  if (isLoading || props.isLoading) {
    return (
      <div className="relative flex h-[calc(100%-140px)] w-full items-center justify-center gap-5">
        <LoadingSpinner label={t('loading.loadingData')} />
      </div>
    );
  }

  if (props.isError) {
    return (
      <div className="relative flex h-[calc(100%-140px)] w-full items-center justify-center gap-5">
        <ApiError retry={props.refetch} error={props.error} />
      </div>
    );
  }

  return (
    <div className="mb-5 flex h-[calc(100%-150px)] w-full flex-col justify-center gap-5 xl:flex-row">
      <div className="hidden h-fit w-[350px] flex-col items-center gap-5 xl:visible xl:flex">
        <ProfileCard student={student} />
        <Balance student={student} />
      </div>
      <SimpleBar className="relative h-[calc(100%)] w-[calc(100%)] xl:w-[calc(100%-350px)]">
        <div className="mb-5 mt-5 flex h-fit w-full flex-col items-start gap-5 md:flex-row xl:visible xl:mb-0 xl:hidden">
          <ProfileCard student={student} />
          <Balance className="w-full min-w-5" student={student} />
        </div>
        <div className="flex h-fit w-full flex-col items-center gap-5 transition-all duration-200 ease-in-out">
          <PersonalInformation student={student} />
          <Training student={student} />
          <Appointment student={student} />
          <Payments student={student} />
          <BenefactorCoverage student={student} />
          <Exams student={student} />
          <ComplianceDocuments student={student} />
          <LicenseApplications student={student} />
        </div>
      </SimpleBar>
    </div>
  );
};

export default StudentDetailsBody;
