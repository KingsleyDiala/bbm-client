'use client';

import { PiPlusBold } from 'react-icons/pi';
import { useAddQuery } from '@/hooks/use-add-query';
import ButtonGroupComponent from '@/components/ui/button-group';
import { TStudent } from 'store/fs-manager/types';
import NewStudentEntryView from './view';
import DriveView from '../../new-entries/drive';
import ExamView from '../../new-entries/exams';
import AddToTheoryClassView from '../../new-entries/theory-class';
import {
  IoCalendarNumberOutline,
  IoCalendarOutline,
  IoDocumentTextOutline,
} from 'react-icons/io5';
import { MdOutlinePlayLesson } from 'react-icons/md';
import { RiMoneyEuroCircleLine } from 'react-icons/ri';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useCommonTranslation } from '@/hooks/use-translation';

interface RoleCardProps {
  className?: string;
  student?: TStudent;
}

export default function NewRecord(props: RoleCardProps) {
  const { t } = useCommonTranslation();
  const { addQuery } = useAddQuery();
  const { openModal, closeModal } = useStackedModal();

  const openNewStudentEntryView = () => {
    openModal(
      <NewStudentEntryView closeModal={closeModal} student={props.student} />,
      {
        className: 'max-w-[700px]',
        noPadding: true,
      }
    );
  };

  const openDrive = () => {
    openModal(<DriveView student={props.student} closeModal={closeModal} />, {
      className: 'max-w-[1000px]',
      noPadding: true,
    });
  };

  const openExam = () => {
    openModal(<ExamView student={props.student} closeModal={closeModal} />, {
      className: 'max-w-[900px]',
    });
  };

  const openPayment = () => {
    if (!props.student) return;
    // Dynamic import to avoid circular dependencies
    import(
      '@/app/shared/finsuite/payment-collection/payment-collection-modal'
    ).then((module) => {
      const PaymentCollectionModal = module.default;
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
    });
  };

  const openTheoryClasses = () => {
    openModal(
      <AddToTheoryClassView student={props.student} closeModal={closeModal} />,
      {
        className: 'max-w-[1300px]',
      }
    );
  };

  const openDocuments = () => {
    if (props.student) {
      // Import dynamically to avoid circular dependencies
      import('@/components/student-documents/student-documents-modal').then(
        (module) => {
          const StudentDocumentsModal = module.default;
          openModal(
            <StudentDocumentsModal
              student={props.student!}
              onClose={closeModal}
            />,
            {
              size: '5xl',
              className: 'max-w-[1200px]',
            }
          );
        }
      );
    }
  };

  return (
    <>
      <ButtonGroupComponent
        menuClassName="max-w-[400px]"
        mainButton={{
          onClick: () =>
            props.student
              ? openNewStudentEntryView()
              : addQuery('newStudentEntry', 'true', { replaceAll: true }),
          label: t('forms.buttons.add'),
          startContent: <PiPlusBold />,
        }}
        dropdownButtons={[
          {
            onClick: () =>
              props.student
                ? openExam()
                : addQuery('newTestEntry', 'true', { replaceAll: true }),
            label: t('entities.exam'),
            color: 'primary',
            description: t('forms.messages.bookOrRecordExam'),
            startContent: <IoCalendarOutline size={30} />,
          },
          {
            onClick: () =>
              props.student
                ? openPayment()
                : addQuery('newPaymentEntry', 'true', { replaceAll: true }),
            label: t('entities.payment'),
            color: 'primary',
            description: t('forms.messages.recordPaymentOrCredit'),
            startContent: <RiMoneyEuroCircleLine size={30} />,
          },
          {
            onClick: () =>
              props.student
                ? openDrive()
                : addQuery('newDriveEntry', 'true', { replaceAll: true }),
            label: t('entities.drivingAppointment'),
            color: 'primary',
            description: t('forms.messages.bookOrRecordDriving'),
            startContent: <IoCalendarNumberOutline size={30} />,
          },
          {
            onClick: () =>
              props.student
                ? openTheoryClasses()
                : addQuery('newTheoryEntry', 'true', { replaceAll: true }),
            label: t('entities.theoryClass'),
            color: 'primary',
            description: t('forms.messages.addTheoryTopics'),
            startContent: <MdOutlinePlayLesson size={30} />,
          },
          ...(props.student
            ? [
                {
                  onClick: openDocuments,
                  label: t('studentDocuments.title'),
                  color: 'primary' as const,
                  description: t('forms.messages.viewStudentDocuments'),
                  startContent: <IoDocumentTextOutline size={30} />,
                },
              ]
            : []),
        ]}
      />
    </>
  );
}
