'use client';

import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/datepicker';
import QuillEditor from '@/components/ui/quill-editor';
import MultiSelect from '@/components/ui/multi-select';
import { Alert } from '@/components/ui/alert';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import {
  TLesson,
  TLessonAttendance,
} from '@/data/api/helper/fahrschule/lesson';
import { TLessonTemplate } from '@/data/api/helper/fahrschule/lesson-template';
import { format, parseISO, addMinutes } from 'date-fns';
import { de } from 'date-fns/locale';
import { HiMiniInformationCircle } from 'react-icons/hi2';
import { Controller, FormProvider, UseFormReturn } from 'react-hook-form';
import { AddUpdateTrainingLessonInput } from '@/utils/validators/create-update-lesson.schema';
import React from 'react';
import toast from 'react-hot-toast';
import AlertComponent from '@/components/alert';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { AttendanceSection } from './components/attendance-section';

interface LessonFormModalContentProps {
  course: TTrainingCourse;
  lesson?: TLesson;
  methods: UseFormReturn<AddUpdateTrainingLessonInput>;
  instructorOptions: any[];
  studentOptions: any[];
  chapterOptions: any[];
  isLoadingChapters: boolean;
  templates: TLessonTemplate[];
  isLoadingTemplates: boolean;
  onSubmit: () => void;
  onCancel: () => void;
  t: (key: any) => string;
  onAttendanceUpdate?: (updatedAttendances: TLessonAttendance[]) => void;
}

