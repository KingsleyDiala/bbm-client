import React, { useEffect } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';
import { TStudent } from 'store/fs-manager/types';
import ApiError from '@/components/ui/api-error';
import PersonalInformation from '../widgets/personal-information/personal-information';
import TrainingInformation from '../widgets/training-information/training-information';
import Training from '../widgets/training/training';
import ProfileCard from '../widgets/profile-card/profile-card';
import Appointment from '../widgets/appointment/appointment';
import Balance from '../widgets/balance/balance';
import Payments from '../widgets/payment/index';
import Invoices from '../widgets/invoices';
import Exams from '../widgets/exams/exams';
import ComplianceDocuments from '../widgets/compliance-documents';
import StudentDocuments from '../widgets/student-documents';
import LicenseApplications from '../widgets/license-applications';
import BenefactorCoverage from '../widgets/benefactor-coverage';
import GuardianInformation from '../widgets/guardian-information/guardian-information';
import IssueTypeDetails from '../widgets/issue-type-details/issue-type-details';
import RegulatoryStatus from '../widgets/regulatory-status/regulatory-status';
import Adk from '../widgets/adk/adk';
import { DetailViewBodySkeleton } from '@/components/ui/detail-view-skeletons';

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
    return <DetailViewBodySkeleton sidebarType="student" contentPanels={10} />;
  }

  if (props.isError) {
    return (
      <div className="relative flex h-full w-full items-center justify-center gap-5">
        <ApiError retry={props.refetch} error={props.error} />
      </div>
    );
  }

  return (
    <div className="flex h-full w-full gap-5">
      {/* Left sidebar - scrollable when needed */}
      <div className="relative hidden w-[350px] flex-shrink-0 xl:block">
        <div className="absolute inset-0">
          <SimpleBar className="h-full">
            <div className="flex flex-col items-center gap-5">
              <ProfileCard student={student} />
              <Balance student={student} />
              <TrainingInformation student={student} />
            </div>
          </SimpleBar>
        </div>
      </div>
      {/* Right content - scrollable */}
      <div className="relative min-h-0 w-full flex-1 xl:w-auto">
        <div className="absolute inset-0">
          <SimpleBar className="h-full">
            {/* Mobile view - profile and balance inline */}
            <div className="mb-5 mt-5 flex h-fit w-full flex-col items-start gap-5 md:flex-row xl:mb-0 xl:hidden">
              <ProfileCard student={student} />
              <Balance className="w-full min-w-5" student={student} />
              <TrainingInformation student={student} />
            </div>
            {/* Disclosure panels */}
            <div className="flex h-fit w-full flex-col items-center gap-5 pb-3 transition-all duration-200 ease-in-out">
              <PersonalInformation student={student} />
              <GuardianInformation student={student} />
              <IssueTypeDetails student={student} />
              <Training student={student} />
              <RegulatoryStatus student={student} />
              <Adk student={student} />
              <Appointment student={student} />
              <Payments student={student} />
              <Invoices student={student} />
              <BenefactorCoverage student={student} />
              <Exams student={student} />
              <ComplianceDocuments student={student} />
              <StudentDocuments student={student} />
              <LicenseApplications student={student} />
            </div>
          </SimpleBar>
        </div>
      </div>
    </div>
  );
};

export default StudentDetailsBody;
