'use client';

import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { LiaTimesSolid } from 'react-icons/lia';
import {
  TStudentExam,
  ExamResult,
  ExamType,
  UpdateStudentExamBody,
} from '@/types/student-exam';
import { useUpdateStudentExam } from '@/hooks/api/use-student-exams';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { Input, Textarea } from 'rizzui';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { Language } from '@/lib/i18n-constants';
import { useLocale } from 'next-intl';

import { DatePicker } from '@/components/ui/datepicker';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

// Validation schema
const examResultSchema = z.object({
  result: z.nativeEnum(ExamResult).nullable().optional(),
  actual_date: z.date().nullable().optional(),
  examiner_name: z.string().max(100).optional(),
  notes: z.string().max(500).optional(),
  fee_paid: z.boolean().optional(),
});

type ExamResultFormData = z.infer<typeof examResultSchema>;

interface ExamResultModalProps {
  exam: TStudentExam;
  studentId: string;
  closeModal: () => void;
}

export default function ExamResultModal({
  exam,
  studentId,
  closeModal,
}: ExamResultModalProps) {
  const locale = useLocale() as Language;
  const updateExamMutation = useUpdateStudentExam();

  // Locale-based labels
  const labels = {
    recordResult:
      locale === 'de' ? 'Prüfungsergebnis eintragen' : 'Record Exam Result',
    recordResultDescription:
      locale === 'de'
        ? 'Tragen Sie das Ergebnis der Prüfung ein'
        : 'Enter the result of the exam',
    exam: locale === 'de' ? 'Prüfung' : 'Exam',
    class: locale === 'de' ? 'Klasse' : 'Class',
    date: locale === 'de' ? 'Datum' : 'Date',
    location: locale === 'de' ? 'Prüfungsort' : 'Location',
    result: locale === 'de' ? 'Ergebnis' : 'Result',
    actualDate: locale === 'de' ? 'Tatsächliches Datum' : 'Actual Date',
    examinerName: locale === 'de' ? 'Prüfer Name' : 'Examiner Name',
    notes: locale === 'de' ? 'Anmerkungen' : 'Notes',
    cancel: locale === 'de' ? 'Abbrechen' : 'Cancel',
    save: locale === 'de' ? 'Speichern' : 'Save',
    selectResult: locale === 'de' ? 'Ergebnis wählen' : 'Select result',
    selectDate: locale === 'de' ? 'Datum wählen' : 'Select date',
    enterExaminerName:
      locale === 'de' ? 'Prüfer Name eingeben' : 'Enter examiner name',
    addNotes: locale === 'de' ? 'Anmerkungen hinzufügen...' : 'Add notes...',
    attempt: locale === 'de' ? 'Versuch' : 'Attempt',
    theory: locale === 'de' ? 'Theorie' : 'Theory',
    practical: locale === 'de' ? 'Praxis' : 'Practical',
    passed: locale === 'de' ? 'Bestanden' : 'Passed',
    failed: locale === 'de' ? 'Nicht bestanden' : 'Failed',
    cancelled: locale === 'de' ? 'Abgesagt' : 'Cancelled',
    noShow: locale === 'de' ? 'Nicht erschienen' : 'No Show',
  };

  const methods = useForm<ExamResultFormData>({
    resolver: zodResolver(examResultSchema),
    defaultValues: {
      result: exam.result ?? undefined,
      actual_date: exam.actual_date ? parseISO(exam.actual_date) : null,
      examiner_name: exam.examiner_name ?? '',
      notes: exam.notes ?? '',
      fee_paid: exam.fee_paid ?? false,
    },
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = methods;

  const resultOptions = [
    { name: labels.passed, value: ExamResult.PASSED },
    { name: labels.failed, value: ExamResult.FAILED },
    { name: labels.cancelled, value: ExamResult.CANCELLED },
    { name: labels.noShow, value: ExamResult.NO_SHOW },
  ];

  const onSubmit = async (data: ExamResultFormData) => {
    const payload: UpdateStudentExamBody = {};

    if (data.result !== undefined) {
      payload.result = data.result ?? undefined;
    }
    if (data.actual_date) {
      payload.actual_date = data.actual_date.toISOString();
    }
    if (data.examiner_name) {
      payload.examiner_name = data.examiner_name;
    }
    if (data.notes) {
      payload.notes = data.notes;
    }
    if (data.fee_paid !== undefined) {
      payload.fee_paid = data.fee_paid;
    }

    await updateExamMutation.mutateAsync({
      studentId,
      examId: exam.id,
      data: payload,
    });

    closeModal();
  };

  const isTheory = exam.exam_type === ExamType.THEORY;
  const dateLocale = locale === 'de' ? de : undefined;

  return (
    <div className="flex h-fit w-full flex-col items-center justify-start gap-2 rounded-2xl">
      {/* Header */}
      <div className="flex w-full items-center justify-between border-b border-gray-200 pb-6">
        <div>
          <h3 className="text-lg font-semibold">{labels.recordResult}</h3>
          <p className="text-sm text-gray-500">
            {labels.recordResultDescription}
          </p>
        </div>
        <Button
          className="text-gray-900"
          variant="text"
          onClick={closeModal}
          aria-label="Close modal"
        >
          <LiaTimesSolid className="h-6 w-6 cursor-pointer" />
        </Button>
      </div>

      {/* Exam Info Summary */}
      <div className="w-full rounded-lg border-b border-gray-200 bg-gray-100 px-5 py-4 dark:bg-gray-50">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">{labels.exam}:</span>
            <div className="mt-1 flex items-center gap-1.5">
              <span>{isTheory ? '📝' : '🚗'}</span>
              <Text className="font-medium">
                {isTheory ? labels.theory : labels.practical}
              </Text>
            </div>
          </div>
          <div>
            <span className="text-gray-500">{labels.class}:</span>
            <div className="mt-1">
              <Text className="font-medium">{exam.class?.name || '—'}</Text>
              {exam.attempt_number > 1 && (
                <Badge className="ml-2" color="warning" size="sm">
                  {exam.attempt_number}. {labels.attempt}
                </Badge>
              )}
            </div>
          </div>
          <div>
            <span className="text-gray-500">{labels.date}:</span>
            <Text className="mt-1 font-medium">
              {format(parseISO(exam.scheduled_date), 'd. MMMM yyyy, HH:mm', {
                locale: dateLocale,
              })}{' '}
              {locale === 'de' ? 'Uhr' : ''}
            </Text>
          </div>
          <div>
            <span className="text-gray-500">{labels.location}:</span>
            <Text className="mt-1 font-medium">
              {exam.test_planner?.test_center?.name ||
                exam.exam_location ||
                '—'}
            </Text>
          </div>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex w-full flex-col gap-4 pt-6"
      >
        {/* Result */}
        <Controller
          name="result"
          control={control}
          render={({ field: { onChange, value } }) => (
            <SelectDropdown
              returnType="string"
              name="result"
              options={resultOptions}
              value={value ?? ''}
              onChange={onChange}
              label={labels.result}
              selectedKeys={value ?? ''}
              errorMessage={errors?.result?.message as string}
              className="w-full"
              placeholder={labels.selectResult}
            />
          )}
        />

        {/* Actual Date */}
        <Controller
          name="actual_date"
          control={control}
          render={({ field: { onChange, value } }) => (
            <DatePicker
              selected={value}
              onChange={onChange}
              showTimeSelect
              dateFormat="dd.MM.yyyy HH:mm"
              placeholderText={labels.selectDate}
              inputProps={{
                label: labels.actualDate,
                error: errors?.actual_date?.message as string,
              }}
            />
          )}
        />

        {/* Examiner Name */}
        <Controller
          name="examiner_name"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              label={labels.examinerName}
              placeholder={labels.enterExaminerName}
              error={errors?.examiner_name?.message}
            />
          )}
        />

        {/* Notes */}
        <Controller
          name="notes"
          control={control}
          render={({ field }) => (
            <Textarea
              {...field}
              label={labels.notes}
              placeholder={labels.addNotes}
              error={errors?.notes?.message}
              rows={3}
            />
          )}
        />

        {/* Footer */}
        <div className="mt-4 flex items-center justify-end gap-4 border-t border-gray-200 pt-4">
          <Button variant="outline" onClick={closeModal}>
            {labels.cancel}
          </Button>
          <Button
            type="submit"
            variant="solid"
            color="primary"
            isLoading={isSubmitting || updateExamMutation.isPending}
          >
            {labels.save}
          </Button>
        </div>
      </form>
    </div>
  );
}
