import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';
import { Skeleton } from '@/components/ui/skeleton';
import { TStudent } from 'store/fs-manager/types';
import { Button } from 'rizzui';
import { GrUpdate } from 'react-icons/gr';
import { useTranslations } from 'next-intl';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useQuery } from 'react-query';
import { QUERY_KEYS } from '@/config/query-config';
import studentApi from '@/data/api/fs-manager/students-api';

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
import { PiGraduationCap, PiFileText } from 'react-icons/pi';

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
    classManagement: false,
    complianceDocuments: false,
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
        classManagement: false,
        complianceDocuments: false,
      };
    };
  }, []);

  const student = props.student
    ? props.student
    : store?.students?.find((student) => student.id === id);

  // Fetch student documents for count and signature alerts
  const { data: documentsResponse } = useQuery(
    [QUERY_KEYS.STUDENT_DOCUMENTS, student?.id],
    () => studentApi.getDocuments(student!.id),
    {
      enabled: !!student?.id,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  // Calculate document counts
  const documentCounts = React.useMemo(() => {
    const apiResponse = documentsResponse?.data;
    const actualData =
      apiResponse && typeof apiResponse === 'object' && 'data' in apiResponse
        ? (apiResponse as any).data
        : apiResponse;

    const documents =
      actualData &&
      typeof actualData === 'object' &&
      'documents' in actualData &&
      Array.isArray(actualData.documents)
        ? actualData.documents
        : Array.isArray(apiResponse)
        ? apiResponse
        : [];

    const total = documents.length;
    const needingSignature = documents.filter(
      (doc: any) =>
        doc.signature_required && doc.status === 'GENERATED' && !doc.signed_at
    ).length;

    return { total, needingSignature };
  }, [documentsResponse]);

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
          className: 'max-w-[800px]',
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
            className: 'max-w-[1300px]',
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

  const openClassManagement = useCallback(() => {
    if (!student) return;

    // Prevent double execution
    if (isModalOpeningRef.current.classManagement) return;
    isModalOpeningRef.current.classManagement = true;

    import('@/app/shared/student/student-class-management')
      .then((module) => {
        const StudentClassManagement = module.default;
        openModal(
          <StudentClassManagement student={student} onClose={closeModal} />,
          {
            className: 'max-w-[800px]',
          }
        );

        // Reset the flag after a short delay
        setTimeout(() => {
          isModalOpeningRef.current.classManagement = false;
        }, 300);
      })
      .catch(() => {
        // Reset flag on error
        isModalOpeningRef.current.classManagement = false;
      });
  }, [student, openModal, closeModal]);

  const openComplianceDocuments = useCallback(() => {
    if (!student) return;

    // Prevent double execution
    if (isModalOpeningRef.current.complianceDocuments) return;
    isModalOpeningRef.current.complianceDocuments = true;

    import('@/app/shared/compliance-documents/modal/create-update-document')
      .then((module) => {
        const CreateUpdateComplianceDocument = module.default;
        openModal(
          <CreateUpdateComplianceDocument
            studentId={student.id}
            onClose={closeModal}
          />,
          {
            size: 'lg',
            className: 'max-w-xl',
          }
        );

        // Reset the flag after a short delay
        setTimeout(() => {
          isModalOpeningRef.current.complianceDocuments = false;
        }, 300);
      })
      .catch(() => {
        // Reset flag on error
        isModalOpeningRef.current.complianceDocuments = false;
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

            {/* Documents Button with Badge */}
            <Button
              onClick={openDocuments}
              variant="outline"
              className="relative flex items-center gap-2"
            >
              <IoDocumentTextOutline className="h-5 w-5" />
              <span>{tCommon('studentDocuments.title')}</span>
              {documentCounts.total > 0 && (
                <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                  {documentCounts.total}
                </span>
              )}
              {documentCounts.needingSignature > 0 && (
                <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">
                  <svg
                    className="h-3 w-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                    />
                  </svg>
                  {documentCounts.needingSignature}
                </span>
              )}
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
                {
                  onClick: openClassManagement,
                  label: tCommon('forms.labels.class'),
                  color: 'primary',
                  description: tCommon('forms.messages.manageStudentClasses'),
                  startContent: <PiGraduationCap size={30} />,
                },
                {
                  onClick: openComplianceDocuments,
                  label: tCommon('entities.complianceDocument'),
                  color: 'primary',
                  description: tCommon('forms.messages.addComplianceDocument'),
                  startContent: <PiFileText size={30} />,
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
