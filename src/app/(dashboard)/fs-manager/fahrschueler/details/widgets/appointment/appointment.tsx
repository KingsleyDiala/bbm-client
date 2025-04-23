import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import AppointmentsTable from './tables/appointment-table';
import { getColumns } from './tables/columns';
import { AnimatePresence, motion } from 'framer-motion';
import { TStudent } from 'store/fs-manager/types';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';
import { useQuery } from 'react-query';
import courseApi from '@/data/api/fs-manager/kursplanner-api';
import toast from 'react-hot-toast';

const Appointment: React.FC<{ student?: TStudent }> = (props) => {
  const coursesStore = useTrainingCourseStore();

  const disclosureName = 'appointment';
  const localStorageKey = 'student-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName
  );

  const courseQuery = useQuery({
    queryFn: () => courseApi.getAll(),
    onSuccess: (data) => coursesStore.setCourses(data.data),
    onError: () => toast.error('Fehler beim Laden von Kursen'),
  });

  const appointments = React.useMemo(() => {
    const lessons = coursesStore.courses
      .filter((course) =>
        course.students.some((student) => student.id === props.student?.id)
      )
      .flatMap((course) => course.lessons);

    const appointments = props.student?.appointments
      ? props.student.appointments
      : [];

    // Map lessons into appointments
    const lessonAppointments = lessons.map((lesson) => ({
      start: lesson.start,
      end: lesson.end,
      type: 'Theoriestunde',
      units: lesson.chapters.length.toString(),
      instructor: lesson.instructor,
      status: lesson.status.toLowerCase(),
      archived_at: lesson.archived_at,
      deleted_at: lesson.deleted_at,
      updated_at: lesson.updated_at,
      id: lesson.id,
      class: lesson.training_course.classes.map((x) => x.name).join(', '),
    }));

    // Combine, deduplicate, and sort by start
    const allAppointments = [...appointments, ...lessonAppointments];
    const seenIds = new Set<string>();
    return allAppointments
      .filter((item) => {
        if (seenIds.has(item.id)) {
          return false;
        }
        seenIds.add(item.id);
        return true;
      })
      .sort(
        (a, b) => new Date(b.start).getTime() - new Date(a.start).getTime()
      ) as any;
  }, [props.student, coursesStore.courses]);

  return (
    <div className="w-full rounded-lg bg-gray-100 transition-all duration-200 ease-in-out dark:bg-gray-200 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-300 dark:text-gray-800"
            >
              <h2>Termine</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key={'personal-info'}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 498 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <Disclosure.Panel
                    className=" w-full rounded-lg px-5 py-7 text-sm text-gray-500"
                    static
                  >
                    <AppointmentsTable
                      isLoading={courseQuery.isLoading}
                      variant="classic"
                      title="Termin Liste"
                      data={appointments}
                      // @ts-ignore
                      getColumns={getColumns}
                    />
                  </Disclosure.Panel>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </Disclosure>
    </div>
  );
};

export default Appointment;
