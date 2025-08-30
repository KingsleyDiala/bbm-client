'use client';

import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/datepicker';
import QuillEditor from '@/components/ui/quill-editor';
import Select from '@/components/ui/select-dropdown';
import UserSelectorComponent from '@/components/ui/user-selector-component';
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
import { format, parseISO } from 'date-fns';
import { HiMiniInformationCircle } from 'react-icons/hi2';
import { de } from 'date-fns/locale';
import { isAxiosError } from 'axios';
import AlertComponent from '@/components/alert';
import { useModal } from '@/app/shared/modal-views/use-modal';
import lessonApi from '@/data/api/fs-manager/lesson-api';
import { TLesson } from '@/data/api/helper/fahrschule/lesson';
import compareObjects from '@/utils/compare-objects';
import { QUERY_KEYS } from '@/config/query-config';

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
  const { openModal, closeModal } = useModal();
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
    const newPayload = compareObjects(defaultValues, data as any);
    const payload = isUpdate
      ? {
          ...newPayload,
          ...(newPayload.start && { start: data.start.toISOString() }),
          ...(newPayload.end && { end: data.end.toISOString() }),
        }
      : {
          ...data,
          start: data.start.toISOString(),
          end: data.end.toISOString(),
          training_course_id: props.course.id,
        };

    try {
      // Make API request
      isUpdate
        ? await lessonApi.update(props.lesson?.id as string, payload)
        : await lessonApi.create(payload);

      await queryClient.invalidateQueries('courses');

      const course = await courseApi.getOne(props.course.id);

      courseStore.updateCourse(course.data);

      toast.success(
        isUpdate
          ? 'Die Unterrichtsstunde wurde erfolgreich aktualisiert.'
          : 'Unterricht erfolgreich angelegt.'
      );

      if (!isUpdate) methods.reset();
      onClose();
    } catch (error) {
      if (isAxiosError(error) && error.status === 409) {
        openModal({
          view: (
            <AlertComponent
              cancelButton={{
                onClick: () => closeModal(),
                label: t('dialogs.buttons.close'),
                variant: 'solid',
                color: 'primary',
              }}
              description={error.response?.data.message ?? ''}
              title={error.response?.data.details.title || 'Datenbankkonflikt.'}
            />
          ),
        });
      } else {
        toast.error(
          `Fehler beim ${
            isUpdate ? 'Aktualisieren' : 'Erstellen'
          } der Unterrichtsstunde. Versuch es noch einmal.`
        );
      }
    }
  };

  const instructorQuery = useQuery(
    QUERY_KEYS.INSTRUCTORS,
    instructorApi.getAll,
    {
      onSuccess: (data) => {
        instructorStore.setInstructor(data.data);
      },
      onError: () => toast.error(t('toast.errors.loadInstructors')),
      refetchOnMount: true,
      refetchInterval: 60 * 1000,
      enabled: !!!instructorStore.instructors.length,
    }
  );

  const studentQuery = useQuery(QUERY_KEYS.STUDENTS, studentApi.getAll, {
    onSuccess: (data) => {
      studentsStore.setStudents(data.data);
    },
    onError: () =>
      toast.error(t('toast.errors.fetchingError', { item: 'Schülerdaten' })),
    refetchOnMount: true,
    refetchInterval: 60 * 1000,
    enabled: !!!studentsStore.students.length,
  });

  const chaptersQuery = useQuery(QUERY_KEYS.CHAPTERS, {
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
      email: instructor.email,
      avatar: instructor.image?.url as string,
      key: instructor.id,
    }));
  }, [instructorStore.instructors]);

  const chapterOptions = React.useMemo(() => {
    const unavailable_id = props.lesson
      ? []
      : props.course?.lessons.flatMap((lesson) =>
          lesson.chapters.map((chapter) => chapter.id)
        );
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
  }, [chaptersQuery.data, courseStore.courses]);

  const studentOptions = React.useMemo(() => {
    return props.course?.students
      ? props.course.students.map((student) => ({
          name: `${student.first_name} ${student.last_name}`,
          id: student.id,
          value: student.id,
          email: student.email,
          url: student.image?.url as string,
          key: student.id,
        }))
      : [];
  }, [studentsStore.students]);

  return (
    <>
      <Button variant="text" onClick={onOpen}>
        {props.buttonIcon ? (
          props.buttonIcon
        ) : (
          <div className="z-20000 flex h-[38px] w-fit items-center justify-center gap-3 rounded-md border-1 px-5 py-0 text-gray-600 hover:border-primary hover:!text-primary">
            <PiPlus size={20} />
            Unterricht anlegen
          </div>
        )}
      </Button>
      <Drawer
        hideCloseButton
        backdrop="blur"
        classNames={{
          base: 'data-[placement=right]:sm:m-2 data-[placement=left]:sm:m-2  rounded-medium',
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
                    ? 'Theorieunterricht bearbeiten'
                    : 'Theorieunterricht erfassen'}
                </h4>
                <div className="flex items-center gap-3">
                  {props.lesson?.updated_at && (
                    <p className="text-[0.7rem]">
                      Aktualisiert am:{' '}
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
                          Hinweis: Dieser Unterricht wurde abgesagt.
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
                            Hinweis: Dieser Unterrichtsplan wurde geändert. Der
                            ursprüngliche Termin war der{' '}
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
                            bis zum{' '}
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
                            label="Datum"
                            onChange={onChange}
                            selectsStart
                            onBlur={onBlur}
                            showMonthDropdown
                            showYearDropdown
                            minDate={new Date()}
                            placeholderText="Datum auswählen"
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
                              label: 'Von *',
                            }}
                            placeholderText="Uhrzeit auswählen"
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
                            inputProps={{ label: 'Bis *' }}
                            placeholderText="Uhrzeit auswählen"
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
                          <UserSelectorComponent
                            classname="col-span-full"
                            placeholder="Fahrlehrer auswählen"
                            onChange={onChange}
                            defaultSelectedKey={value}
                            options={instructorOptions}
                            value={value}
                            isLoading={instructorQuery.isLoading}
                            onBlur={onBlur}
                            label="Fahrlehrer *"
                            errorMessage={
                              methods.formState.errors.instructor_id?.message
                            }
                          />
                        );
                      }}
                    />

                    <Controller
                      name="students_id"
                      control={methods.control}
                      render={({ field: { value, onChange, onBlur } }) => {
                        return (
                          <Select
                            className="col-span-full"
                            name="students_id"
                            description="Hinweis: Die ausgewählten Teilnehmer werden benachrichtigt."
                            placeholder="Teilnehmer auswählen"
                            emptyMessage="Kein geeigneter Schüler gefunden."
                            onChange={onChange}
                            defaultSelectedKeys={value}
                            options={studentOptions}
                            userSelect
                            withCheckBox
                            selectionMode="multiple"
                            withChips
                            value={value}
                            isLoading={studentQuery.isLoading}
                            onBlur={onBlur}
                            label="Teilnehmer (optional)"
                            errorMessage={
                              methods.formState.errors.students_id?.message
                            }
                          />
                        );
                      }}
                    />

                    <Controller
                      name="chapter_id"
                      control={methods.control}
                      render={({ field: { value, onChange, onBlur } }) => {
                        return (
                          <Select
                            className="col-span-full"
                            name="chapter"
                            placeholder="Lektion auswählen "
                            onChange={onChange}
                            defaultSelectedKeys={value}
                            options={chapterOptions}
                            value={value}
                            withCheckBox
                            withChips
                            isLoading={chaptersQuery.isLoading}
                            onBlur={onBlur}
                            selectionMode="multiple"
                            label="Lektion *"
                            errorMessage={
                              methods.formState.errors.chapter_id?.message
                            }
                          />
                        );
                      }}
                    />

                    <Controller
                      name="description"
                      render={({ field: { onChange, value, onBlur } }) => (
                        <QuillEditor
                          onBlur={onBlur}
                          value={value}
                          defaultValue={value}
                          onChange={onChange}
                          label="Zusätzliche Info. (Optional)"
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
