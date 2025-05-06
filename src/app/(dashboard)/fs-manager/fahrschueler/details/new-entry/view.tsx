import { IoCreateOutline } from 'react-icons/io5';
import { LiaTimesSolid } from 'react-icons/lia';
import { Button } from '@/components/ui/button';
import { useSafeBack } from '@/hooks/use-safe-back';
import { useAddQuery } from '@/hooks/use-add-query';
import React from 'react';
import { useModal } from '@/app/shared/modal-views/use-modal';
import DriveView from '../../new-entries/drive';
import { TStudent } from 'store/fs-manager/types';
import ExamView from '../../new-entries/exams';
import AddToTheoryClassView from '../../new-entries/theory-class';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import PaymentView from '../../new-entries/payment';
import { useTheme } from 'next-themes';

interface ViewProps {
  student?: TStudent;
  closeModal?: VoidFunction;
}

const NewStudentEntryView: React.FC<ViewProps> = (props) => {
  React.useEffect(() => {}, []);
  const safeBack = useSafeBack();
  const { addQuery } = useAddQuery();
  const { openModal, closeModal } = useModal();
  const { openModal: openCustomModal, closeModal: closeCustomModal } =
    useCustomModal();
  const theme = useTheme();

  const openDrive = () => {
    closeModal();
    openModal({
      view: <DriveView student={props.student} closeModal={closeModal} />,
      customSize: '1000px',
    });
  };

  const openExam = () => {
    closeModal();
    openModal({
      view: <ExamView student={props.student} closeModal={closeModal} />,
      customSize: '900px',
    });
  };

  const openTheoryClasses = () => {
    closeModal();
    props.closeModal ? props.closeModal() : safeBack();
    openCustomModal({
      view: (
        <AddToTheoryClassView
          student={props.student}
          closeModal={closeCustomModal}
        />
      ),
      backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
      className: 'max-w-[1300px] dark:bg-gray-50',
    });
  };

  const openPayment = () => {
    closeModal();
    openCustomModal({
      view: (
        <PaymentView student={props.student} closeModal={closeCustomModal} />
      ),
      backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
      className: 'max-w-[800px] dark:bg-gray-50',
    });
  };

  const buttons: { name: string; callback: () => void }[] = [
    {
      name: 'Prüfung',
      callback: () =>
        props.student
          ? openExam()
          : addQuery('newTestEntry', 'true', { replaceAll: true }),
    },
    {
      name: 'Zahlung',
      callback: () =>
        props.student
          ? openPayment()
          : addQuery('newPaymentEntry', 'true', { replaceAll: true }),
    },
    {
      name: 'Fahrtermin',
      callback: () =>
        props.student
          ? openDrive()
          : addQuery('newDriveEntry', 'true', { replaceAll: true }),
    },
    {
      name: 'Theorieunterricht',
      callback: () =>
        props.student
          ? openTheoryClasses()
          : addQuery('newTheoryEntry', 'true', { replaceAll: true }),
    },
  ];

  return (
    <div className="flex h-fit min-h-[400px] flex-col items-center justify-start gap-2 rounded-2xl !bg-gray-50">
      {/* Header */}
      <div className="flex w-full items-center justify-end p-6 pb-0">
        <Button
          className="dark:text-primary-900"
          title="Abbrechen"
          variant="text"
          onClick={() => (props.closeModal ? props.closeModal() : safeBack())}
        >
          <LiaTimesSolid className="cursor-pointer text-[1.6rem] text-gray-900" />
        </Button>
      </div>

      {/* Body */}
      <div className="flex w-full flex-col items-center justify-center gap-4 pb-6 text-center">
        <IoCreateOutline className="text-[3.5rem] text-gray-400" />
        <h3>Neuen Eintrag anlegen.</h3>
        <p>
          Einen neuen Eintrag für den ausgewählten Fahrschüler erfassen. <br />
          Wähle den zu aktualisierenden Eintrag.
        </p>
        <div className="flex w-[300px] flex-col items-center justify-center gap-2 py-4 sm:w-[400px]">
          {buttons.map((item, index) => (
            <Button
              key={index}
              className="w-full border border-solid border-gray-300  hover:border-primary dark:bg-gray-50 dark:text-primary-900 dark:hover:border-primary dark:hover:bg-gray-0"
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
          title="Abbrechen"
          variant="solid"
          onClick={() => (props.closeModal ? props.closeModal() : safeBack())}
        >
          Abbrechen
        </Button>
      </div>
    </div>
  );
};

export default NewStudentEntryView;
