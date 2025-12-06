'use client';

import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/datepicker';
import QuillEditor from '@/components/ui/quill-editor';
import MultiSelect from '@/components/ui/multi-select';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { TLesson } from '@/data/api/helper/fahrschule/lesson';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { HiMiniInformationCircle } from 'react-icons/hi2';
import { Controller, FormProvider, UseFormReturn } from 'react-hook-form';
import { AddUpdateTrainingLessonInput } from '@/utils/validators/create-update-lesson.schema';

interface LessonFormModalContentProps {
  course: TTrainingCourse;
  lesson?: TLesson;
  methods: UseFormReturn<AddUpdateTrainingLessonInput>;
  instructorOptions: any[];
  studentOptions: any[];
  chapterOptions: any[];
  isLoadingChapters: boolean;
  onSubmit: () => void;
  onCancel: () => void;
  t: (key: any) => string;
}

export const LessonFormModalContent: React.FC<LessonFormModalContentProps> = ({
  course,
  lesson,
  methods,
  instructorOptions,
  studentOptions,
  chapterOptions,
  isLoadingChapters,
  onSubmit,
  onCancel,
  t,
}) => {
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
