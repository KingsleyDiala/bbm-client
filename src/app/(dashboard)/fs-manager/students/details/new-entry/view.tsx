'use client';

import { IoCreateOutline } from 'react-icons/io5';
import { LiaTimesSolid } from 'react-icons/lia';
import { PiWarningCircle, PiArrowClockwise } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useSafeBack } from '@/hooks/use-safe-back';
import { useAddQuery } from '@/hooks/use-add-query';
import React, { useCallback, useMemo } from 'react';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useCreditTransactionsTranslation } from '@/hooks/use-translation';
import { useCanBook } from '@/hooks/api/use-credit-transactions';
import {
  useExpiredApplications,
  useReapplyForClass,
} from '@/hooks/api/use-license-applications';
import dynamic from 'next/dynamic';

// Dynamically import heavy entry view components
const DriveView = dynamic(() => import('../../new-entries/drive'), {
  ssr: false,
});
const ExamView = dynamic(() => import('../../new-entries/exams'), {
  ssr: false,
});
const AddToTheoryClassView = dynamic(
  () => import('../../new-entries/theory-class'),
  { ssr: false }
);
const PaymentCollectionModal = dynamic(
  () =>
    import('@/app/shared/finsuite/payment-collection/payment-collection-modal'),
  { ssr: false }
);
const StudentClassManagement = dynamic(
  () => import('@/app/shared/student/student-class-management'),
  { ssr: false }
);
const CreateUpdateComplianceDocument = dynamic(
  () =>
    import('@/app/shared/compliance-documents/modal/create-update-document'),
  { ssr: false }
);
const StudentDocumentsModal = dynamic(
  () => import('@/components/student-documents/student-documents-modal'),
  { ssr: false }
);
const CreditLimitModal = dynamic(() => import('../credit-limit-modal'), {
  ssr: false,
});
const AusbildungsnachweisModal = dynamic(
  () => import('../ausbildungsnachweis-modal'),
  { ssr: false }
);
const ExcuseLetterModal = dynamic(() => import('../excuse-letter-modal'), {
  ssr: false,
});
const ReapplyModal = dynamic(() => import('../reapply-modal'), { ssr: false });
import { TStudent } from 'store/fs-manager/types';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';

interface ViewProps {
  student?: TStudent;
  closeModal?: VoidFunction;
}

