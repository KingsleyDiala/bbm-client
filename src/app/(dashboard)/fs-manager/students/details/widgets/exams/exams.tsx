'use client';

import React from 'react';
import { Disclosure } from '@headlessui/react';
import { PiCaretUpBold } from 'react-icons/pi';
import StudentExamTable from './tables/student-exam-table';
import { getStudentExamColumns } from './tables/student-exam-columns';
import ExamStatsCards from './exam-stats-cards';
import { AnimatePresence, motion } from 'framer-motion';
import { TStudent } from 'store/fs-manager/types';
import { TStudentExam } from '@/types/student-exam';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import {
  useStudentExams,
  useStudentExamStats,
  useDeleteStudentExam,
} from '@/hooks/api/use-student-exams';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import ExamResultModal from './exam-result-modal';
import AlertComponent from '@/components/alert';
import { useLocale } from 'next-intl';
import { Language } from '@/lib/i18n-constants';
import { useAuth } from '@/hooks/use-auth';
import { PERMISSIONS } from '@/data/api/helper/auth';

const Exams: React.FC<{ student?: TStudent }> = (props) => {
  const student = props.student;
  const locale = useLocale() as Language;
  const { openModal, closeModal } = useStackedModal();

  // RBAC permissions
  const { can } = useAuth();
  const canScheduleExams = can.hasPermission(PERMISSIONS.SCHEDULE_EXAMS);
  const canManageResults = can.hasPermission(PERMISSIONS.MANAGE_EXAM_RESULTS);

  const labels = {
    exams: locale === 'de' ? 'Prüfungen' : 'Exams',
    listTitle: locale === 'de' ? 'Prüfungsliste' : 'Exam List',
    scheduleExam: locale === 'de' ? 'Prüfung planen' : 'Schedule Exam',
    deleteTitle: locale === 'de' ? 'Prüfung löschen' : 'Delete Exam',
    deleteDescription:
      locale === 'de'
        ? 'Sind Sie sicher, dass Sie diese Prüfung löschen möchten?'
        : 'Are you sure you want to delete this exam?',
    delete: locale === 'de' ? 'Löschen' : 'Delete',
    cancel: locale === 'de' ? 'Abbrechen' : 'Cancel',
  };

  const disclosureName = 'exams';
  const localStorageKey = 'student-detail-view';
  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName
  );

  // Fetch exams and stats using new API
  const { data: exams } = useStudentExams(student?.id);
  const { data: stats, isLoading: statsLoading } = useStudentExamStats(
    student?.id
  );
  const deleteExamMutation = useDeleteStudentExam();

  // Handle editing/recording result for an exam
  const handleEditExam = (exam: TStudentExam) => {
    openModal(
      <ExamResultModal
        exam={exam}
        studentId={student?.id || ''}
        closeModal={closeModal}
      />,
      { className: 'max-w-lg' }
    );
  };

  // Handle deleting an exam
  const handleDeleteExam = (examId: string) => {
    openModal(
      <AlertComponent
        title={labels.deleteTitle}
        description={labels.deleteDescription}
        actionButton={{
          onClick: async () => {
            if (student?.id) {
              await deleteExamMutation.mutateAsync({
                studentId: student.id,
                examId,
              });
            }
            closeModal();
          },
          label: labels.delete,
          variant: 'solid',
          color: 'danger',
          isLoading: deleteExamMutation.isPending,
        }}
        cancelButton={{
          onClick: closeModal,
          label: labels.cancel,
          variant: 'outline',
        }}
        className="p-0"
      />,
      { className: 'max-w-md' }
    );
  };

  return (
    <div className="w-full rounded-lg bg-gray-100 transition-all duration-200 ease-in-out dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800"
            >
              <h2>{labels.exams}</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key={'exam-content'}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <Disclosure.Panel
                    className="rounded-lg px-5 py-5 text-sm text-gray-500"
                    static
                  >
                    {/* Stats Cards */}
                    <ExamStatsCards stats={stats} isLoading={statsLoading} />

                    {/* Exams Table */}
                    <StudentExamTable
                      variant="classic"
                      data={exams ?? []}
                      getColumns={getStudentExamColumns}
                      onEditItem={canManageResults ? handleEditExam : undefined}
                      onDeleteItem={
                        canScheduleExams ? handleDeleteExam : undefined
                      }
                      canEditItem={canManageResults}
                      canDeleteItem={canScheduleExams}
                    />
                  </Disclosure.Panel>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </Disclosure>
    </div>
  );
};

export default Exams;
