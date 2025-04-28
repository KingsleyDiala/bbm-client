'use client';

import { PiPlusBold } from 'react-icons/pi';
import { useAddQuery } from '@/hooks/use-add-query';
import ButtonGroupComponent from '@/components/ui/button-group';
import { TStudent } from 'store/fs-manager/types';
import { useModal } from '@/app/shared/modal-views/use-modal';
import NewStudentEntryView from './view';
import DriveView from '../../new-entries/drive';
import ExamView from '../../new-entries/exams';

interface RoleCardProps {
  className?: string;
  student?: TStudent;
}

export default function NewRecord(props: RoleCardProps) {
  const { addQuery } = useAddQuery();
  const { openModal, closeModal } = useModal();

  const openNewStudentEntryView = () => {
    openModal({
      view: (
        <NewStudentEntryView closeModal={closeModal} student={props.student} />
      ),
      customSize: '700px',
    });
  };

  const openDrive = () => {
    openModal({
      view: <DriveView student={props.student} closeModal={closeModal} />,
      customSize: '1000px',
    });
  };

  const openExam = () => {
    openModal({
      view: <ExamView student={props.student} closeModal={closeModal} />,
      customSize: '900px',
    });
  };

  return (
    <>
      <ButtonGroupComponent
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
            description: 'Einen Prüfungstermin buchen oder protokollieren',
          },
          {
            onClick: () =>
              addQuery('newPaymentEntry', 'true', { replaceAll: true }),
            label: 'Zahlung',
            description: 'Zahlung verbuchen oder erfassen',
          },
          {
            onClick: () =>
              props.student
                ? openDrive()
                : addQuery('newDriveEntry', 'true', { replaceAll: true }),
            label: 'Fahrtermin',
            description: 'Fahrtermin buchen oder protokollieren ',
          },
          {
            onClick: () =>
              addQuery('newTheoryEntry', 'true', { replaceAll: true }),
            label: 'Theorieunterricht',
            description: 'Themen für den Theorieunterricht eintragen',
          },
        ]}
      />
    </>
  );
}
