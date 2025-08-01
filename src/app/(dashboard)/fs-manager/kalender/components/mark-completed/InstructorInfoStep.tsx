import React, { useEffect, useState } from 'react';
import { Button, Input } from 'rizzui';
import QuillEditor from '@/components/ui/quill-editor';

interface InstructorInfoStepProps {
  initialValues?: { instructor_notes: string; mileage: string };
  onNext: (info: { instructor_notes: string; mileage: string }) => void;
  onCancel: () => void;
}

const InstructorInfoStep: React.FC<InstructorInfoStepProps> = ({
  initialValues,
  onNext,
  onCancel,
}) => {
  const [notes, setNotes] = useState(initialValues?.instructor_notes || '');
  const [mileage, setMileage] = useState(initialValues?.mileage || '');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setNotes(initialValues?.instructor_notes || '');
    setMileage(initialValues?.mileage || '');
  }, [initialValues]);

  const handleMileageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMileage(e.target.value);
    if (error) setError(null);
  };

  const handleNotesChange = (val: string) => {
    setNotes(val);
    if (error) setError(null);
  };

  const handleNext = () => {
    if (!mileage || isNaN(Number(mileage)) || Number(mileage) <= 0) {
      setError(
        'Bitte gib den aktueller Kilometerstand des Fahrzeugs an (Pflichtfeld, > 0).'
      );
      return;
    }
    setError(null);
    onNext({ instructor_notes: notes, mileage });
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <h3 className="mb-3 text-center text-lg font-semibold">
        Fahrdaten & Notizen
      </h3>
      <Input
        label="Aktueller Kilometerstand des Fahrzeugs *"
        value={mileage}
        onChange={handleMileageChange}
        type="number"
        min={0}
        required
      />
      <QuillEditor
        label="Notizen des Fahrlehrers (optional)"
        value={notes}
        onChange={handleNotesChange}
        className="[&_.ql-editor]:min-h-[100px]"
        error={error || ''}
      />
      <div className="mt-2 flex w-full justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          Abbrechen
        </Button>
        <Button
          color="primary"
          onClick={handleNext}
          disabled={!mileage || isNaN(Number(mileage)) || Number(mileage) <= 0}
        >
          Weiter
        </Button>
      </div>
    </div>
  );
};

export default InstructorInfoStep;
