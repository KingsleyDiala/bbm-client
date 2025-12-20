'use client';

import React, { useMemo } from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { AnimatePresence, motion } from 'framer-motion';
import { TStudent } from 'store/fs-manager/types';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useTranslations } from 'next-intl';
import {
  TLicenseApplication,
  ApplicationStatus,
} from '@/types/license-application';
import {
  useLicenseApplications,
  useDeleteLicenseApplication,
} from '@/hooks/api/use-license-applications';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import CreateUpdateLicenseApplication from '@/app/shared/license-applications/modal/create-update';
import LicenseApplicationTable from './table';
import { getLicenseApplicationColumns } from './columns';
import LicenseApplicationStats from './stats';
import LicenseApplicationExpiryBanner from './expiry-banner';
import AlertComponent from '@/components/alert';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import cn from '@/utils/class-names';

interface LicenseApplicationsProps {
  student?: TStudent;
}

const LicenseApplications: React.FC<LicenseApplicationsProps> = ({
  student,
}) => {
  const t = useTranslations('licenseApplications');
  const { openModal, closeModal } = useStackedModal();

  const disclosureName = 'license-applications';
  const localStorageKey = 'student-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    false
  );

  // Fetch license applications
  const {
    data: applications,
    isLoading,
    isFetching,
  } = useLicenseApplications(student?.id);

  const deleteMutation = useDeleteLicenseApplication();

  // Get existing application class IDs
  const existingApplicationClassIds = useMemo(() => {
    return applications?.map((app) => app.class_id) || [];
  }, [applications]);

  // Check if student has completed training (all classes passed)
  const hasCompletedTraining = useMemo(() => {
    if (!student?.classes || student.classes.length === 0) return false;
    if (!applications || applications.length === 0) return false;

    // Check if all approved applications have related passed exams
    // For now, we'll consider training incomplete if any application is still active
    const hasActiveApplications = applications.some(
      (app) =>
        app.status === ApplicationStatus.APPROVED ||
        app.status === ApplicationStatus.NOT_STARTED ||
        app.status === ApplicationStatus.DOCUMENTS_PENDING ||
        app.status === ApplicationStatus.SUBMITTED
    );

    return !hasActiveApplications;
  }, [student?.classes, applications]);

  // Calculate stats summary
  const statsSummary = useMemo(() => {
    if (!applications) return { approved: 0, total: 0 };
    const approved = applications.filter(
      (a) => a.status === ApplicationStatus.APPROVED
    ).length;
    return { approved, total: applications.length };
  }, [applications]);

  const handleEdit = (application: TLicenseApplication) => {
    if (!student?.id || !student?.classes) return;
    openModal(
      <CreateUpdateLicenseApplication
        studentId={student.id}
        studentClasses={student.classes}
        application={application}
        existingApplicationClassIds={existingApplicationClassIds}
        onClose={closeModal}
      />,
      {
        size: 'lg',
        className: 'max-w-xl',
      }
    );
  };

  const handleDelete = (applicationId: string) => {
    openModal(
      <AlertComponent
        title={t('modal.deleteTitle')}
        description={t('modal.deleteDescription')}
        actionButton={{
          onClick: async () => {
            if (student?.id) {
              await deleteMutation.mutateAsync({
                studentId: student.id,
                applicationId,
              });
            }
            closeModal();
          },
          label: t('actions.delete'),
          variant: 'solid',
          color: 'danger',
          isLoading: deleteMutation.isLoading,
        }}
        cancelButton={{
          onClick: closeModal,
          label: t('actions.cancel'),
          variant: 'outline',
        }}
        className="p-0"
      />,
      { className: 'max-w-md' }
    );
  };

  const tableLoading = isLoading || isFetching || deleteMutation.isLoading;

  return (
    <div className="w-full rounded-lg bg-gray-50 transition-all duration-200 ease-in-out">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100"
            >
              <div className="flex items-center gap-3">
                <h2>{t('title')}</h2>
                {(applications?.length ?? 0) > 0 && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    {statsSummary.approved}/{statsSummary.total}
                  </span>
                )}
              </div>
              <PiCaretUpBold
                className={cn(
                  'h-5 w-5 text-gray-700 transition-transform',
                  open && 'rotate-180 transform'
                )}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key="license-applications-content"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <Disclosure.Panel
                    className="rounded-lg px-5 py-5 text-sm text-gray-500"
                    static
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center py-10">
                        <LoadingSpinner />
                      </div>
                    ) : (
                      <>
                        {/* Expiry Warning Banner */}
                        {applications && applications.length > 0 && (
                          <LicenseApplicationExpiryBanner
                            applications={applications}
                            hasCompletedTraining={hasCompletedTraining}
                            className="mb-4"
                          />
                        )}

                        {/* Stats Cards */}
                        <LicenseApplicationStats
                          applications={applications || []}
                          isLoading={tableLoading}
                        />

                        {/* Table */}
                        {applications && applications.length > 0 ? (
                          <LicenseApplicationTable
                            variant="classic"
                            data={applications}
                            getColumns={getLicenseApplicationColumns}
                            onEditItem={handleEdit}
                            onDeleteItem={handleDelete}
                            isLoading={tableLoading}
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 py-10 text-center">
                            <p className="text-gray-600">
                              {t('messages.noApplications')}
                            </p>
                            <p className="mt-1 text-sm text-gray-400">
                              {t('messages.noApplicationsDescription')}
                            </p>
                          </div>
                        )}
                      </>
                    )}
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

export default LicenseApplications;
