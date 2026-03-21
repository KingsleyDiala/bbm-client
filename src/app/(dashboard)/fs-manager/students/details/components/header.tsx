import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from 'react';
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';
import { TStudent } from 'store/fs-manager/types';
import { DetailViewHeaderSkeleton } from '@/components/ui/detail-view-skeletons';
import { Button } from 'rizzui';
import { Tooltip } from '@heroui/react';
import { GrUpdate } from 'react-icons/gr';
import { useTranslations, useLocale } from 'next-intl';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import studentApi from '@/data/api/fs-manager/students-api';
import { DocumentSignQRModalContent } from '@/components/student-documents/document-sign-qr-modal';

import {
  useCommonTranslation,
  useCreditTransactionsTranslation,
} from '@/hooks/use-translation';
import ButtonGroupComponent from '@/components/ui/button-group';
import {
  PiPlusBold,
  PiWarningCircle,
  PiGraduationCap,
  PiFileText,
  PiArrowClockwise,
  PiQrCode,
  PiFilePdfBold,
} from 'react-icons/pi';
import { ImInfo } from 'react-icons/im';
import AdditionalInfoModal from '../../../shared/additional-info-modal';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import {
  IoCalendarNumberOutline,
  IoCalendarOutline,
  IoDocumentTextOutline,
} from 'react-icons/io5';
import { MdOutlinePlayLesson } from 'react-icons/md';
import { RiMoneyEuroCircleLine, RiScales2Line } from 'react-icons/ri';
import {
  useExpiredApplications,
  useReapplyForClass,
} from '@/hooks/api/use-license-applications';
import { useCanBook } from '@/hooks/api/use-credit-transactions';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import CopyIdButton from '@/components/ui/copy-id-button';

