import React, { useEffect } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import PersonalInformation from '../widgets/personal-information/personal-information';
import ProfileCard from '../widgets/profile-card/profile-card';
import Balance from '../widgets/balance/balance';
import Payments from '../widgets/payment/index';
import Invoices from '../widgets/invoices/index';
import { useParams } from 'next/navigation';
import ApiError from '@/components/ui/api-error';
import useBenefactorStore from 'store/fs-manager/benefactors';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import Students from '../widgets/students/student';
import { DetailViewBodySkeleton } from '@/components/ui/detail-view-skeletons';

const BenefactorDetailsBody = (props: {
  benefactor?: TBenefactor;
  isLoading?: boolean;
  isError?: boolean;
  error?: any;
  refetch?: VoidFunction;
}) => {
  const store = useBenefactorStore();
  const isLoading = store.isBenefactorLoading || props.isLoading;
  const param = useParams();
  const [id, setId] = React.useState('');

  const benefactor = props.benefactor
    ? props.benefactor
    : (store?.getBenefactor(id) as TBenefactor);

  useEffect(() => {
    // Check that id is not undefined
    if (param['id']) {
      setId(param['id'][0] as string);
    }
  }, [param]);

  if (isLoading) {
    return (
      <DetailViewBodySkeleton sidebarType="benefactor" contentPanels={3} />
    );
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
              <ProfileCard benefactor={benefactor} />
              <Balance benefactor={benefactor} />
            </div>
          </SimpleBar>
        </div>
      </div>
      {/* Right content - scrollable */}
      <div className="relative min-h-0 w-full flex-1 xl:w-auto">
        <div className="absolute inset-0">
          <SimpleBar className="h-full">
            {/* Mobile view - profile and balance inline */}
            <div className="mb-5 mt-5 flex h-fit w-full flex-col items-start gap-5 pb-3 md:flex-row xl:mb-0 xl:hidden">
              <ProfileCard benefactor={benefactor} />
              <Balance className="w-full min-w-5" benefactor={benefactor} />
            </div>
            {/* Disclosure panels */}
            <div className="flex h-fit w-full flex-col items-center gap-5 transition-all duration-200 ease-in-out">
              <PersonalInformation benefactor={benefactor} />
              {benefactor?.students && (
                <Students students={benefactor.students} />
              )}
              <Invoices benefactor={benefactor} />
              <Payments benefactor={benefactor} />
            </div>
          </SimpleBar>
        </div>
      </div>
    </div>
  );
};

export default BenefactorDetailsBody;
