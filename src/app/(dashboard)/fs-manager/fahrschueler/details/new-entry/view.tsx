'use client';

import { IoCreateOutline } from 'react-icons/io5';
import { LiaTimesSolid } from 'react-icons/lia';
import { Button } from '@/components/ui/button';
import { useSafeBack } from '@/hooks/use-safe-back';
import { useAddQuery } from '@/hooks/use-add-query';
import React, { useCallback } from 'react';
import { useCommonTranslation } from '@/hooks/use-translation';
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
const PaymentView = dynamic(() => import('../../new-entries/payment'), {
  ssr: false,
});
const StudentClassManagement = dynamic(
  () => import('@/app/shared/student/student-class-management'),
  { ssr: false }
);
const CreateUpdateComplianceDocument = dynamic(
  () =>
    import('@/app/shared/compliance-documents/modal/create-update-document'),
  { ssr: false }
);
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
    openModal(<PaymentView student={props.student} closeModal={closeModal} />, {
      className: 'max-w-[800px]',
    });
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

  // Button definitions for entry types
  const buttons: { name: string; callback: () => void }[] = [
    {
      name: t('studentEntries.exam'),
      callback: () =>
        props.student
          ? openExam()
          : addQuery('newTestEntry', 'true', { replaceAll: true }),
    },
    {
      name: t('studentEntries.payment'),
      callback: () =>
        props.student
          ? openPayment()
          : addQuery('newPaymentEntry', 'true', { replaceAll: true }),
    },
    {
      name: t('studentEntries.driveAppointment'),
      callback: () =>
        props.student
          ? openDrive()
          : addQuery('newDriveEntry', 'true', { replaceAll: true }),
    },
    {
      name: t('studentEntries.theoryClass'),
      callback: () =>
        props.student
          ? openTheoryClasses()
          : addQuery('newTheoryEntry', 'true', { replaceAll: true }),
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
  ];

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
        <div className="flex max-h-[350px] w-[300px] flex-col items-center justify-start gap-2 overflow-y-auto py-4 sm:w-[90%]">
          {buttons.map((item, index) => (
            <Button
              key={index}
              className="w-full border border-solid border-gray-300  hover:border-primary dark:bg-gray-0 dark:text-primary-900 dark:hover:border-primary dark:hover:bg-gray-30"
              title={item.name}
              variant="flat"
              onClick={item.callback}
            >
              <span className="text-gray-700">{item.name}</span>
            </Button>
          ))}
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
