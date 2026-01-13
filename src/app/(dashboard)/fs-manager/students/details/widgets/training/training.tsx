import React, { useState } from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { Tab } from '@headlessui/react';
import TrainingsTable from './tables/training-table';
import { getColumns } from './tables/columns';
import { AnimatePresence, motion } from 'framer-motion';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { TStudent } from 'store/fs-manager/types';
import { TrainingProgressType } from 'store/fs-manager/master-data/types';
import { useCommonTranslation } from '@/hooks/use-translation';

function classNames(...classes: any) {
  return classes.filter(Boolean).join(' ');
}

function groupByClassId(trainingHours: TrainingProgressType[]) {
  return trainingHours.reduce((categories: any, item) => {
    const classId = item.class_id;
    // Initialize array for this class_id if it doesn’t exist
    if (!categories[classId]) {
      categories[classId] = [];
    }
    // Add the item to the corresponding class_id array
    categories[classId].push(item);
    return categories;
  }, {});
}

interface TrainingProps {
  student: TStudent;
}

const Training: React.FC<TrainingProps> = (props) => {
  const [disabledKeys, setDisabledKeys] = useState<string[]>([]);
  const [categories, setCategories] = useState({
    A: 'Klasse A',
    B: 'Klasse B',
    C: 'Klasse C',
    D: 'Klasse D',
  });
  const { t } = useCommonTranslation();

  // Create a wrapper function for getColumns that includes translation
  const getColumnsWithTranslation = (props: any) => {
    return getColumns({
      ...props,
      translate: t,
    });
  };

  const trainings = React.useMemo(() => {
    // Loop through props.student.classes and create { id: name } object
    const updatedCategories = props.student
      ? props.student.classes
          .sort((a, b) => a.name.localeCompare(b.name))
          .reduce((acc: any, classItem) => {
            acc[classItem.id] = classItem.name;
            return acc;
          }, {})
      : [];
    // set the category
    setCategories(updatedCategories);

    const disabledKeys = (
      props.student
        ? (props.student.trainings_progress as TrainingProgressType[])
        : []
    )
      .filter((x) => x.archived_at)
      .map((x) => x.class_id)
      .reduce((unique: string[], classId) => {
        if (!unique.includes(classId)) {
          unique.push(classId);
        }
        return unique;
      }, []);

    setDisabledKeys(disabledKeys);

    // Return the data categorically
    return groupByClassId(
      props.student
        ? (props.student.trainings_progress as TrainingProgressType[])
        : []
    );
  }, [props.student]);

  const disclosureName = 'training';
  const localStorageKey = 'student-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    true
  );
  return (
    <div className="w-full rounded-lg bg-gray-100 dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-100 dark:text-gray-800"
            >
              <h2>{t('table.training.title')}</h2>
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
                  animate={{ opacity: 1, height: 562 }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <Disclosure.Panel
                    className=" relative w-full rounded-lg px-5 py-7 text-sm text-gray-500"
                    static
                  >
                    <Tab.Group defaultIndex={0}>
                      <Tab.List className="dark:gray-200 flex space-x-1 rounded-lg bg-gray-300 p-1">
                        {Object.entries(categories).map(
                          ([classId, categoryName]) => (
                            <Tab
                              disabled={disabledKeys.includes(classId)}
                              key={classId}
                              className={({ selected }) =>
                                classNames(
                                  'w-full rounded-md py-2.5 text-sm font-medium leading-5 sm:max-w-[50%]',
                                  selected
                                    ? 'rounded-md bg-primary text-gray-100 shadow dark:text-gray-900 dark:hover:!text-gray-900'
                                    : ' hover:bg-white/[0.40] hover:text-gray-900 dark:hover:bg-white/[0.12] dark:hover:text-white'
                                )
                              }
                            >
                              {categoryName}
                            </Tab>
                          )
                        )}
                      </Tab.List>
                      <Tab.Panels className="mt-2 w-full">
                        {Object.entries(categories).map(([classId]) => (
                          <Tab.Panel key={classId}>
                            {({ selected }) => (
                              <>
                                {selected && (
                                  <motion.div
                                    key={classId}
                                    initial={{
                                      opacity: 0,
                                      translateX: -100,
                                    }}
                                    animate={{ opacity: 1, translateX: 0 }}
                                    exit={{ opacity: 0, translateX: -100 }}
                                  >
                                    <TrainingsTable
                                      variant="classic"
                                      title="Classic Table"
                                      data={trainings[classId]}
                                      // @ts-ignore
                                      getColumns={getColumnsWithTranslation}
                                    />
                                  </motion.div>
                                )}
                              </>
                            )}
                          </Tab.Panel>
                        ))}
                      </Tab.Panels>
                    </Tab.Group>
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

export default Training;
