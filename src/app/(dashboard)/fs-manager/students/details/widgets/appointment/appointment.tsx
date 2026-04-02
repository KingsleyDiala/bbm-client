import React, { useCallback } from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import AppointmentsTable from './tables/appointment-table';
import { getColumns } from './tables/columns';
import { AnimatePresence, motion } from 'framer-motion';
import { TStudent, TTrainingAppointment } from 'store/fs-manager/types';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import useTrainingCourseStore from 'store/fs-manager/course-planner';
import { useQuery } from '@tanstack/react-query';
import courseApi from '@/data/api/fs-manager/kursplanner-api';
import { TClass } from '@/data/api/helper/fahrschule/class';
import { QUERY_KEYS } from '@/config/query-config';
import { useTranslations } from 'next-intl';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import dynamic from 'next/dynamic';
import { ExcuseLetterAppointmentType } from '@/types/excuse-letters';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import toast from 'react-hot-toast';
import { stripeRefundApi } from '@/data/api/helper/stripe/stripe-refund';

// Dynamically import ExcuseLetterModal
const ExcuseLetterModal = dynamic(() => import('../../excuse-letter-modal'), {
  ssr: false,
});

// Dynamically import AppointmentAdkRatingsModal
const AppointmentAdkRatingsModal = dynamic(
  () => import('@/app/shared/appointment-adk-ratings-modal'),
  { ssr: false }
);

// Dynamically import StripeRefundModal
const StripeRefundModal = dynamic(
  () => import('@/app/shared/stripe-refund-modal'),
  { ssr: false }
);

const Appointment: React.FC<{ student?: TStudent }> = (props) => {
  const coursesStore = useTrainingCourseStore();
  const t = useTranslations('dashboard');
  const { t: commonT } = useCommonTranslation();
  const { openModal, closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();

  const disclosureName = 'appointment';
  const localStorageKey = 'student-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName
  );

  // Handler for generating excuse letter from appointment row
  const handleGenerateExcuseLetter = useCallback(
    (appointment: TTrainingAppointment) => {
      if (!props.student) return;

      // Determine appointment type - lessons from course planner are theory lessons
      const isLesson = appointment.type === t('training.theoryLesson');
      const appointmentType: ExcuseLetterAppointmentType = isLesson
        ? 'lesson'
        : 'training_appointment';

      openModal(
        <ExcuseLetterModal
          student={props.student}
          closeModal={closeModal}
          preSelectedAppointment={{
            id: appointment.id,
            type: appointmentType,
          }}
        />,
        { size: '2xl' }
      );
    },
    [props.student, openModal, closeModal, t]
  );

  const handleViewAdkRatings = useCallback(
    (appointment: TTrainingAppointment) => {
      openModal(
        <AppointmentAdkRatingsModal
          appointmentId={appointment.id}
          onClose={closeModal}
        />,
        { size: 'lg' }
      );
    },
    [openModal, closeModal]
  );

  const handleRefundPayment = useCallback(
    async (appointment: TTrainingAppointment) => {
      try {
        // Fetch payment intent details for this appointment
        const response =
          await stripeRefundApi.getAppointmentPaymentStatus(appointment.id);
        const paymentStatus = response.data.data;

        if (
          !paymentStatus.isPaid ||
          !paymentStatus.id ||
          !paymentStatus.paymentIntentId
        ) {
          toast.error(
            commonT('table.appointments.refundPaymentNotFound')
          );
          return;
        }

        const studentName = props.student
          ? `${props.student.first_name} ${props.student.last_name}`
          : undefined;

        openModal(
          <StripeRefundModal
            paymentIntentId={paymentStatus.id}
            stripePaymentIntentId={paymentStatus.paymentIntentId}
            amount={paymentStatus.amount ?? 0}
            paidAt={paymentStatus.paidAt ?? undefined}
            studentName={studentName}
            onClose={closeModal}
          />,
          { size: 'lg' }
        );
      } catch {
        toast.error(
          commonT('table.appointments.refundPaymentError')
        );
      }
    },
    [openModal, closeModal, commonT, props.student]
  );

  const courseQuery = useQuery({
    queryKey: [QUERY_KEYS.COURSES],
    queryFn: () => courseApi.getAll(),
  });

  // Handle success (v5 pattern)
  React.useEffect(() => {
    if (courseQuery.data) {
      coursesStore.setCourses(courseQuery.data.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseQuery.data]);

  // Handle error (v5 pattern)
  React.useEffect(() => {
    if (courseQuery.error) {
      showError(t('studentWidgets.appointments.loadingError'), {
        title: commonT('error'),
      });
    }
  }, [courseQuery.error, t, showError, commonT]);

  const appointments = React.useMemo(() => {
    const lessons = coursesStore.courses
      .filter((course) =>
        course.students.some((student) => student.id === props.student?.id)
      )
      .flatMap((course) => course.lessons)
      .filter((lesson) =>
        lesson.students.some((student) => student.id === props.student?.id)
      );

    const appointments = props.student?.appointments
      ? props.student.appointments
      : [];

    // Map lessons into appointments
    const lessonAppointments: Omit<
      TTrainingAppointment & { classes: TClass[] },
      'test_info' | 'email_invoice' | 'product' | 'payments' | 'type'
    >[] = lessons.map((lesson) => ({
      start: lesson.start,
      end: lesson.end,
      type: t('training.theoryLesson'),
      units: lesson.chapters.length.toString(),
      instructor: lesson.instructor,
      status: lesson.status,
      archived_at: lesson.archived_at,
      deleted_at: lesson.deleted_at,
      updated_at: lesson.updated_at,
      student: lesson.students.find(
        (x) => x.id === props.student?.id
      ) as TStudent,
      id: lesson.id,
      class_names: lesson.training_course.classes.map((x) => x.name).join(', '),
      classes: lesson.training_course.classes,
      student_id: props.student?.id as string,
    }));

    // Combine, deduplicate, and sort by start
    const allAppointments = [...appointments, ...lessonAppointments];
    const seenIds = new Set<string>();
    return allAppointments
      .filter((item) => {
        if (seenIds.has(item.id)) {
          return false;
        }
        seenIds.add(item.id);
        return true;
      })
      .sort(
        (a, b) => new Date(b.start).getTime() - new Date(a.start).getTime()
      ) as any;
  }, [props.student, coursesStore.courses]);

  // Create a wrapper function for getColumns that includes the common translation
  const getColumnsWithTranslation = (props: any) => {
    return getColumns({
      ...props,
      t: commonT,
    });
  };

  return (
    <div className="w-full rounded-lg bg-gray-100 transition-all duration-200 ease-in-out dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-100 dark:text-gray-800"
            >
              <h2>{commonT('forms.labels.appointments')}</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key={'personal-info'}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 498 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <Disclosure.Panel
                    className=" w-full rounded-lg px-5 py-7 text-sm text-gray-500"
                    static
                  >
                    <AppointmentsTable
                      student={props.student}
                      isLoading={courseQuery.isLoading}
                      variant="classic"
                      title={t('studentWidgets.appointments.listTitle')}
                      data={appointments}
                      // @ts-ignore
                      getColumns={getColumnsWithTranslation}
                      onGenerateExcuseLetter={handleGenerateExcuseLetter}
                      onViewAdkRatings={handleViewAdkRatings}
                      onRefundPayment={handleRefundPayment}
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

export default Appointment;
