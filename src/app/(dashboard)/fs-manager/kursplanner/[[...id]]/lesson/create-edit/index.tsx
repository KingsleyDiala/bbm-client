'use client';

import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/datepicker';
import QuillEditor from '@/components/ui/quill-editor';
import MultiSelect from '@/components/ui/multi-select';
import { Input } from '@/components/ui/input';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import courseApi from '@/data/api/fs-manager/kursplanner-api';
import studentApi from '@/data/api/fs-manager/students-api';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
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
import { PiPlus, PiMagnifyingGlass } from 'react-icons/pi';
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
import { LessonStatus } from '@/data/api/helper/fahrschule/lesson';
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

  const [instructorSearch, setInstructorSearch] = React.useState('');
  const [chapterSearch, setChapterSearch] = React.useState('');

  const queryClient = useQueryClient();

  // Always use the latest course data from the store to ensure chapter filtering works correctly
  const currentCourse = React.useMemo(() => {
    return (
      courseStore.courses.find((c) => c.id === props.course.id) || props.course
    );
  }, [courseStore.courses, props.course.id, props.course]);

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

    // Remove undefined and null fields
    const cleanPayload = Object.fromEntries(
      Object.entries(payload).filter(([_, v]) => v !== undefined && v !== null)
    );
    try {
      // Make API request
      isUpdate
        ? await lessonApi.update(props.lesson?.id as string, cleanPayload)
        : await lessonApi.create(cleanPayload);

      await queryClient.invalidateQueries('courses');

      const course = await courseApi.getOne(props.course.id);

      // Validate course data before updating store
      if (course.data?.data && typeof course.data.data === 'object') {
        courseStore.updateCourse(course.data.data);
      }

      toast.success(
        isUpdate
          ? t('lessons.lessonUpdatedSuccess')
          : t('lessons.lessonCreatedSuccess')
      );

      if (!isUpdate) methods.reset();
      onClose();
    } catch (error) {
      if (isAxiosError(error)) {
        const errorData = error.response?.data;
        // Handle API response with success: false structure
        if (errorData?.message) {
          openModal(
            <AlertComponent
              cancelButton={{
                onClick: () => closeModal(),
                label: t('dialogs.buttons.close'),
                variant: 'solid',
                color: 'primary',
              }}
              description={errorData.message}
              title={
                errorData.details?.title ||
                (error.response?.status === 409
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
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || t('toast.errors.loadInstructors');
      toast.error(message);
    },
    refetchOnMount: true,
    refetchInterval: 60 * 1000,
    enabled: !!!instructorStore.instructors.length,
  });

  // Query for fetching students data (updates store via onSuccess callback)
  useQuery(QUERY_KEYS.STUDENTS, studentApi.getAll, {
    onSuccess: (data) => {
      studentsStore.setStudents(data.data);
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        t('toast.errors.fetchingError', { item: 'Schülerdaten' });
      toast.error(message);
    },
    refetchOnMount: true,
    refetchInterval: 60 * 1000,
    enabled: !!!studentsStore.students.length,
  });

  const { data: chaptersData, isLoading: isLoadingChapters } = useQuery({
    queryKey: [QUERY_KEYS.CHAPTERS, ...currentCourse.classes.map((x) => x.id)],
    queryFn: () =>
      courseApi.getLessonChapters({
        class_id: currentCourse.classes.map((x) => x.id),
      }),
    enabled: !!currentCourse?.classes?.length,
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    refetchOnMount: true,
  });

  const chapters = React.useMemo(() => {
    return chaptersData?.data?.data || [];
  }, [chaptersData]);

  const instructorOptions = React.useMemo(() => {
    const allInstructors = instructorStore.instructors.map((instructor) => ({
      name: `${instructor.first_name} ${instructor.last_name}`,
      id: instructor.id,
      value: instructor.id,
      email: instructor.email,
      avatar: instructor.image?.url as string,
      key: instructor.id,
    }));

    if (!instructorSearch) return allInstructors;

    const searchLower = instructorSearch.toLowerCase();
    return allInstructors.filter((instructor) =>
      instructor.name.toLowerCase().includes(searchLower) ||
      instructor.email?.toLowerCase().includes(searchLower)
    );
  }, [instructorStore.instructors, instructorSearch]);

  const chapterOptions = React.useMemo(() => {
    // Get active lessons (exclude archived lessons)
    const activeLessons =
      currentCourse?.lessons?.filter(
        (lesson) => lesson.status !== LessonStatus.ARCHIVIERT
      ) || [];

    // Get chapter IDs that are already used in other active lessons
    const unavailable_id = props.lesson
      ? activeLessons
          .filter((lesson) => lesson.id !== props.lesson?.id)
          .flatMap((lesson) => lesson.chapters.map((chapter) => chapter.id))
      : activeLessons.flatMap((lesson) =>
          lesson.chapters.map((chapter) => chapter.id)
        );

    // Ensure chapters is an array before filtering
    if (!Array.isArray(chapters)) {
      return [];
    }

    // Filter out chapters that are already used in other active lessons
    const availableChapters = chapters
      .filter((chapter) => !unavailable_id.includes(chapter.id))
      .map((chapter) => ({
        name: `${chapter.name}`,
        id: chapter.id,
        description: `${chapter.description}  -  ${chapter.classes}`,
        avatar: '',
        key: chapter.id,
        value: chapter.id,
      }));

    if (!chapterSearch) return availableChapters;

    const searchLower = chapterSearch.toLowerCase();
    return availableChapters.filter((chapter) =>
      chapter.name.toLowerCase().includes(searchLower) ||
      chapter.description?.toLowerCase().includes(searchLower)
    );
  }, [chapters, props.lesson, currentCourse?.lessons, chapterSearch]);

  const studentOptions = React.useMemo(() => {
    return currentCourse?.students
      ? currentCourse.students.map((student) => ({
          name: `${student.first_name} ${student.last_name}`,
          id: student.id,
          value: student.id,
          email: student.email,
          avatar: student.image?.url as string,
          key: student.id,
        }))
      : [];
  }, [currentCourse?.students]);

  return (
    <>
      {props.buttonIcon ? (
        <div onClick={onOpen} className="inline-flex">
          {props.buttonIcon}
        </div>
      ) : (
        <Button
          variant="solid"
          color={'primary'}
          className="z-20000 flex items-center justify-center gap-3"
          onClick={onOpen}
        >
          <PiPlus size={20} />
          {t('lessons.createLesson')}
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
                            label={`${t('lessons.date')} *`}
                            onChange={onChange}
                            selectsStart
                            onBlur={onBlur}
                            showMonthDropdown
                            showYearDropdown
                            openToDate={
                              props.course.start_date
                                ? new Date(props.course.start_date)
                                : new Date()
                            }
                            minDate={
                              props.course.start_date
                                ? new Date(props.course.start_date)
                                : new Date()
                            }
                            maxDate={
                              props.course.end_date
                                ? new Date(props.course.end_date)
                                : undefined
                            }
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
                          <div className="col-span-full space-y-2">
                            <Input
                              type="text"
                              placeholder={t('search')}
                              value={instructorSearch}
                              onChange={(e) => setInstructorSearch(e.target.value)}
                              prefix={<PiMagnifyingGlass className="h-4 w-4" />}
                              clearable
                              onClear={() => setInstructorSearch('')}
                            />
                            <MultiSelect
                              options={instructorOptions}
                              value={value ? [value] : []}
                              onChange={(selected) =>
                                onChange(selected[0] || null)
                              }
                              onBlur={onBlur}
                              multiple={false}
                              clearable={true}
                              searchable={false}
                              label={`${t('lessons.instructor')} *`}
                              placeholder={t('lessons.selectInstructor')}
                              error={
                                methods.formState.errors.instructor_id?.message
                              }
                            />
                          </div>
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
                        <div className="col-span-full space-y-2">
                          <Input
                            type="text"
                            placeholder={t('search')}
                            value={chapterSearch}
                            onChange={(e) => setChapterSearch(e.target.value)}
                            prefix={<PiMagnifyingGlass className="h-4 w-4" />}
                            clearable
                            onClear={() => setChapterSearch('')}
                          />
                          <MultiSelect
                            options={chapterOptions}
                            value={Array.isArray(value) ? value : []}
                            onChange={onChange}
                            onBlur={onBlur}
                            multiple={true}
                            clearable={true}
                            searchable={false}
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
                        </div>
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
                    !methods.formState.isValid ||
                    (!!props.lesson && !methods.formState.isDirty)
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