const NewStudentEntryView: React.FC<ViewProps> = (props) => {
  const safeBack = useSafeBack();
  const { addQuery } = useAddQuery();
  const { openModal, closeModal } = useStackedModal();
  const { t } = useCommonTranslation();
  const { t: tCredit } = useCreditTransactionsTranslation();

  // Check booking eligibility for the student
  const { data: canBookData, isLoading: isCheckingEligibility } = useCanBook(
    props.student?.id,
    {
      enabled: !!props.student?.id,
    }
  );

  const isBookingRestricted = canBookData?.canBook === false;
  const restrictionReason = canBookData?.reason;

  // Check for expired license applications
  const { data: expiredApplications = [] } = useExpiredApplications(
    props.student?.id
  );
  const reapplyMutation = useReapplyForClass();

  // Filter to get only reapplyable applications
  const reapplyableApps = useMemo(
    () => expiredApplications.filter((app) => app.can_reapply),
    [expiredApplications]
  );

  // Memoized modal openers for performance
  const openDrive = useCallback(() => {
    openModal(<DriveView student={props.student} closeModal={closeModal} />, {
      className: 'max-w-[1000px]',
      noPadding: true,
    });
  }, [closeModal, openModal, props.student]);

  const openExam = useCallback(() => {
    openModal(<ExamView student={props.student} closeModal={closeModal} />, {
      className: 'max-w-[900px]',
    });
  }, [closeModal, openModal, props.student]);

  const openTheoryClasses = useCallback(() => {
    openModal(
      <AddToTheoryClassView student={props.student} closeModal={closeModal} />,
      {
        className: 'max-w-[1300px]',
      }
    );
  }, [closeModal, openModal, props.closeModal, props.student, safeBack]);

  const openPayment = useCallback(() => {
    openModal(
      <PaymentCollectionModal
        student={props.student}
        closeModal={closeModal}
      />,
      {
        className: 'max-w-[1000px]',
        noPadding: true,
      }
    );
  }, [closeModal, openModal, props.student]);

  const openClassManagement = useCallback(() => {
    openModal(
      <StudentClassManagement student={props.student!} onClose={closeModal} />,
      {
        className: 'max-w-[800px]',
      }
    );
  }, [closeModal, openModal, props.student]);

  const openComplianceDocument = useCallback(() => {
    openModal(
      <CreateUpdateComplianceDocument
        studentId={props.student!.id.toString()}
        onClose={closeModal}
      />,
      {
        size: 'xl',
      }
    );
  }, [closeModal, openModal, props.student]);

  const openDocuments = useCallback(() => {
    openModal(
      <StudentDocumentsModal student={props.student} onClose={closeModal} />,
      {
        size: '5xl',
        className: 'max-w-[1200px]',
      }
    );
  }, [closeModal, openModal, props.student]);

  const openCreditLimit = useCallback(() => {
    openModal(
      <CreditLimitModal student={props.student} onClose={closeModal} />,
      {
        size: 'lg',
        className: 'max-w-md',
      }
    );
  }, [closeModal, openModal, props.student]);

  const openAusbildungsnachweis = useCallback(() => {
    openModal(
      <AusbildungsnachweisModal
        student={props.student}
        onClose={closeModal}
      />,
      {
        size: 'lg',
        className: 'max-w-lg',
      }
    );
  }, [closeModal, openModal, props.student]);

  const openExcuseLetter = useCallback(() => {
    openModal(
      <ExcuseLetterModal student={props.student} onClose={closeModal} />,
      {
        size: '2xl',
      }
    );
  }, [closeModal, openModal, props.student]);

  const openReapply = useCallback(() => {
    if (!props.student) return;
    openModal(
      <ReapplyModal
        student={props.student}
        expiredApplications={expiredApplications}
        onReapply={(classId: string) => {
          reapplyMutation.mutate(
            { studentId: props.student!.id, classId },
            { onSuccess: () => closeModal() }
          );
        }}
        isLoading={reapplyMutation.isPending}
        onClose={closeModal}
      />,
      {
        size: 'lg',
        className: 'max-w-xl',
      }
    );
  }, [
    closeModal,
    openModal,
    props.student,
    expiredApplications,
    reapplyMutation,
  ]);

  // Button type definition
  interface EntryButton {
    name: string;
    callback: () => void;
    disabled?: boolean;
    highlight?: boolean;
    icon?: React.ReactNode;
  }

  // Button definitions for entry types
  // Booking-restricted buttons (exam, drive, theory) are disabled when student cannot book
  const buttons: EntryButton[] = useMemo(() => {
    const baseButtons: EntryButton[] = [
      {
        name: t('studentEntries.exam'),
        callback: () =>
          props.student
            ? openExam()
            : addQuery('newTestEntry', 'true', { replaceAll: true }),
        disabled: isBookingRestricted,
      },
      {
        name: t('studentEntries.payment'),
        callback: () =>
          props.student
            ? openPayment()
            : addQuery('newPaymentEntry', 'true', { replaceAll: true }),
        // Payment is always allowed - students can still top up their balance
      },
      {
        name: t('studentEntries.driveAppointment'),
        callback: () =>
          props.student
            ? openDrive()
            : addQuery('newDriveEntry', 'true', { replaceAll: true }),
        disabled: isBookingRestricted,
      },
      {
        name: t('studentEntries.theoryClass'),
        callback: () =>
          props.student
            ? openTheoryClasses()
            : addQuery('newTheoryEntry', 'true', { replaceAll: true }),
        disabled: isBookingRestricted,
      },
      {
        name: t('forms.labels.class'),
        callback: () =>
          props.student
            ? openClassManagement()
            : addQuery('newClassEntry', 'true', { replaceAll: true }),
      },
      {
        name: t('studentEntries.complianceDocument'),
        callback: () =>
          props.student
            ? openComplianceDocument()
            : addQuery('newComplianceDocEntry', 'true', { replaceAll: true }),
      },
      {
        name: t('studentDocuments.title' as any),
        callback: () => props.student && openDocuments(),
      },
      {
        name: tCredit('creditLimit.title'),
        callback: () => props.student && openCreditLimit(),
      },
      {
        name: t('ausbildungsnachweis.title' as any),
        callback: () => props.student && openAusbildungsnachweis(),
      },
      {
        name: t('excuseLetter.title' as any),
        callback: () => props.student && openExcuseLetter(),
      },
    ];

    // Add reapply button if there are reapplyable expired applications
    if (reapplyableApps.length > 0 && props.student) {
      baseButtons.push({
        name: t('studentEntries.reapplyForClass' as any),
        callback: openReapply,
        highlight: true,
        icon: <PiArrowClockwise className="mr-2 h-4 w-4" />,
      });
    }

    return baseButtons;
  }, [
    t,
    tCredit,
    props.student,
    openExam,
    openPayment,
    openDrive,
    openTheoryClasses,
    openClassManagement,
    openComplianceDocument,
    openDocuments,
    openCreditLimit,
    openAusbildungsnachweis,
    openExcuseLetter,
    openReapply,
    addQuery,
    isBookingRestricted,
    reapplyableApps.length,
  ]);

  return (
    <div className="flex h-fit min-h-[400px] flex-col items-center justify-start gap-2 rounded-2xl">
      {/* Header */}
      <div className="flex w-full items-center justify-end p-6 pb-0">
        <Button
          className="dark:text-primary-900"
          title={t('cancel')}
          variant="text"
          onClick={() => (props.closeModal ? props.closeModal() : safeBack())}
        >
          <LiaTimesSolid className="cursor-pointer text-[1.6rem] text-gray-900" />
        </Button>
      </div>

      {/* Body */}
      <div className="flex w-full flex-col items-center justify-center gap-4 pb-6 text-center">
        <IoCreateOutline className="text-[3.5rem] text-gray-400" />
        <h3>{t('studentEntries.title')}</h3>
        <p>
          {t('studentEntries.description')} <br />
          {t('studentEntries.selectEntry')}
        </p>

        {/* Booking restriction warning */}
        {isBookingRestricted && (
          <div className="flex w-[90%] items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 p-3 text-left dark:border-orange-800 dark:bg-orange-900/20">
            <PiWarningCircle className="h-5 w-5 flex-shrink-0 text-orange-500" />
            <div className="text-sm">
              <p className="font-medium text-orange-800 dark:text-orange-200">
                {tCredit('booking.restricted')}
              </p>
              {restrictionReason && (
                <p className="mt-1 text-orange-600 dark:text-orange-300">
                  {restrictionReason}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="flex max-h-[350px] w-[300px] flex-col items-center justify-start gap-2 overflow-y-auto py-4 sm:w-[90%]">
          {isCheckingEligibility ? (
            // Skeleton loading state while checking eligibility
            <>
              {[...Array(10)].map((_, index) => (
                <div
                  key={index}
                  className="h-10 w-full animate-pulse rounded-md bg-gray-200 dark:bg-gray-700"
                />
              ))}
            </>
          ) : (
            buttons.map((item, index) => (
              <Button
                key={index}
                className={`w-full border border-solid ${
                  item.highlight
                    ? 'border-orange-300 bg-orange-50 hover:border-orange-400 hover:bg-orange-100'
                    : 'border-gray-300 hover:border-primary dark:bg-gray-0 dark:hover:border-primary dark:hover:bg-gray-30'
                } dark:text-primary-900 ${
                  item.disabled ? 'cursor-not-allowed opacity-50' : ''
                }`}
                title={item.name}
                variant="flat"
                onClick={item.disabled ? undefined : item.callback}
                disabled={item.disabled}
              >
                <span
                  className={`flex items-center ${
                    item.highlight ? 'text-orange-700' : 'text-gray-700'
                  }`}
                >
                  {item.icon}
                  {item.name}
                </span>
              </Button>
            ))
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="flex w-full items-center justify-end border-t border-solid border-gray-300 p-6">
        <Button
          className="bg-primary hover:bg-primary-dark active:bg-primary-dark dark:text-primary-900"
          title={t('cancel')}
          variant="solid"
          onClick={() => (props.closeModal ? props.closeModal() : safeBack())}
        >
          {t('cancel')}
        </Button>
      </div>
    </div>
  );
};

export default NewStudentEntryView;