export const LessonFormModalContent: React.FC<LessonFormModalContentProps> = ({
  course,
  lesson,
  methods,
  instructorOptions,
  studentOptions,
  chapterOptions,
  isLoadingChapters,
  templates,
  isLoadingTemplates,
  onSubmit,
  onCancel,
  t,
  onAttendanceUpdate,
}) => {
  const [selectedTemplateId, setSelectedTemplateId] = React.useState<
    string | undefined
  >();
  const [templateWarning, setTemplateWarning] = React.useState<{
    type: 'minor' | 'major';
    skippedCount: number;
    appliedCount: number;
    templateName: string;
  } | null>(null);
  const { openModal, closeModal } = useStackedModal();

  // Build template options
  const templateOptions = React.useMemo(() => {
    return templates.map((template) => ({
      name: template.name,
      value: template.id,
      id: template.id,
      description: `${template.duration_minutes} ${t(
        'lessonTemplates.minutes'
      )}${template.description ? ` - ${template.description}` : ''}`,
    }));
  }, [templates, t]);

  // Handle template selection
  const handleTemplateSelect = React.useCallback(
    (templateId: string | undefined) => {
      if (!templateId) {
        setSelectedTemplateId(undefined);
        setTemplateWarning(null);
        return;
      }

      const template = templates.find((t) => t.id === templateId);
      if (!template) return;

      setSelectedTemplateId(templateId);

      // Get course class IDs for validation
      const courseClassIds = course.classes?.map((c) => c.id) || [];

      // Smart chapter matching: Match template chapters with available course chapters
      // A chapter is valid if it belongs to ANY of the course's classes (many-to-many)
      const matchedChapterIds: string[] = [];
      const templateChapters = template.chapters || [];

      templateChapters.forEach((templateChapter) => {
        // Find matching chapter in available options by ID
        // The chapter is available if:
        // 1. It exists in chapterOptions (not already used in other lessons)
        // 2. It belongs to at least one of the course's classes
        const matchingOption = chapterOptions.find((opt) => {
          // Match by ID (chapters are now unique, no duplicates)
          if (opt.id === templateChapter.id) {
            // Verify the chapter belongs to at least one course class
            const optClassIds = opt.classIds || [];
            return optClassIds.some((classId: string) =>
              courseClassIds.includes(classId)
            );
          }
          return false;
        });

        if (matchingOption) {
          matchedChapterIds.push(matchingOption.id);
        }
      });

      const skippedCount = templateChapters.length - matchedChapterIds.length;
      const appliedCount = matchedChapterIds.length;

      // Get current start time or use current date/time
      const existingStart = methods.getValues('start');
      const currentStart = existingStart || new Date();

      // Calculate end time based on template duration
      const endTime = addMinutes(currentStart, template.duration_minutes);

      // Set start time if not already set
      if (!existingStart) {
        methods.setValue('start', currentStart, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }

      // Set end time
      methods.setValue('end', endTime, {
        shouldDirty: true,
        shouldValidate: true,
      });

      if (matchedChapterIds.length > 0) {
        methods.setValue('chapter_id', matchedChapterIds, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }

      if (template.instructor_id) {
        methods.setValue('instructor_id', template.instructor_id, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }

      if (template.description) {
        methods.setValue('description', template.description, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }

      // Determine notification strategy
      if (templateChapters.length === 0) {
        // Template has no chapters - just success
        toast.success(t('lessons.templateApplied'));
        setTemplateWarning(null);
      } else if (skippedCount === 0) {
        // All chapters available - simple success
        toast.success(t('lessons.templateApplied'));
        setTemplateWarning(null);
      } else if (appliedCount === 0) {
        // All chapters unavailable - show modal
        setTemplateWarning(null);
        openModal(
          <AlertComponent
            title={t('lessons.templateWarningTitle')}
            description={
              <div className="space-y-2">
                <p>{t('lessons.allChaptersUnavailable')}</p>
                <p className="text-sm text-gray-500">
                  {t('lessons.templatePartiallyApplied')}
                </p>
              </div>
            }
            cancelButton={{
              onClick: () => closeModal(),
              label: t('dialogs.buttons.ok'),
              variant: 'solid',
              color: 'primary',
            }}
          />,
          { size: 'lg' }
        );
      } else {
        // Some chapters skipped - show inline warning
        setTemplateWarning({
          type: skippedCount > appliedCount ? 'major' : 'minor',
          skippedCount,
          appliedCount,
          templateName: template.name,
        });
        toast.success(t('lessons.templateApplied'));
      }
    },
    [templates, methods, t, chapterOptions, openModal, closeModal]
  );

  return (
    <div className="flex max-h-[90vh] w-full flex-col">
      {/* Modal Header */}
      <div className="flex shrink-0 flex-row items-center justify-between gap-2 border-b border-default-200/50 pb-3">
        <h4 className="text-lg font-semibold">
          {lesson
            ? t('lessons.editTheoryLesson')
            : t('lessons.createTheoryLesson')}
        </h4>
        {lesson?.updated_at && (
          <p className="text-xs text-gray-500">
            {t('lessons.updatedAt')}:{' '}
            {format(
              parseISO((lesson?.updated_at as any) || lesson?.end),
              "dd.MMM yyyy 'um' HH:mm 'Uhr'",
              { locale: de }
            )}
          </p>
        )}
      </div>

      {/* Modal Body */}
      <div className="flex-1 overflow-y-auto py-4">
        <FormProvider {...methods}>
          <form
            autoComplete="none"
            autoSave="off"
            className="grid grid-cols-2 gap-6"
          >
            {/* Template Selector - Only show when creating new lesson */}
            {!lesson && (
              <div className="col-span-full">
                <MultiSelect
                  label={t('lessons.useTemplate')}
                  options={templateOptions}
                  value={selectedTemplateId ? [selectedTemplateId] : []}
                  onChange={(selected) =>
                    handleTemplateSelect(selected[0] as string | undefined)
                  }
                  searchable
                  clearable
                  placeholder={t('lessons.selectTemplate')}
                  isLoading={isLoadingTemplates}
                  dropdownClassName="!z-[100]"
                />

                {/* Show warning if some chapters were skipped */}
                {templateWarning && (
                  <Alert
                    color={
                      templateWarning.type === 'major' ? 'warning' : 'info'
                    }
                    className="mt-3"
                  >
                    <div className="flex items-start gap-2">
                      <HiMiniInformationCircle className="mt-0.5 h-5 w-5 shrink-0" />
                      <div className="flex-1">
                        <p className="font-medium">
                          {templateWarning.type === 'major'
                            ? t('lessons.templateMajorWarning')
                            : t('lessons.templateMinorWarning')}
                        </p>
                        <p className="mt-1 text-sm opacity-90">
                          {`${templateWarning.appliedCount} ${t('of')} ${
                            templateWarning.appliedCount +
                            templateWarning.skippedCount
                          } ${t('lessons.chapter')}${
                            templateWarning.appliedCount +
                              templateWarning.skippedCount >
                            1
                              ? 's'
                              : ''
                          } ${t('applied').toLowerCase()}.`}
                          {templateWarning.skippedCount > 0 &&
                            ` ${templateWarning.skippedCount} ${t(
                              'lessons.chaptersAlreadyCovered'
                            )}.`}
                        </p>
                      </div>
                    </div>
                  </Alert>
                )}
              </div>
            )}

            {lesson?.status === 'ABGESAGT' ? (
              <div className="col-span-full flex items-center gap-3">
                <HiMiniInformationCircle className="text-warning" size={30} />
                <p className="text-orange-dark dark:text-warning">
                  {t('lessons.cancelledNotice')}
                </p>
              </div>
            ) : (
              lesson?.prev_start &&
              lesson?.prev_end && (
                <div className="col-span-full flex items-center gap-3">
                  <HiMiniInformationCircle className="text-warning" size={40} />
                  <p className="text-orange-dark dark:text-warning">
                    {t('lessons.rescheduledNotice')}{' '}
                    <span>
                      {format(
                        parseISO((lesson?.prev_start as any) || lesson?.start),
                        "dd.MMM yyyy 'um' HH:mm 'Uhr'",
                        { locale: de }
                      )}
                    </span>{' '}
                    {t('lessons.until')}{' '}
                    <span>
                      {format(
                        parseISO((lesson?.prev_end as any) || lesson?.end),
                        "dd.MMM yyyy 'um' HH:mm 'Uhr'",
                        { locale: de }
                      )}
                    </span>
                  </p>
                </div>
              )
            )}

            <div className="col-span-full">
              <Controller
                name="date"
                control={methods.control}
                render={({ field: { value, onChange, onBlur } }) => (
                  <DatePicker
                    selected={value}
                    label={`${t('lessons.date')} *`}
                    onChange={onChange}
                    selectsStart
                    onBlur={onBlur}
                    showMonthDropdown
                    showYearDropdown
                    openToDate={
                      course.start_date
                        ? new Date(course.start_date)
                        : new Date()
                    }
                    minDate={
                      course.start_date
                        ? new Date(course.start_date)
                        : new Date()
                    }
                    maxDate={
                      course.end_date ? new Date(course.end_date) : undefined
                    }
                    placeholderText={t('lessons.selectDate')}
                    dateFormat="d MMMM, yyyy"
                    error={methods.formState.errors?.date?.message as string}
                  />
                )}
              />
            </div>

            <Controller
              name="start"
              control={methods.control}
              render={({ field: { value, onChange, onBlur } }) => {
                return (
                  <DatePicker
                    locale={'de'}
                    selected={value}
                    inputProps={{
                      label: `${t('lessons.from')} *`,
                    }}
                    placeholderText={t('lessons.selectTime')}
                    dateFormat="HH:mm 'Uhr'"
                    onChange={onChange}
                    timeIntervals={15}
                    onBlur={onBlur}
                    showTimeSelectOnly
                    showTimeSelect
                    error={methods.formState.errors.start?.message}
                    {...(course.start_date && {
                      minDate: parseISO(course.start_date),
                    })}
                    {...(methods.getValues('end') && {
                      maxDate: methods.getValues('end'),
                    })}
                  />
                );
              }}
            />

            <Controller
              name="end"
              control={methods.control}
              render={({ field: { value, onChange, onBlur } }) => {
                return (
                  <DatePicker
                    locale={'de'}
                    selected={value}
                    showTimeSelectOnly
                    showTimeSelect
                    timeIntervals={15}
                    inputProps={{ label: `${t('lessons.to')} *` }}
                    placeholderText={t('lessons.selectTime')}
                    dateFormat="HH:mm 'Uhr'"
                    onChange={onChange}
                    onBlur={onBlur}
                    error={methods.formState.errors.end?.message}
                    {...(course.end_date && {
                      maxDate: parseISO(course.end_date),
                    })}
                    {...(methods.getValues('start') && {
                      minDate: methods.getValues('start'),
                    })}
                  />
                );
              }}
            />

            <Controller
              name="instructor_id"
              control={methods.control}
              render={({ field: { value, onChange, onBlur } }) => {
                return (
                  <MultiSelect
                    className="col-span-full"
                    options={instructorOptions}
                    value={value ? [value] : []}
                    onChange={(selected) => onChange(selected[0] || null)}
                    onBlur={onBlur}
                    multiple={false}
                    clearable={true}
                    searchable={true}
                    label={`${t('lessons.instructor')} *`}
                    placeholder={t('lessons.selectInstructor')}
                    error={methods.formState.errors.instructor_id?.message}
                  />
                );
              }}
            />

            <Controller
              name="students_id"
              control={methods.control}
              render={({ field: { value, onChange, onBlur } }) => (
                <MultiSelect
                  className="col-span-full"
                  options={studentOptions}
                  value={Array.isArray(value) ? value : []}
                  onChange={onChange}
                  onBlur={onBlur}
                  multiple={true}
                  clearable={true}
                  searchable={true}
                  withCheckbox={true}
                  withChips={true}
                  label={t('lessons.participantsOptional')}
                  placeholder={t('lessons.selectParticipants')}
                  helperText={t('lessons.participantsNotice')}
                  emptyMessage={t('lessons.noSuitableStudent')}
                  error={methods.formState.errors.students_id?.message}
                />
              )}
            />

            <Controller
              name="chapter_id"
              control={methods.control}
              render={({ field: { value, onChange, onBlur } }) => (
                <MultiSelect
                  className="col-span-full"
                  options={chapterOptions}
                  value={Array.isArray(value) ? value : []}
                  onChange={onChange}
                  onBlur={onBlur}
                  multiple={true}
                  clearable={true}
                  searchable={true}
                  withCheckbox={true}
                  withChips={true}
                  label={`${t('lessons.chapter')} *`}
                  placeholder={
                    isLoadingChapters
                      ? t('loading')
                      : t('lessons.selectChapter')
                  }
                  disabled={isLoadingChapters}
                  error={methods.formState.errors.chapter_id?.message}
                />
              )}
            />

            <Controller
              name="description"
              render={({ field: { onChange, value, onBlur } }) => (
                <QuillEditor
                  onBlur={onBlur}
                  value={value}
                  defaultValue={value}
                  onChange={onChange}
                  label={t('lessons.additionalInfo')}
                  className="col-span-full [&_.ql-editor]:min-h-[100px]"
                  labelClassName="font-medium text-gray-700 dark:text-gray-600 mb-1.5"
                  error={methods.formState.errors.description?.message}
                />
              )}
            />

            {/* Attendance Section - Only shown when editing existing lesson with attendance records */}
            {lesson && lesson.attendances && lesson.attendances.length > 0 && (
              <AttendanceSection
                lessonId={lesson.id}
                lesson={lesson}
                attendances={lesson.attendances}
                onAttendanceUpdate={onAttendanceUpdate}
              />
            )}
          </form>
        </FormProvider>
      </div>

      {/* Modal Footer */}
      <div className="flex shrink-0 items-center gap-3 border-t border-default-200/50 pt-4">
        <Button className="w-full" onClick={onCancel} variant="outline">
          {t('dialogs.buttons.cancel')}
        </Button>
        <Button
          disabled={
            !methods.formState.isValid ||
            (!!lesson && !methods.formState.isDirty)
          }
          className="w-full"
          isLoading={
            methods.formState.isSubmitting || methods.formState.isLoading
          }
          onClick={onSubmit}
          color="primary"
        >
          {t('save')}
        </Button>
      </div>
    </div>
  );
};
