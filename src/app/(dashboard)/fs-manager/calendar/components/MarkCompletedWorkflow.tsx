import React, { useState } from 'react';
import SignatureStep from './mark-completed/SignatureStep';
import InstructorInfoStep from './mark-completed/InstructorInfoStep';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { trainingAppointmentsApi } from '@/data/api/fs-manager/training-appointments';
import useEventCalendar from '@/hooks/use-event-calendar';
import { TrainingAppointmentStatus } from 'store/fs-manager/types';
import { createCalendarEvent } from '@/utils/calendar/createCalendarEvent';
import { base64ToFile } from '@/utils/base64ToFile';
import { CalendarEvent } from '@/types';
import { useAlert } from '@/hooks/use-alert';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useCommonTranslation } from '@/hooks/use-translation';
import toast from 'react-hot-toast';

interface MarkCompletedWorkflowProps {
  appointment: CalendarEvent;
  onClose: () => void;
}

type WorkflowState = {
  info: { instructor_notes: string; mileage: string };
  signature: string;
};

const MarkCompletedWorkflow: React.FC<MarkCompletedWorkflowProps> = ({
  appointment,
  onClose,
}) => {
  const { events, updateEvent, setEvents } = useEventCalendar();
  const [currentAppointment, setCurrentAppointment] = useState(appointment);
  const [step, setStep] = useState<'info' | 'signature'>('info');
  const [state, setState] = useState<WorkflowState>({
    info: { instructor_notes: '', mileage: '' },
    signature: '',
  });
  const showAlert = useAlert();
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();
  const { t } = useCommonTranslation();

  // Sync appointment with global state
  React.useEffect(() => {
    const latest = events.find((e) => e.id === appointment.id);
    if (latest && latest.updated_at !== currentAppointment.updated_at) {
      setCurrentAppointment(latest);
    }
  }, [events, appointment, appointment.id]);

  const mutation = useMutation({
    mutationFn: (data: {
      signature: File;
      instructor_notes: string;
      mileage: string;
    }) =>
      trainingAppointmentsApi.updateDriveAppointment(
        currentAppointment.id as string,
        {
          status: TrainingAppointmentStatus.COMPLETED,
          signature: data.signature,
          instructor_notes: data.instructor_notes,
          vehicle_mileage: data.mileage,
        }
      ),
    onSuccess: async (response) => {
      if (response.data) {
        const updatedEvent = createCalendarEvent(response.data);
        const exists = events.some((e) => e.id === updatedEvent.id);
        if (exists) {
          updateEvent(updatedEvent);
        } else {
          setEvents([...events, updatedEvent]);
        }
        toast.success('Termin als abgeschlossen markiert!');
        if (currentAppointment.student?.id || currentAppointment.student_id) {
          await queryClient.invalidateQueries({
            queryKey: [
              'student',
              currentAppointment.student?.id || currentAppointment.student_id,
            ],
          });
        }
      }
      onClose();
    },
    onError: (error: any) => {
      if (error?.response?.status >= 400 && error?.response?.status < 500) {
        showAlert({
          title:
            error?.response?.status === 400
              ? t('appointments.invalidInput' as any)
              : t('appointments.actionNotPossible' as any),
          description:
            error?.response?.data?.message ||
            t('appointments.errorOccurred' as any),
          cancelButton: {
            label: t('dialogs.buttons.close'),
            onClick: onClose,
          },
        });
      } else {
        showError(t('appointments.completeError' as any), {
          title: t('error'),
        });
      }
    },
  });

  return (
    <div className="w-full">
      {step === 'info' && (
        <InstructorInfoStep
          initialValues={state.info}
          onNext={(infoData) => {
            setState((prev) => ({ ...prev, info: infoData }));
            setStep('signature');
          }}
          onCancel={onClose}
        />
      )}
      {step === 'signature' && (
        <SignatureStep
          isLoading={mutation.isPending}
          initialSignature={state.signature}
          onNext={(sig) => {
            // Validate signature is not empty
            if (!sig || sig === '') {
              showError(t('appointments.signatureRequired' as any), {
                title: t('error'),
              });
              return;
            }

            // Create a unique filename using appointment details
            const dateStr = currentAppointment.start
              ? new Date(currentAppointment.start)
                  .toISOString()
                  .replace(/[:.]/g, '-')
              : Date.now();
            const student = currentAppointment.student
              ? `${currentAppointment.student.first_name}_${currentAppointment.student.last_name}`
              : 'student';
            const filename = `signature_${student}_${dateStr}_${currentAppointment.type}_${currentAppointment.id}.png`;

            try {
              const signatureFile = base64ToFile(sig, filename);

              // Verify the file was created properly
              if (!signatureFile || signatureFile.size === 0) {
                showError(t('appointments.signatureFileError' as any), {
                  title: t('error'),
                });
                return;
              }

              mutation.mutate({ signature: signatureFile, ...state.info });
            } catch (error) {
              showError(t('appointments.signatureProcessError' as any), {
                title: t('error'),
              });
              console.error('Signature file creation error:', error);
            }
          }}
          onCancel={() => setStep('info')}
        />
      )}
    </div>
  );
};

export default MarkCompletedWorkflow;
