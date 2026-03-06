'use client';

import React, { useMemo } from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { AnimatePresence, motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations, useLocale } from 'next-intl';
import toast from 'react-hot-toast';
import {
  leaveRequestApiHelper,
  type LeaveRequest,
} from '@/data/api/helper/fahrschule/leave-request';
import { useAuth } from '@/hooks/use-auth';
import { useMedia } from '@/hooks/use-media';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { getColumns } from './tables/columns';
import LeaveRequestsTable from './tables/leave-requests-table';
import ViewLeaveRequestModal from './view-modal';
import ConfirmActionModal from '@/app/(dashboard)/fs-manager/leave-requests/confirm-action-modal';

const LEAVE_REQUESTS_WIDGET_KEY = 'instructor-leave-requests';

interface LeaveRequestsWidgetProps {
  instructorId: string;
}

const LeaveRequests: React.FC<LeaveRequestsWidgetProps> = ({
  instructorId,
}) => {
  const isMedium = useMedia('(max-width: 1200px)', false);
  const t = useTranslations('leaveRequests');
  const locale = useLocale() as 'de' | 'en';
  const queryClient = useQueryClient();
  const { can } = useAuth();
  const canApprove = can.approveLeaveRequests();
  const { openModal, closeModal } = useStackedModal();
  const { isOpen, toggleDisclosure } = useDisclosureState(
    'instructor-detail-view',
    'leave-requests',
    true
  );

  // Fetch leave requests for this instructor
  const { data, isLoading } = useQuery({
    queryKey: [LEAVE_REQUESTS_WIDGET_KEY, instructorId],
    queryFn: () =>
      leaveRequestApiHelper.getAll({
        instructor_id: instructorId,
        page: 1,
        pageSize: 1000,
      }),
    enabled: !!instructorId,
  });

  const leaveRequests = useMemo(
    () => data?.data?.data ?? [],
    [data]
  );

  // Approve mutation
  const approveMutation = useMutation({
    mutationFn: async ({
      id,
      notes,
    }: {
      id: string;
      notes?: string;
    }) => leaveRequestApiHelper.approve(id, { reviewer_notes: notes }),
    onSuccess: (response) => {
      toast.success(
        response.data.message || t('toast.approveSuccess', { instructorName: '' })
      );
      queryClient.invalidateQueries({
        queryKey: [LEAVE_REQUESTS_WIDGET_KEY, instructorId],
      });
      closeModal();
    },
    onError: () => {
      toast.error(t('toast.approveError'));
    },
  });

  // Reject mutation
  const rejectMutation = useMutation({
    mutationFn: async ({
      id,
      notes,
    }: {
      id: string;
      notes?: string;
    }) => leaveRequestApiHelper.reject(id, { reviewer_notes: notes }),
    onSuccess: (response) => {
      toast.success(
        response.data.message || t('toast.rejectSuccess', { instructorName: '' })
      );
      queryClient.invalidateQueries({
        queryKey: [LEAVE_REQUESTS_WIDGET_KEY, instructorId],
      });
      closeModal();
    },
    onError: () => {
      toast.error(t('toast.rejectError'));
    },
  });

  // Handlers
  function handleView(request: LeaveRequest) {
    openModal(
      <ViewLeaveRequestModal
        request={request}
        onClose={closeModal}
        t={t}
        locale={locale}
      />,
      { size: 'md' }
    );
  }

  function handleApprove(request: LeaveRequest) {
    openModal(
      <ConfirmActionModal
        request={request}
        actionType="approve"
        onConfirm={(notes) =>
          approveMutation.mutate({ id: request.id, notes })
        }
        onCancel={closeModal}
        t={t}
      />,
      { size: 'md' }
    );
  }

  function handleReject(request: LeaveRequest) {
    openModal(
      <ConfirmActionModal
        request={request}
        actionType="reject"
        onConfirm={(notes) =>
          rejectMutation.mutate({ id: request.id, notes })
        }
        onCancel={closeModal}
        t={t}
      />,
      { size: 'md' }
    );
  }

  const columns = useMemo(
    () =>
      getColumns({
        onView: handleView,
        onApprove: canApprove ? handleApprove : undefined,
        onReject: canApprove ? handleReject : undefined,
        canApprove,
        t,
        locale,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canApprove, t, locale]
  );

  return (
    <div className="w-full rounded-lg bg-gray-100 transition-all duration-200 ease-in-out dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800"
            >
              <h2>{t('widget.title')}</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key="leave-requests"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 500 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <Disclosure.Panel
                    className="w-full rounded-lg px-5 py-5 text-sm text-gray-500"
                    static
                  >
                    <LeaveRequestsTable
                      variant="classic"
                      data={leaveRequests}
                      columns={columns}
                      isLoading={isLoading}
                      scroll={{ x: isMedium ? 1000 : 0, y: 400 }}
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

export default LeaveRequests;
