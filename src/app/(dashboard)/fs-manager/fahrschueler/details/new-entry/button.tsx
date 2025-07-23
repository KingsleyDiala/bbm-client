'use client';

import { PiPlusBold } from 'react-icons/pi';
import { useAddQuery } from '@/hooks/use-add-query';
import ButtonGroupComponent from '@/components/ui/button-group';
import { TStudent } from 'store/fs-manager/types';
import NewStudentEntryView from './view';
import DriveView from '../../new-entries/drive';
import ExamView from '../../new-entries/exams';
import PaymentView from '../../new-entries/payment';
import AddToTheoryClassView from '../../new-entries/theory-class';
import { IoCalendarNumberOutline, IoCalendarOutline } from 'react-icons/io5';
import { MdOutlinePlayLesson } from 'react-icons/md';
import { RiMoneyEuroCircleLine } from 'react-icons/ri';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';

interface RoleCardProps {
  className?: string;
  student?: TStudent;
}

export default function NewRecord(props: RoleCardProps) {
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
      noPadding: true,
    });
  };

  const openPayment = () => {
    openModal(<PaymentView student={props.student} closeModal={closeModal} />, {
      className: 'max-w-[800px] dark:bg-gray-50',
    });
  };

  const openTheoryClasses = () => {
    openModal(
      <AddToTheoryClassView student={props.student} closeModal={closeModal} />,
      {
        className: 'max-w-[1300px] dark:bg-gray-0',
      }
    );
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
          label: 'Neuer Eintrag',
          startContent: <PiPlusBold />,
        }}
        dropdownButtons={[
          {
            onClick: () =>
              props.student
                ? openExam()
                : addQuery('newTestEntry', 'true', { replaceAll: true }),
            label: 'Prüfung',
            color: 'primary',
            description: 'Einen Prüfungstermin buchen oder protokollieren',
            startContent: <IoCalendarOutline size={30} />,
          },
          {
            onClick: () =>
              props.student
                ? openPayment()
                : addQuery('newPaymentEntry', 'true', { replaceAll: true }),
            label: 'Gutschrift',
            color: 'primary',
            description: 'Schüler Konto mit Gutschrift aufladen',
            startContent: <RiMoneyEuroCircleLine size={30} />,
          },
          {
            onClick: () =>
              props.student
                ? openDrive()
                : addQuery('newDriveEntry', 'true', { replaceAll: true }),
            label: 'Fahrtermin',
            color: 'primary',
            description: 'Fahrtermin buchen oder protokollieren ',
            startContent: <IoCalendarNumberOutline size={30} />,
          },
          {
            onClick: () =>
              props.student
                ? openTheoryClasses()
                : addQuery('newTheoryEntry', 'true', { replaceAll: true }),
            label: 'Theorieunterricht',
            color: 'primary',
            description: 'Themen für den Theorieunterricht eintragen',
            startContent: <MdOutlinePlayLesson size={30} />,
          },
        ]}
      />
    </>
  );
}