const StudentDetailHeader = (props: {
  student?: TStudent;
  isLoading: boolean;
  isRefreshing?: boolean;
  refresh: VoidFunction;
}) => {
  const param = useParams();
  const store = useStudentStore();
  const [id, setId] = useState('');
  const t = useTranslations('dashboard');
  const { t: tCommon } = useCommonTranslation();
  const { t: tCredit } = useCreditTransactionsTranslation();
  const locale = useLocale();

  // RBAC permissions for students
  const { canUpdate } = useEntityPermissions('students');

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
    reapply: false,
    creditLimit: false,
    excuseLetter: false,
    ausbildungsnachweis: false,
    adkPdf: false,
  });

  // Reapply mutation
  const reapplyMutation = useReapplyForClass();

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
        reapply: false,
        creditLimit: false,
        excuseLetter: false,
        ausbildungsnachweis: false,
        adkPdf: false,
      };
    };
  }, []);

  const student = props.student
    ? props.student
    : store?.students?.find((student) => student.id === id);

  // Fetch expired license applications
  const { data: expiredApplications = [] } = useExpiredApplications(
    student?.id
  );

  // Check if student can book (credit limit check)
  const { data: canBookData, isLoading: isCheckingCanBook } = useCanBook(
    student?.id,
    { enabled: !!student?.id }
  );

  // Determine if booking is blocked due to credit limit
  const isBookingBlocked = !isCheckingCanBook && canBookData?.canBook === false;
  const bookingBlockedReason = canBookData?.reason;

  // Build tooltip content for expired applications
  const expiredApplicationsTooltip = useMemo(() => {
    if (expiredApplications.length === 0) return null;

    const dateLocale = locale === 'de' ? de : enUS;

    if (expiredApplications.length === 1) {
      const app = expiredApplications[0];
      const expiryDate = app.expiry_date
        ? format(new Date(app.expiry_date), 'dd.MM.yyyy', {
            locale: dateLocale,
          })
        : '-';
      return tCommon('studentEntries.expiredApplicationTooltip' as any, {
        className: app.class_name,
        expiryDate,
      });
    }

    // Multiple expired applications - list them
    return expiredApplications
      .map((app) => {
        const expiryDate = app.expiry_date
          ? format(new Date(app.expiry_date), 'dd.MM.yyyy', {
              locale: dateLocale,
            })
          : '-';
        return `• ${app.class_name}: ${expiryDate}`;
      })
      .join('\n');
  }, [expiredApplications, locale, tCommon]);

  // Fetch student documents for count and signature alerts
  const { data: documentsResponse } = useQuery({
    queryKey: [QUERY_KEYS.STUDENT_DOCUMENTS, student?.id],
    queryFn: () => studentApi.getDocuments(student!.id),
    enabled: !!student?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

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
    // Only count non-archived documents that actually need user signatures
    // Uses signature counts for accurate counting:
    // - required_signatures_count: Total signatures needed from users (student, guardians)
    // - completed_signatures_count: Signatures already collected
    // - Documents with only drivingSchool placeholders have required_signatures_count = 0
    const needingSignature = documents.filter((doc: any) => {
      // Check if document is archived - either by archived_at timestamp OR by ARCHIVED status
      const isArchived = Boolean(doc.archived_at) || doc.status === 'ARCHIVED';
      if (isArchived) return false;
      // Use signature counts for accurate determination
      const requiredCount =
        doc.required_signatures_count ?? (doc.signature_required ? 1 : 0);
      const completedCount =
        doc.completed_signatures_count ??
        (doc.status === 'SIGNED' ? requiredCount : 0);
      return requiredCount > 0 && completedCount < requiredCount;
    }).length;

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

    import('@/app/shared/finsuite/payment-collection/payment-collection-modal')
      .then((module) => {
        const PaymentCollectionModal = module.default;
        openModal(
          <PaymentCollectionModal student={student} closeModal={closeModal} />,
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

  const openReapplyModal = useCallback(() => {
    if (!student) return;

    // Prevent double execution
    if (isModalOpeningRef.current.reapply) return;
    isModalOpeningRef.current.reapply = true;

    import('../reapply-modal')
      .then((module) => {
        const ReapplyModal = module.default;
        openModal(
          <ReapplyModal
            student={student}
            expiredApplications={expiredApplications}
            onReapply={(classId: string) => {
              reapplyMutation.mutate(
                { studentId: student.id, classId },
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

        // Reset the flag after a short delay
        setTimeout(() => {
          isModalOpeningRef.current.reapply = false;
        }, 300);
      })
      .catch(() => {
        // Reset flag on error
        isModalOpeningRef.current.reapply = false;
      });
  }, [student, openModal, closeModal, expiredApplications, reapplyMutation]);

  const openCreditLimit = useCallback(() => {
    if (!student) return;

    // Prevent double execution
    if (isModalOpeningRef.current.creditLimit) return;
    isModalOpeningRef.current.creditLimit = true;

    import('../credit-limit-modal')
      .then((module) => {
        const CreditLimitModal = module.default;
        openModal(
          <CreditLimitModal
            student={student}
            onClose={closeModal}
            onSuccess={() => {
              // Refresh parent data on success
              props.refresh();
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
  }, [student, openModal, closeModal, props]);

  const openExcuseLetter = useCallback(() => {
    if (!student) return;

    // Prevent double execution
    if (isModalOpeningRef.current.excuseLetter) return;
    isModalOpeningRef.current.excuseLetter = true;

    import('../excuse-letter-modal')
      .then((module) => {
        const ExcuseLetterModal = module.default;
        openModal(
          <ExcuseLetterModal student={student} onClose={closeModal} />,
          {
            size: '2xl',
          }
        );

        // Reset the flag after a short delay
        setTimeout(() => {
          isModalOpeningRef.current.excuseLetter = false;
        }, 300);
      })
      .catch(() => {
        // Reset flag on error
        isModalOpeningRef.current.excuseLetter = false;
      });
  }, [student, openModal, closeModal]);

  const openAusbildungsnachweis = useCallback(() => {
    if (!student) return;

    // Prevent double execution
    if (isModalOpeningRef.current.ausbildungsnachweis) return;
    isModalOpeningRef.current.ausbildungsnachweis = true;

    import('../ausbildungsnachweis-modal')
      .then((module) => {
        const AusbildungsnachweisModal = module.default;
        openModal(
          <AusbildungsnachweisModal student={student} onClose={closeModal} />,
          {
            size: 'lg',
            className: 'max-w-lg',
          }
        );

        // Reset the flag after a short delay
        setTimeout(() => {
          isModalOpeningRef.current.ausbildungsnachweis = false;
        }, 300);
      })
      .catch(() => {
        // Reset flag on error
        isModalOpeningRef.current.ausbildungsnachweis = false;
      });
  }, [student, openModal, closeModal]);

  const openSignDocumentsQR = useCallback(() => {
    if (!student) return;
    openModal(
      <DocumentSignQRModalContent
        onClose={closeModal}
        studentId={student.id}
        studentName={`${student.first_name} ${student.last_name}`}
      />,
      { size: 'xl' }
    );
  }, [student, openModal, closeModal]);

  const openAdkPdf = useCallback(() => {
    if (!student) return;

    if (isModalOpeningRef.current.adkPdf) return;
    isModalOpeningRef.current.adkPdf = true;

    import('../adk-pdf-modal')
      .then((module) => {
        const AdkPdfModal = module.default;
        openModal(
          <AdkPdfModal student={student} onClose={closeModal} />,
          {
            size: 'lg',
            className: 'max-w-lg',
          }
        );

        setTimeout(() => {
          isModalOpeningRef.current.adkPdf = false;
        }, 300);
      })
      .catch(() => {
        isModalOpeningRef.current.adkPdf = false;
      });
  }, [student, openModal, closeModal]);

  // Build dropdown buttons - conditionally include reapply button
  // Booking-related buttons (exam, drive, theory) are disabled when credit limit is exceeded
  const dropdownButtons = useMemo(() => {
    const baseButtons = [
      {
        onClick: openExam,
        label: tCommon('entities.exam'),
        color: 'primary' as const,
        description: isBookingBlocked
          ? bookingBlockedReason || tCredit('creditLimitExceeded')
          : tCommon('forms.messages.bookOrRecordExam'),
        startContent: <IoCalendarOutline size={30} />,
        disabled: isBookingBlocked,
      },
      {
        onClick: openPayment,
        label: tCommon('entities.payment'),
        color: 'primary' as const,
        description: tCommon('forms.messages.recordPayment'),
        startContent: <RiMoneyEuroCircleLine size={30} />,
        // Payment is always allowed - students can still record payments
      },
      {
        onClick: openDrive,
        label: tCommon('entities.drivingAppointment'),
        color: 'primary' as const,
        description: isBookingBlocked
          ? bookingBlockedReason || tCredit('creditLimitExceeded')
          : tCommon('forms.messages.bookOrRecordDriving'),
        startContent: <IoCalendarNumberOutline size={30} />,
        disabled: isBookingBlocked,
      },
      {
        onClick: openTheoryClasses,
        label: tCommon('entities.theoryClass'),
        color: 'primary' as const,
        description: isBookingBlocked
          ? bookingBlockedReason || tCredit('creditLimitExceeded')
          : tCommon('forms.messages.addTheoryTopics'),
        startContent: <MdOutlinePlayLesson size={30} />,
        disabled: isBookingBlocked,
      },
      {
        onClick: openDocuments,
        label: tCommon('studentDocuments.title'),
        color: 'primary' as const,
        description: tCommon('forms.messages.viewStudentDocuments'),
        startContent: <IoDocumentTextOutline size={30} />,
      },
      {
        onClick: openClassManagement,
        label: tCommon('forms.labels.class'),
        color: 'primary' as const,
        description: tCommon('forms.messages.manageStudentClasses'),
        startContent: <PiGraduationCap size={30} />,
      },
      {
        onClick: openComplianceDocuments,
        label: tCommon('entities.complianceDocument'),
        color: 'primary' as const,
        description: tCommon('forms.messages.addComplianceDocument'),
        startContent: <PiFileText size={30} />,
      },
      {
        onClick: openCreditLimit,
        label: tCredit('creditLimit.title'),
        color: 'primary' as const,
        description: tCredit('creditLimit.description'),
        startContent: <RiScales2Line size={30} />,
      },
      {
        onClick: openAusbildungsnachweis,
        label: tCommon('ausbildungsnachweis.title'),
        color: 'primary' as const,
        description: tCommon('ausbildungsnachweis.description'),
        startContent: (
          <span>
            <PiGraduationCap size={30} />
          </span>
        ),
      },
      {
        onClick: openExcuseLetter,
        label: tCommon('excuseLetter.title'),
        color: 'primary' as const,
        description: tCommon('excuseLetter.description'),
        startContent: <PiFileText size={30} />,
      },
      {
        onClick: openAdkPdf,
        label: tCommon('adk.pdf.title'),
        color: 'primary' as const,
        description: tCommon('adk.pdf.description'),
        startContent: <PiFilePdfBold size={30} />,
      },
    ];

    // Add reapply button if there are expired applications that can be reapplied
    const reapplyableApps = expiredApplications.filter(
      (app) => app.can_reapply
    );
    if (reapplyableApps.length > 0) {
      baseButtons.push({
        onClick: openReapplyModal,
        label: tCommon('studentEntries.reapplyForClass' as any),
        color: 'primary' as const,
        description: tCommon('studentEntries.reapplyDescription' as any),
        startContent: <PiArrowClockwise size={30} />,
      });
    }

    return baseButtons;
  }, [
    openExam,
    openPayment,
    openDrive,
    openTheoryClasses,
    openDocuments,
    openClassManagement,
    openComplianceDocuments,
    openCreditLimit,
    openExcuseLetter,
    openAusbildungsnachweis,
    openAdkPdf,
    openReapplyModal,
    expiredApplications,
    tCommon,
    tCredit,
    isBookingBlocked,
    bookingBlockedReason,
  ]);

  const handleAdditionalInfo = useCallback(() => {
    if (!student) return;
    const name = [student.first_name, student.middle_name, student.last_name]
      .filter(Boolean)
      .join(' ');
    openModal(
      <AdditionalInfoModal
        onClose={closeModal}
        name={name}
        sections={[
          {
            label: tCommon('forms.labels.additionalInfo1'),
            content: student.extra_personal_info || '',
          },
          {
            label: tCommon('forms.labels.additionalInfo2'),
            content: student.extra_training_info || '',
          },
        ]}
      />,
      { size: 'lg' }
    );
  }, [student, openModal, closeModal, tCommon]);

  if (!student) {
    return <div className="flex items-center justify-between pb-3"></div>;
  }

  if (props.isLoading) {
    return <DetailViewHeaderSkeleton showDocumentsButton />;
  }

  return (
    <div className="flex items-center justify-between pb-3">
      {props.student && (
        <>
          <div className="hidden flex-col justify-center gap-1 sm:visible sm:flex">
            <div className="flex items-end gap-2">
              <h1>
                {[student.first_name, student.middle_name, student.last_name]
                  .filter(Boolean)
                  .join(' ')}
              </h1>
              <button
                onClick={handleAdditionalInfo}
                aria-label={tCommon('forms.labels.additionalInfoTitle')}
                className="mb-0.5 text-gray-500 transition-colors duration-200 ease-in-out hover:text-primary"
              >
                <ImInfo size={24} />
              </button>
              {expiredApplications.length > 0 && (
                <Tooltip
                  content={
                    <div className="max-w-xs whitespace-pre-line text-sm">
                      <span className="font-semibold text-orange-300">
                        {expiredApplications.length > 1
                          ? tCommon(
                              'studentEntries.expiredApplicationsMultiple' as any,
                              { count: expiredApplications.length }
                            )
                          : tCommon(
                              'studentEntries.expiredApplicationWarning' as any
                            )}
                      </span>
                      <br />
                      <span className="text-gray-200">
                        {expiredApplicationsTooltip}
                      </span>
                    </div>
                  }
                  placement="bottom"
                >
                  <span className="inline-flex cursor-help items-center rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-800">
                    <PiWarningCircle className="mr-1 h-4 w-4" />
                    {tCommon('studentEntries.applicationExpired' as any)}
                  </span>
                </Tooltip>
              )}
            </div>
            <CopyIdButton id={student.id} />
          </div>
          <div className="flex gap-3">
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

            {/* Sign Documents Button - Only show if there are unsigned documents */}
            {documentCounts.needingSignature > 0 && (
              <Button
                onClick={openSignDocumentsQR}
                variant="solid"
                color="primary"
                className="flex items-center gap-2"
              >
                <PiQrCode className="h-5 w-5" />
                <span>{tCommon('studentDocuments.signDocuments' as any)}</span>
              </Button>
            )}

            {canUpdate && (
              <ButtonGroupComponent
                menuClassName="max-w-[400px]"
                mainButton={{
                  onClick: openNewStudentEntryView,
                  label: tCommon('forms.buttons.actions'),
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

export default StudentDetailHeader;
