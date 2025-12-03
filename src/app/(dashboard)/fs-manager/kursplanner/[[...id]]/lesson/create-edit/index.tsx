'use client';

import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/datepicker';
import QuillEditor from '@/components/ui/quill-editor';
import MultiSelect from '@/components/ui/multi-select';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import courseApi from '@/data/api/fs-manager/kursplanner-api';
import studentApi from '@/data/api/fs-manager/students-api';
import { TChapter, TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { useTranslations } from 'next-intl';
import {
  AddUpdateTrainingLessonInput,
  createAddUpdateTrainingLessonSchema,
} from '@/utils/validators/create-update-lesson.schema';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
  useDisclosure,
  Tooltip,
} from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import {
  Controller,
  FormProvider,
  SubmitHandler,
  useForm,
} from 'react-hook-form';
import { useCommonTranslation } from '@/hooks/use-translation';
import toast from 'react-hot-toast';
import { PiPlus } from 'react-icons/pi';
import { useQuery, useQueryClient } from 'react-query';
import useInstructorStore from 'store/fs-manager/instructors';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';
import useStudentStore from 'store/fs-manager/students';
import {
  format,
  parseISO,
  setHours,
  setMinutes,
  getHours,
  getMinutes,
} from 'date-fns';
import { HiMiniInformationCircle } from 'react-icons/hi2';
import { de } from 'date-fns/locale';
import { isAxiosError } from 'axios';
import AlertComponent from '@/components/alert';
import lessonApi from '@/data/api/fs-manager/lesson-api';
import { TLesson } from '@/data/api/helper/fahrschule/lesson';
import compareObjects from '@/utils/compare-objects';
import { QUERY_KEYS } from '@/config/query-config';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';

