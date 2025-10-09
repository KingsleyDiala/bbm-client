import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';
import { Skeleton } from '@/components/ui/skeleton';
import { TStudent } from 'store/fs-manager/types';
import { Button } from 'rizzui';
import { GrUpdate } from 'react-icons/gr';
import { useTranslations } from 'next-intl';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';

import { useCommonTranslation } from '@/hooks/use-translation';
import ButtonGroupComponent from '@/components/ui/button-group';
import { PiPlusBold } from 'react-icons/pi';
import {
  IoCalendarNumberOutline,
  IoCalendarOutline,
  IoDocumentTextOutline,
} from 'react-icons/io5';
import { MdOutlinePlayLesson } from 'react-icons/md';
import { RiMoneyEuroCircleLine } from 'react-icons/ri';

const StudentDetailHeader = (props: {
  student?: TStudent;
  isLoading: boolean;
  refresh: VoidFunction;
}) => {
  const param = useParams();
  const store = useStudentStore();
  const [id, setId] = useState('');
  const t = useTranslations('dashboard');
  const { t: tCommon } = useCommonTranslation();

  const { openModal, closeModal } = useStackedModal();

  // Refs to track if modals are currently opening to prevent double execution
  const isModalOpeningRef = useRef({
    documents: false,
    drive: false,
    exam: false,
    payment: false,
    theoryClass: false,
    newEntry: false,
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
        documents: false,
        drive: false,
        exam: false,
        payment: false,
        theoryClass: false,
        newEntry: false,
      };
    };
  }, []);

  const student = props.student
    ? props.student
    : store?.students?.find((student) => student.id === id);

  // Modal handlers - using useCallback to prevent unnecessary re-renders
  const openNewStudentEntryView = useCallback(() => {
    if (!student) return;

    // Prevent double execution
    if (isModalOpeningRef.current.newEntry) return;
    isModalOpeningRef.current.newEntry = true;

    import('../new-entry/view')
      .then((module) => {
        const NewStudentEntryView = module.default;
        openModal(
          <NewStudentEntryView closeModal={closeModal} student={student} />,
          {
            className: 'max-w-[700px]',
            noPadding: true,
          }
        );

        // Reset the flag after a short delay
        setTimeout(() => {
          isModalOpeningRef.current.newEntry = false;
        }, 300);
      })
      .catch(() => {
        // Reset flag on error
        isModalOpeningRef.current.newEntry = false;
      });
  }, [student, openModal, closeModal]);

  const openDrive = useCallback(() => {
    if (!student) return;

    // Prevent double execution
    if (isModalOpeningRef.current.drive) return;
    isModalOpeningRef.current.drive = true;

    import('../../new-entries/drive')
      .then((module) => {
        const DriveView = module.default;
        openModal(<DriveView student={student} closeModal={closeModal} />, {
          className: 'max-w-[1000px]',
          noPadding: true,
        });

        // Reset the flag after a short delay
        setTimeout(() => {
          isModalOpeningRef.current.drive = false;
        }, 300);
      })
      .catch(() => {
        // Reset flag on error
        isModalOpeningRef.current.drive = false;
      });
  }, [student, openModal, closeModal]);

  const openExam = useCallback(() => {
    if (!student) return;

    // Prevent double execution
    if (isModalOpeningRef.current.exam) return;
    isModalOpeningRef.current.exam = true;

    import('../../new-entries/exams')
      .then((module) => {
        const ExamView = module.default;
        openModal(<ExamView student={student} closeModal={closeModal} />, {
          className: 'max-w-[900px]',
          noPadding: true,
        });

        // Reset the flag after a short delay
        setTimeout(() => {
          isModalOpeningRef.current.exam = false;
        }, 300);
      })
      .catch(() => {
        // Reset flag on error
        isModalOpeningRef.current.exam = false;
      });
  }, [student, openModal, closeModal]);

  const openPayment = useCallback(() => {
    if (!student) return;

    // Prevent double execution
    if (isModalOpeningRef.current.payment) return;
    isModalOpeningRef.current.payment = true;

    import('../../new-entries/payment')
      .then((module) => {
        const PaymentView = module.default;
        openModal(<PaymentView student={student} closeModal={closeModal} />, {
          className: 'max-w-[800px] dark:bg-gray-50',
        });

        // Reset the flag after a short delay
        setTimeout(() => {
          isModalOpeningRef.current.payment = false;
        }, 300);
      })
      .catch(() => {
        // Reset flag on error
        isModalOpeningRef.current.payment = false;
      });
  }, [student, openModal, closeModal]);

  const openTheoryClasses = useCallback(() => {
    if (!student) return;

    // Prevent double execution
    if (isModalOpeningRef.current.theoryClass) return;
    isModalOpeningRef.current.theoryClass = true;

    import('../../new-entries/theory-class')
      .then((module) => {
        const AddToTheoryClassView = module.default;
        openModal(
          <AddToTheoryClassView student={student} closeModal={closeModal} />,
          {
            className: 'max-w-[1300px] dark:bg-gray-0',
          }
        );

        // Reset the flag after a short delay
        setTimeout(() => {
          isModalOpeningRef.current.theoryClass = false;
        }, 300);
      })
      .catch(() => {
        // Reset flag on error
        isModalOpeningRef.current.theoryClass = false;
      });
  }, [student, openModal, closeModal]);

  const openDocuments = useCallback(() => {
    if (!student) return;

    // Prevent double execution
    if (isModalOpeningRef.current.documents) return;
    isModalOpeningRef.current.documents = true;

    import('@/components/student-documents/student-documents-modal')
      .then((module) => {
        const StudentDocumentsModal = module.default;
        openModal(
          <StudentDocumentsModal student={student} onClose={closeModal} />,
          {
            size: '5xl',
            className: 'max-w-[1200px]',
          }
        );

        // Reset the flag after a short delay
        setTimeout(() => {
          isModalOpeningRef.current.documents = false;
        }, 300);
      })
      .catch(() => {
        // Reset flag on error
        isModalOpeningRef.current.documents = false;
      });
  }, [student, openModal, closeModal]);

  if (!student) {
    return <div className="flex h-[70px] items-center justify-between"></div>;
  }

  if (props.isLoading) {
    return (
      <div className="flex h-[70px] items-center justify-between">
        <div className="flex flex-col justify-center gap-2">
          <Skeleton className="h-9 w-80" />
          <Skeleton className="h-4 w-28" />
        </div>
        <div className="flex gap-3">
          <Button
            onClick={props.refresh}
            isLoading={props.isLoading}
            title={t('actions.refresh')}
            variant="flat"
          >
            <GrUpdate size={15} />
          </Button>
          <Skeleton className="h-10 w-44" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[70px] items-center justify-between">
      {props.student && (
        <>
          <div className="hidden flex-col justify-center gap-1 sm:visible sm:flex">
            <h1>
              {student.first_name +
                ' ' +
                student.middle_name +
                ' ' +
                student.last_name}
            </h1>
            <p>ID: {student.id}</p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={props.refresh}
              isLoading={props.isLoading}
              title={t('actions.refresh')}
              variant="flat"
            >
              <GrUpdate size={15} />
            </Button>
            <ButtonGroupComponent
              menuClassName="max-w-[400px]"
              mainButton={{
                onClick: openNewStudentEntryView,
                label: tCommon('forms.buttons.add'),
                startContent: <PiPlusBold />,
              }}
              dropdownButtons={[
                {
                  onClick: openExam,
                  label: tCommon('entities.exam'),
                  color: 'primary',
                  description: tCommon('forms.messages.bookOrRecordExam'),
                  startContent: <IoCalendarOutline size={30} />,
                },
                {
                  onClick: openPayment,
                  label: tCommon('entities.credit'),
                  color: 'primary',
                  description: tCommon('forms.messages.creditStudentAccount'),
                  startContent: <RiMoneyEuroCircleLine size={30} />,
                },
                {
                  onClick: openDrive,
                  label: tCommon('entities.drivingAppointment'),
                  color: 'primary',
                  description: tCommon('forms.messages.bookOrRecordDriving'),
                  startContent: <IoCalendarNumberOutline size={30} />,
                },
                {
                  onClick: openTheoryClasses,
                  label: tCommon('entities.theoryClass'),
                  color: 'primary',
                  description: tCommon('forms.messages.addTheoryTopics'),
                  startContent: <MdOutlinePlayLesson size={30} />,
                },
                {
                  onClick: openDocuments,
                  label: tCommon('studentDocuments.title'),
                  color: 'primary',
                  description: tCommon('forms.messages.viewStudentDocuments'),
                  startContent: <IoDocumentTextOutline size={30} />,
                },
              ]}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default StudentDetailHeader;
