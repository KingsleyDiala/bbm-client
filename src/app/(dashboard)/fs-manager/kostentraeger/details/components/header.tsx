import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import useBenefactorStore from 'store/fs-manager/benefactors';
import { DetailViewHeaderSkeleton } from '@/components/ui/detail-view-skeletons';

const BenefactorDetailHeader = (props: {
  benefactor?: TBenefactor;
  isLoading?: boolean;
}) => {
  const param = useParams();
  const store = useBenefactorStore();
  const [id, setId] = useState('');

  useEffect(() => {
    // Check that id is not undefined
    if (param['id']) {
      setId(param['id'][0] as string);
    }
  }, [param]);

  const benefactor = props.benefactor
    ? props.benefactor
    : store?.benefactors?.find((benefactor) => benefactor.id === id);

  if (!benefactor || props.isLoading) {
    return <DetailViewHeaderSkeleton />;
  }

  return (
    <div className="flex h-[70px] items-center justify-between">
      {props.benefactor && (
        <>
          <div className="hidden flex-col justify-center gap-1 sm:visible sm:flex">
            <h1>{benefactor.name}</h1>
            <p>ID: {benefactor.id}</p>
          </div>
          {/* <div>
            <NewRecord student={benefactor} />
          </div> */}
        </>
      )}
    </div>
  );
};

export default BenefactorDetailHeader;