interface CreateUpdateLessonDrawerProps {
  course: TTrainingCourse;
  lesson?: TLesson;
  isOpen?: boolean;
  buttonIcon?: React.ReactNode;
}
const CreateUpdateLessonDrawer: React.FC<CreateUpdateLessonDrawerProps> = (
  props
) => {
  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure({
    isOpen: props.isOpen,
  });
  const { t } = useCommonTranslation();
  const tForm = useTranslations('forms');
  const { openModal, closeModal } = useStackedModal();
  const instructorStore = useInstructorStore();
  const courseStore = useTrainingCourseStore();
  const studentsStore = useStudentStore();
  const [chapters, setChapters] = React.useState<TChapter[]>([]);

  const queryClient = useQueryClient();

  const defaultValues = props.lesson
    ? {
        chapter_id: props.lesson.chapters.map((x) => x.id),
        description: props.lesson.description || '',
        end: parseISO(props.lesson.end),
        instructor_id: props.lesson.instructor_id,
        start: parseISO(props.lesson.start),
        students_id: props.lesson.students.map((x) => x.id),
        date: parseISO(props.lesson.start),
      }
    : { date: new Date() };

  const methods = useForm<AddUpdateTrainingLessonInput>({
    resolver: zodResolver(createAddUpdateTrainingLessonSchema(tForm)),
    defaultValues: defaultValues,
    mode: 'all',
  });

  const onSubmit: SubmitHandler<AddUpdateTrainingLessonInput> = async (
    data
  ) => {
    const isUpdate = !!props.lesson;

    // Combine date with start/end times and convert to ISO strings
    const startDateTime = setMinutes(
      setHours(data.date, getHours(data.start)),
      getMinutes(data.start)
    );
    const endDateTime = setMinutes(
      setHours(data.date, getHours(data.end)),
      getMinutes(data.end)
    );

    const newPayload = compareObjects(defaultValues, data as any);
    const payload = isUpdate
      ? {
          ...newPayload,
          ...(newPayload.start && { start: startDateTime.toISOString() }),
          ...(newPayload.end && { end: endDateTime.toISOString() }),
          ...(newPayload.date && { date: undefined }), // Exclude date field if it was changed
          date: undefined, // Always exclude date field
        }
      : {
          ...data,
          start: startDateTime.toISOString(),
          end: endDateTime.toISOString(),
          training_course_id: props.course.id,
          date: undefined, // Exclude date field
        };

    // Remove undefined fields
    const cleanPayload = Object.fromEntries(
      Object.entries(payload).filter(([_, v]) => v !== undefined)
    );
    try {
      // Make API request
      isUpdate
        ? await lessonApi.update(props.lesson?.id as string, cleanPayload)
        : await lessonApi.create(cleanPayload);

      await queryClient.invalidateQueries('courses');

      const course = await courseApi.getOne(props.course.id);

      courseStore.updateCourse(course.data);

      toast.success(
        isUpdate
          ? t('lessons.lessonUpdatedSuccess')
          : t('lessons.lessonCreatedSuccess')
      );

      if (!isUpdate) methods.reset();
      onClose();
    } catch (error) {
      if (isAxiosError(error)) {
        // Handle validation errors (e.g., unsigned documents)
        if (error.response?.data?.message) {
          openModal(
            <AlertComponent
              cancelButton={{
                onClick: () => closeModal(),
                label: t('dialogs.buttons.close'),
                variant: 'solid',
                color: 'primary',
              }}
              description={error.response.data.message}
              title={
                error.response.data.details?.title ||
                (error.status === 409
                  ? t('lessons.databaseConflict')
                  : t('dialogs.titles.error'))
              }
            />,
            {}
          );
        } else {
          toast.error(
            isUpdate
              ? t('lessons.lessonUpdateError')
              : t('lessons.lessonCreateError')
          );
        }
      } else {
        toast.error(
          isUpdate
            ? t('lessons.lessonUpdateError')
            : t('lessons.lessonCreateError')
        );
      }
    }
  };

  // Query for fetching instructors data (updates store via onSuccess callback)
  useQuery(QUERY_KEYS.INSTRUCTORS, instructorApi.getAll, {
    onSuccess: (data) => {
      instructorStore.setInstructor(data.data);
    },
    onError: () => toast.error(t('toast.errors.loadInstructors')),
    refetchOnMount: true,
    refetchInterval: 60 * 1000,
    enabled: !!!instructorStore.instructors.length,
  });

  // Query for fetching students data (updates store via onSuccess callback)
  useQuery(QUERY_KEYS.STUDENTS, studentApi.getAll, {
    onSuccess: (data) => {
      studentsStore.setStudents(data.data);
    },
    onError: () =>
      toast.error(t('toast.errors.fetchingError', { item: 'Schülerdaten' })),
    refetchOnMount: true,
    refetchInterval: 60 * 1000,
    enabled: !!!studentsStore.students.length,
  });

  useQuery(QUERY_KEYS.CHAPTERS, {
    queryFn: () =>
      courseApi.getLessonChapters({
        class_id: props.course.classes.map((x) => x.id),
      }),
    onSuccess: (data) => setChapters(data.data),
    refetchOnMount: true,
    refetchInterval: 60 * 1000,
    enabled: !!props.course?.classes?.length,
  });

  const instructorOptions = React.useMemo(() => {
    return instructorStore.instructors.map((instructor) => ({
      name: `${instructor.first_name} ${instructor.last_name}`,
      id: instructor.id,
      value: instructor.id,
      email: instructor.email,
      avatar: instructor.image?.url as string,
      key: instructor.id,
    }));
  }, [instructorStore.instructors]);

  const chapterOptions = React.useMemo(() => {
    const unavailable_id = props.lesson
      ? props.course?.lessons
          ?.filter((lesson) => lesson.id !== props.lesson?.id)
          ?.flatMap((lesson) => lesson.chapters.map((chapter) => chapter.id)) ||
        []
      : props.course?.lessons?.flatMap((lesson) =>
          lesson.chapters.map((chapter) => chapter.id)
        ) || [];
    return chapters
      .filter((chapter) => !unavailable_id.includes(chapter.id))
      .map((chapter) => ({
        name: `${chapter.name}`,
        id: chapter.id,
        description: `${chapter.description}  -  ${chapter.classes}`,
        avatar: '',
        key: chapter.id,
        value: chapter.id,
      }));
  }, [chapters, props.lesson, props.course?.lessons]);

  const studentOptions = React.useMemo(() => {
    return props.course?.students
      ? props.course.students.map((student) => ({
          name: `${student.first_name} ${student.last_name}`,
          id: student.id,
          value: student.id,
          email: student.email,
          avatar: student.image?.url as string,
          key: student.id,
        }))
      : [];
  }, [props.course?.students]);

  return (
    <>
      {props.buttonIcon ? (
        <div onClick={onOpen} className="inline-flex">
          {props.buttonIcon}
        </div>
      ) : (
        <Button variant="solid" color={'primary'} onClick={onOpen}>
          <div className="z-20000 gap-3text-gray-600 flex items-center justify-center">
            <PiPlus size={20} />
            {t('lessons.createLesson')}
          </div>
        </Button>
      )}
      <Drawer
        hideCloseButton
        backdrop="blur"
        classNames={{
          base: 'data-[placement=right]:sm:m-2 data-[placement=left]:sm:m-2  rounded-medium border-1 border-gray-200 dark:bg-gray-30',
          backdrop: 'dark:bg-[#292f46]/50 dark:backdrop-opacity-80',
        }}
        isOpen={isOpen}
        scrollBehavior="inside"
        isKeyboardDismissDisabled
        isDismissable={false}
        onOpenChange={(e) => {
          onOpenChange();
          if (!e) methods.reset();
        }}
        size="2xl"
      >
        <DrawerContent>
          {(onClose) => (
            <>
              <DrawerHeader className="absolute inset-x-0 top-0 z-50 flex flex-row justify-between gap-2 border-b border-default-200/50 bg-content1/50 px-2 py-2 backdrop-blur-lg backdrop-saturate-150">
                <h4 className="pl-2">
                  {props.lesson
                    ? t('lessons.editTheoryLesson')
                    : t('lessons.createTheoryLesson')}
                </h4>
                <div className="flex items-center gap-3">
                  {props.lesson?.updated_at && (
                    <p className="text-[0.7rem]">
                      {t('lessons.updatedAt')}:{' '}
                      {format(
                        parseISO(
                          (props.lesson?.updated_at as any) || props.lesson?.end
                        ),
                        "dd.MMM yyyy 'um' HH:mm 'Uhr'",
                        { locale: de }
                      )}
                    </p>
                  )}
                  <Tooltip content={t('dialogs.buttons.close')}>
                    <Button
                      variant="flat"
                      className="text-default-400"
                      size="sm"
                      onClick={() => {
                        onClose();
                        methods.reset();
                      }}
                    >
                      <svg
                        fill="none"
                        height="20"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                        width="20"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="m13 17 5-5-5-5M6 17l5-5-5-5" />
                      </svg>
                    </Button>
                  </Tooltip>
                </div>
              </DrawerHeader>
              <DrawerBody className="pt-16">
                <FormProvider {...methods}>
                  <form
                    autoComplete="none"
                    autoSave="off"
                    className="grid grid-cols-2 gap-6"
                  >
                    {props.lesson?.status === 'ABGESAGT' ? (
                      <div className="col-span-full flex items-center gap-3">
                        <HiMiniInformationCircle
                          className="text-warning"
                          size={30}
                        />
                        <p className="text-orange-dark dark:text-warning">
                          {t('lessons.cancelledNotice')}
                        </p>
                      </div>
                    ) : (
                      props.lesson?.prev_start &&
                      props.lesson?.prev_end && (
                        <div className="col-span-full flex items-center gap-3">
                          <HiMiniInformationCircle
                            className="text-warning"
                            size={40}
                          />
                          <p className="text-orange-dark dark:text-warning">
                            {t('lessons.rescheduledNotice')}{' '}
                            <span>
                              {format(
                                parseISO(
                                  (props.lesson?.prev_start as any) ||
                                    props.lesson?.start
                                ),
                                "dd.MMM yyyy 'um' HH:mm 'Uhr'",
                                { locale: de }
                              )}
                            </span>{' '}
                            {t('lessons.until')}{' '}
                            <span>
                              {format(
                                parseISO(
                                  (props.lesson?.prev_end as any) ||
                                    props.lesson?.end
                                ),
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
                            label={t('lessons.date')}
                            onChange={onChange}
                            selectsStart
                            onBlur={onBlur}
                            showMonthDropdown
                            showYearDropdown
                            minDate={new Date()}
                            placeholderText={t('lessons.selectDate')}
                            dateFormat="d MMMM, yyyy"
                            error={
                              methods.formState.errors?.date?.message as string
                            }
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
                            {...(props.course.start_date && {
                              minDate: parseISO(props.course.start_date),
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
                            {...(props.course.end_date && {
                              maxDate: parseISO(props.course.end_date),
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
                            onChange={(selected) =>
                              onChange(selected[0] || null)
                            }
                            onBlur={onBlur}
                            multiple={false}
                            clearable={true}
                            searchable={true}
                            label={`${t('lessons.instructor')} *`}
                            placeholder={t('lessons.selectInstructor')}
                            error={
                              methods.formState.errors.instructor_id?.message
                            }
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
                          placeholder={t('lessons.selectChapter')}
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
              </DrawerBody>
              <DrawerFooter className="flex w-full items-center gap-3">
                <Button
                  className="w-full"
                  onClick={() => onClose()}
                  variant="outline"
                >
                  {t('dialogs.buttons.cancel')}
                </Button>
                <Button
                  disabled={
                    !methods.formState.isValid || !methods.formState.isDirty
                  }
                  className="w-full"
                  isLoading={
                    methods.formState.isSubmitting ||
                    methods.formState.isLoading
                  }
                  onClick={() => methods.handleSubmit(onSubmit)()}
                  color="primary"
                >
                  {t('save')}
                </Button>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default CreateUpdateLessonDrawer;
