'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Title, Text } from '@/components/ui/text';
import { Button, Input, Loader } from 'rizzui';
import { TStudent } from 'store/fs-manager/types';
import { PiFileText, PiCalendarCheck, PiClock, PiUser } from 'react-icons/pi';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useCommonTranslation } from '@/hooks/use-translation';
import excuseLettersApi from '@/data/api/fs-manager/excuse-letters-api';
import { format, isFuture } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { useLocale } from 'next-intl';
import cn from '@/utils/class-names';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import ExcuseLetterPreviewModal from './excuse-letter-preview-modal';
import type {
  TExcuseLetterTrainingAppointment,
  TExcuseLetterLesson,
  ExcuseLetterAppointmentType,
} from '@/types/excuse-letters';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface ExcuseLetterModalProps {
  student: TStudent;
  onClose?: VoidFunction;
  closeModal?: VoidFunction;
  preSelectedAppointment?: {
    id: string;
    type: ExcuseLetterAppointmentType;
  };
}

type SelectedAppointment = {
  type: ExcuseLetterAppointmentType;
  id: string;
  data: TExcuseLetterTrainingAppointment | TExcuseLetterLesson;
};

const ExcuseLetterModal = ({
  student,
  onClose,
  closeModal,
  preSelectedAppointment,
}: ExcuseLetterModalProps): JSX.Element => {
  // Support both onClose and closeModal props
  const handleClose = onClose || closeModal || (() => {});
  const { t: tCommon } = useCommonTranslation();
  const { showError } = useFeedbackModal();
  const locale = useLocale();
  const dateLocale = locale === 'de' ? de : enUS;
  const branchId = student.branch_id;
  const { openModal: openStackedModal, closeModal: closeStackedModal } =
    useStackedModal();

  const [selectedAppointment, setSelectedAppointment] =
    useState<SelectedAppointment | null>(null);
  const [recipient, setRecipient] = useState('');
  // Set initial tab based on pre-selected appointment type
  const [activeTab, setActiveTab] = useState<'training' | 'lessons'>(
    preSelectedAppointment?.type === 'lesson' ? 'lessons' : 'training'
  );

  // Ref for the scrollable container and tracking if we've scrolled
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const hasScrolledToSelected = useRef(false);

  // Scroll to selected appointment when it's pre-selected
  const scrollToSelectedAppointment = useCallback(() => {
    if (!preSelectedAppointment || hasScrolledToSelected.current) return;

    const container = scrollContainerRef.current;
    if (!container) return;

    // Find the selected appointment button by data attribute
    const selectedElement = container.querySelector(
      `[data-appointment-id="${preSelectedAppointment.id}"]`
    ) as HTMLElement;

    if (selectedElement) {
      // Scroll the element into view with some padding
      selectedElement.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      hasScrolledToSelected.current = true;
    }
  }, [preSelectedAppointment]);

  // Fetch available appointments
  const {
    data: appointmentsData,
    isLoading: isLoadingAppointments,
    error: appointmentsError,
  } = useQuery({
    queryKey: ['excuse-letter-appointments', student.id, branchId],
    queryFn: async () => {
      if (!branchId) throw new Error('No branch selected');
      const response = await excuseLettersApi.getAppointments(
        student.id,
        branchId
      );
      return response.data.data;
    },
    enabled: !!student.id && !!branchId,
  });

  // Handle pre-selection when appointments data loads
  useEffect(() => {
    if (!appointmentsData || !preSelectedAppointment) return;

    const { id, type } = preSelectedAppointment;

    if (type === 'training_appointment') {
      const appointment = appointmentsData.trainingAppointments.find(
        (apt) => apt.id === id
      );
      if (appointment) {
        setSelectedAppointment({ type, id, data: appointment });
      }
    } else if (type === 'lesson') {
      const lesson = appointmentsData.lessons.find((l) => l.id === id);
      if (lesson) {
        setSelectedAppointment({ type, id, data: lesson });
      }
    }

    // Scroll to selected appointment after a small delay to ensure DOM is rendered
    setTimeout(() => {
      scrollToSelectedAppointment();
    }, 100);
  }, [appointmentsData, preSelectedAppointment, scrollToSelectedAppointment]);

  // Generate preview mutation - opens preview modal
  const generateMutation = useMutation({
    mutationFn: async () => {
      if (!selectedAppointment || !branchId) {
        throw new Error('No appointment selected');
      }

      const params = {
        appointmentType: selectedAppointment.type,
        appointmentId: selectedAppointment.id,
        recipient: recipient || undefined,
        branchId: branchId,
      };

      const response = await excuseLettersApi.previewPDF(student.id, params);
      return { previewData: response.data.data, params };
    },
    onSuccess: ({ previewData, params }) => {
      // Open preview modal with the generated PDF
      openStackedModal(
        <ExcuseLetterPreviewModal
          studentId={student.id}
          studentName={`${student.first_name} ${student.last_name}`}
          studentEmail={student.email}
          params={params}
          previewData={previewData}
          closeModal={closeStackedModal}
        />,
        {
          className: 'max-w-[1400px]',
        }
      );
    },
    onError: (err: any) => {
      showError(
        err?.response?.data?.message ||
          err?.message ||
          tCommon('excuseLetter.error'),
        { title: tCommon('error') }
      );
    },
  });

  const handleGenerate = () => {
    if (!selectedAppointment) {
      showError(tCommon('excuseLetter.selectAppointmentFirst'), {
        title: tCommon('error'),
      });
      return;
    }
    generateMutation.mutate();
  };

  const formatAppointmentDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return format(date, 'dd.MM.yyyy', { locale: dateLocale });
  };

  const formatAppointmentTime = (start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    return `${format(startDate, 'HH:mm', { locale: dateLocale })} - ${format(
      endDate,
      'HH:mm',
      { locale: dateLocale }
    )}`;
  };

  const trainingAppointments = appointmentsData?.trainingAppointments || [];
  const lessons = appointmentsData?.lessons || [];

  const hasAppointments = trainingAppointments.length > 0 || lessons.length > 0;

  // Memoize appointment card rendering
  const renderAppointmentCard = useCallback(
    (
      appointment: TExcuseLetterTrainingAppointment | TExcuseLetterLesson,
      type: ExcuseLetterAppointmentType
    ) => {
      const isSelected =
        selectedAppointment?.id === appointment.id &&
        selectedAppointment?.type === type;
      const appointmentDate = new Date(appointment.start);
      const isFutureAppointment = isFuture(appointmentDate);

      return (
        <button
          key={`${type}-${appointment.id}`}
          type="button"
          data-appointment-id={appointment.id}
          onClick={() =>
            setSelectedAppointment({
              type,
              id: appointment.id,
              data: appointment,
            })
          }
          className={cn(
            'w-full rounded-lg border p-3 text-left transition-all',
            isSelected
              ? 'border-primary bg-primary/5 ring-1 ring-primary'
              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-900">
                  {appointment.typeLabel}
                </span>
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-xs',
                    isFutureAppointment
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-600'
                  )}
                >
                  {isFutureAppointment
                    ? tCommon('excuseLetter.futureAppointment')
                    : tCommon('excuseLetter.pastAppointment')}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-gray-600">
                <span className="flex items-center gap-1">
                  <PiCalendarCheck className="h-4 w-4" />
                  {formatAppointmentDate(appointment.start)}
                </span>
                <span className="flex items-center gap-1">
                  <PiClock className="h-4 w-4" />
                  {formatAppointmentTime(appointment.start, appointment.end)}
                </span>
                {appointment.instructorName && (
                  <span className="flex items-center gap-1">
                    <PiUser className="h-4 w-4" />
                    {appointment.instructorName}
                  </span>
                )}
              </div>
              {'courseName' in appointment && appointment.courseName && (
                <div className="mt-1 text-sm text-gray-500">
                  {tCommon('excuseLetter.course')}: {appointment.courseName}
                </div>
              )}
            </div>
            {isSelected && (
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-gray-0">
                <svg
                  className="h-3 w-3"
                  fill="currentColor"
                  viewBox="0 0 12 12"
                >
                  <path d="M10.28 2.28L4 8.56l-2.28-2.28a.75.75 0 10-1.06 1.06l2.81 2.81a.75.75 0 001.06 0l6.84-6.84a.75.75 0 00-1.06-1.06z" />
                </svg>
              </div>
            )}
          </div>
        </button>
      );
    },
    [selectedAppointment, tCommon, dateLocale]
  );

  return (
    <div className="m-auto w-full max-w-2xl p-1">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
          <PiFileText className="h-6 w-6 text-primary" />
        </div>
        <div>
          <Title as="h3" className="text-lg">
            {tCommon('excuseLetter.title')}
          </Title>
          <Text className="text-sm text-gray-500">
            {student.first_name} {student.last_name}
          </Text>
        </div>
      </div>

      <Text className="mb-4 text-gray-600">
        {tCommon('excuseLetter.description')}
      </Text>

      {/* Appointment Selection */}
      <div className="mb-6">
        <label className="mb-2 block text-sm font-medium text-gray-700">
          {tCommon('excuseLetter.selectAppointment')}
        </label>

        {isLoadingAppointments ? (
          <div className="flex items-center justify-center py-8">
            <Loader size="lg" />
          </div>
        ) : appointmentsError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center text-red-700">
            {tCommon('errors.loadFailed')}
          </div>
        ) : !hasAppointments ? (
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-6 text-center">
            <Text className="text-gray-600">
              {tCommon('excuseLetter.noAppointmentsDescription')}
            </Text>
          </div>
        ) : (
          <>
            {/* Tab Buttons */}
            <div className="mb-3 flex gap-2">
              <Button
                variant={activeTab === 'training' ? 'solid' : 'outline'}
                color={activeTab === 'training' ? 'primary' : 'DEFAULT'}
                onClick={() => setActiveTab('training')}
                className="flex-1"
              >
                {tCommon('excuseLetter.trainingAppointments')} (
                {trainingAppointments.length})
              </Button>
              <Button
                variant={activeTab === 'lessons' ? 'solid' : 'outline'}
                color={activeTab === 'lessons' ? 'primary' : 'DEFAULT'}
                onClick={() => setActiveTab('lessons')}
                className="flex-1"
              >
                {tCommon('excuseLetter.lessons')} ({lessons.length})
              </Button>
            </div>

            {/* Appointment List */}
            <div
              ref={scrollContainerRef}
              className="max-h-[50vh] space-y-2 overflow-y-auto rounded-lg border border-gray-200 p-2"
            >
              {activeTab === 'training' ? (
                trainingAppointments.length > 0 ? (
                  trainingAppointments.map((apt) =>
                    renderAppointmentCard(apt, 'training_appointment')
                  )
                ) : (
                  <div className="py-4 text-center text-sm text-gray-500">
                    {tCommon('excuseLetter.noAppointments')}
                  </div>
                )
              ) : lessons.length > 0 ? (
                lessons.map((lesson) => renderAppointmentCard(lesson, 'lesson'))
              ) : (
                <div className="py-4 text-center text-sm text-gray-500">
                  {tCommon('excuseLetter.noAppointments')}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Recipient Field */}
      <div className="mb-6">
        <Input
          label={tCommon('excuseLetter.recipient')}
          placeholder={tCommon('excuseLetter.recipientPlaceholder')}
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          helperText={tCommon('excuseLetter.recipientDescription')}
          color="primary"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          onClick={handleClose}
          disabled={generateMutation.isPending}
        >
          {tCommon('cancel')}
        </Button>
        <Button
          color="primary"
          onClick={handleGenerate}
          isLoading={generateMutation.isPending}
          disabled={generateMutation.isPending || !selectedAppointment}
        >
          {generateMutation.isPending
            ? tCommon('excuseLetter.generatingPreview')
            : tCommon('excuseLetter.showPreview')}
        </Button>
      </div>
    </div>
  );
};

export default ExcuseLetterModal;
