import React, { useEffect } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import PersonalInformation from '../widgets/personal-information/personal-information';
import ProfileCard from '../widgets/profile-card/profile-card';
import Balance from '../widgets/balance/balance';
import Payments from '../widgets/payment/index';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { useParams } from 'next/navigation';
import ApiError from '@/components/ui/api-error';
import useBenefactorStore from 'store/fs-manager/benefactors';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import Students from '../widgets/students/student';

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
      <div className="relative flex h-[calc(100%-140px)] w-full items-center justify-center gap-5">
        <LoadingSpinner label="Daten werden geladen..." />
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
        <ProfileCard benefactor={benefactor} />
        <Balance benefactor={benefactor} />
      </div>
      <SimpleBar className="relative h-[calc(100%)] w-[calc(100%)] xl:w-[calc(100%-350px)]">
        <div className="mb-5 mt-5 flex h-fit w-full flex-col items-start gap-5 md:flex-row xl:visible xl:mb-0 xl:hidden">
          <ProfileCard benefactor={benefactor} />
          <Balance className="w-full min-w-5" benefactor={benefactor} />
        </div>
        <div className="flex h-fit w-full flex-col items-center gap-5 transition-all duration-200 ease-in-out">
          <PersonalInformation benefactor={benefactor} />
          {benefactor?.students && <Students students={benefactor.students} />}
          <Payments benefactor={benefactor} />
        </div>
      </SimpleBar>
    </div>
  );
};

export default BenefactorDetailsBody;
