import React, { useState } from 'react';
import SignatureStep from './mark-completed/SignatureStep';
import InstructorInfoStep from './mark-completed/InstructorInfoStep';
import { useMutation } from 'react-query';
import { trainingAppointmentsApi } from '@/data/api/fs-manager/training-appointments';
import toast from 'react-hot-toast';
import useEventCalendar from '@/hooks/use-event-calendar';
import { TrainingAppointmentStatus } from 'store/fs-manager/types';
import { createCalendarEvent } from '@/utils/calendar/createCalendarEvent';
import { base64ToFile } from '@/utils/base64ToFile';
import { CalendarEvent } from '@/types';

interface MarkCompletedWorkflowProps {
  appointment: CalendarEvent;
  onClose: () => void;
}

type WorkflowState = {
  info: { notes: string; mileage: string };
  signature: string;
};

const MarkCompletedWorkflow: React.FC<MarkCompletedWorkflowProps> = ({
  appointment,
  onClose,
}) => {
  const [step, setStep] = useState<'info' | 'signature'>('info');
  const [state, setState] = useState<WorkflowState>({
    info: { notes: '', mileage: '' },
    signature: '',
  });
  const { updateEvent } = useEventCalendar();

  const mutation = useMutation(
    (data: { signature: File; notes: string; mileage: string }) =>
      trainingAppointmentsApi.updateDriveAppointment(appointment.id as string, {
        status: TrainingAppointmentStatus.COMPLETED,
        signature: data.signature,
        notes: data.notes,
        mileage: data.mileage,
      }),
    {
      onSuccess: (response) => {
        response.data && updateEvent(createCalendarEvent(response.data));
        toast.success('Termin als abgeschlossen markiert!');
        onClose();
      },
      onError: () => {
        toast.error('Fehler beim Abschließen des Termins.');
      },
    }
  );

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
          initialSignature={state.signature}
          onNext={(sig) => {
            setState((prev) => ({ ...prev, signature: sig }));
            // Create a unique filename using appointment details
            const dateStr = appointment.start
              ? new Date(appointment.start).toISOString().replace(/[:.]/g, '-')
              : Date.now();
            const student = appointment.student
              ? `${appointment.student.first_name}_${appointment.student.last_name}`
              : 'student';
            const filename = `signature_${student}_${dateStr}_${appointment.type}_${appointment.id}.png`;
            const signatureFile = base64ToFile(sig, filename);
            return console.log(signatureFile);
            mutation.mutate({ signature: signatureFile, ...state.info });
          }}
          onCancel={() => setStep('info')}
        />
      )}
    </div>
  );
};

export default MarkCompletedWorkflow;
