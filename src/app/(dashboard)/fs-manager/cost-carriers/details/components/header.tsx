'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import useBenefactorStore from 'store/fs-manager/benefactors';
import { DetailViewHeaderSkeleton } from '@/components/ui/detail-view-skeletons';
import { Button } from 'rizzui';
import { GrUpdate } from 'react-icons/gr';
import { useTranslations } from 'next-intl';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import {
  useCommonTranslation,
  useCreditTransactionsTranslation,
} from '@/hooks/use-translation';
import ButtonGroupComponent from '@/components/ui/button-group';
import { PiPlusBold } from 'react-icons/pi';
import { RiMoneyEuroCircleLine, RiScales2Line } from 'react-icons/ri';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import CopyIdButton from '@/components/ui/copy-id-button';

interface BenefactorDetailHeaderProps {
  benefactor?: TBenefactor;
  isLoading?: boolean;
  isRefreshing?: boolean;
  refresh?: VoidFunction;
}

const BenefactorDetailHeader = (props: BenefactorDetailHeaderProps) => {
  const param = useParams();
  const store = useBenefactorStore();
  const [id, setId] = useState('');
  const t = useTranslations('dashboard');
  const { t: tCommon } = useCommonTranslation();
  const { t: tCredit } = useCreditTransactionsTranslation();

  const { openModal, closeModal } = useStackedModal();

  // RBAC permissions
  const { canUpdate } = useEntityPermissions('students');

  // Refs to track if modals are currently opening to prevent double execution
  const isModalOpeningRef = useRef({
    payment: false,
    creditLimit: false,
  });

  useEffect(() => {
    // Check that id is not undefined
    if (param['id']) {
      setId(param['id'][0] as string);
    }
  }, [param]);

  // Cleanup function to reset all modal flags when component unmounts
  useEffect(() => {
    return () => {
      isModalOpeningRef.current = {
        payment: false,
        creditLimit: false,
      };
    };
  }, []);

  const benefactor = props.benefactor
    ? props.benefactor
    : store?.benefactors?.find((b) => b.id === id);

  // Modal handlers
  const openPayment = useCallback(() => {
    if (!benefactor) return;

    // Prevent double execution
    if (isModalOpeningRef.current.payment) return;
    isModalOpeningRef.current.payment = true;

    import('@/app/shared/finsuite/payment-collection/payment-collection-modal')
      .then((module) => {
        const PaymentCollectionModal = module.default;
        openModal(
          <PaymentCollectionModal
            benefactor={benefactor}
            closeModal={closeModal}
          />,
          {
            className: 'max-w-[1000px]',
            noPadding: true,
          }
        );

        // Reset the flag after a short delay
        setTimeout(() => {
          isModalOpeningRef.current.payment = false;
        }, 300);
      })
      .catch(() => {
        // Reset flag on error
        isModalOpeningRef.current.payment = false;
      });
  }, [benefactor, openModal, closeModal]);

  const openCreditLimit = useCallback(() => {
    if (!benefactor) return;

    // Prevent double execution
    if (isModalOpeningRef.current.creditLimit) return;
    isModalOpeningRef.current.creditLimit = true;

    import('../credit-limit-modal')
      .then((module) => {
        const CreditLimitModal = module.default;
        openModal(
          <CreditLimitModal
            benefactor={benefactor}
            onClose={closeModal}
            onSuccess={() => {
              // Refresh parent data on success
              props.refresh?.();
            }}
          />,
          {
            size: 'lg',
            className: 'max-w-md',
          }
        );

        // Reset the flag after a short delay
        setTimeout(() => {
          isModalOpeningRef.current.creditLimit = false;
        }, 300);
      })
      .catch(() => {
        // Reset flag on error
        isModalOpeningRef.current.creditLimit = false;
      });
  }, [benefactor, openModal, closeModal, props]);

  // Dropdown buttons for button group
  const dropdownButtons = [
    {
      onClick: openPayment,
      label: tCommon('entities.payment'),
      color: 'primary' as const,
      description: tCommon('forms.messages.recordPaymentOrCredit'),
      startContent: <RiMoneyEuroCircleLine size={30} />,
    },
    {
      onClick: openCreditLimit,
      label: tCredit('creditLimit.title'),
      color: 'primary' as const,
      description: tCredit('creditLimit.description'),
      startContent: <RiScales2Line size={30} />,
    },
  ];

  if (!benefactor || props.isLoading) {
    return <DetailViewHeaderSkeleton />;
  }

  return (
    <div className="flex items-center justify-between pb-3">
      {props.benefactor && (
        <>
          <div className="hidden flex-col justify-center gap-1 sm:visible sm:flex">
            <h1>{benefactor.name}</h1>
            <CopyIdButton id={benefactor.id} />
          </div>
          <div className="flex gap-3">
            {props.refresh && (
              <Button
                onClick={props.refresh}
                disabled={props.isRefreshing}
                title={t('actions.refresh')}
                variant="flat"
              >
                <GrUpdate
                  size={15}
                  className={props.isRefreshing ? 'animate-spin' : ''}
                />
              </Button>
            )}

            {canUpdate && (
              <ButtonGroupComponent
                menuClassName="max-w-[400px]"
                mainButton={{
                  onClick: openPayment,
                  label: tCommon('forms.buttons.recordPayment'),
                  startContent: <PiPlusBold />,
                }}
                dropdownButtons={dropdownButtons}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default BenefactorDetailHeader;
