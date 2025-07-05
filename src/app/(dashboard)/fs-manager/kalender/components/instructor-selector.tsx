'use client';

import { CALENDAR_SELECTED_INSTRUCTOR } from '@/config/constants';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import React from 'react';
import { useQuery } from 'react-query';
import useLocalStorage from 'react-use/lib/useLocalStorage';
import useInstructorStore from 'store/fs-manager/instructors';
import UserSelectorComponent from '../../../../../components/ui/user-selector-component';
import { QUERY_KEYS } from '@/config/query-config';

interface InstructorSelectorProps {}
const InstructorSelector: React.FC<InstructorSelectorProps> = () => {
  const store = useInstructorStore();
  const [selectedInstructor, setSelectedInstructor] = useLocalStorage<
    string | ''
  >(CALENDAR_SELECTED_INSTRUCTOR, undefined);

  useQuery(QUERY_KEYS.INSTRUCTORS, instructorApi.getAll, {
    onSuccess: (data) => {
      store.setInstructor(data.data);
    },
  });

  const instructorOptions = store.instructors.map((instructor) => ({
    name: `${instructor.first_name} ${instructor.last_name}`,
    id: instructor.id,
    email: instructor.email,
    avatar: instructor.image?.url as string,
    key: instructor.id,
  }));

  const handleSelectionChange = (id: string | undefined) => {
    if (id && id !== '') {
      store.setCalendarSelected(id);
      setSelectedInstructor(id);
    } else {
      store.setCalendarSelected(undefined);
      setSelectedInstructor('');
    }
  };

  return (
    <div className="w-[400px]">
      <UserSelectorComponent
        placeholder="Fahrlehrer auswählen"
        onChange={(value) => handleSelectionChange(value as string)}
        defaultSelectedKey={selectedInstructor}
        options={instructorOptions}
        value={selectedInstructor}
      />
    </div>
  );
};

export default InstructorSelector;
