'use client';

import { CALENDAR_SELECTED_INSTRUCTOR } from '@/config/constants';
import React from 'react';
import useLocalStorage from 'react-use/lib/useLocalStorage';
import useInstructorStore from 'store/fs-manager/instructors';
import UserSelectorComponent from '../../../../../components/ui/user-selector-component';

interface InstructorSelectorProps {}

/**
 * Instructor selector for the calendar.
 * Data is populated from the store by SelectorComponent using form-dependencies.
 */
const InstructorSelector: React.FC<InstructorSelectorProps> = () => {
  const store = useInstructorStore();
  const [selectedInstructor, setSelectedInstructor] = useLocalStorage<
    string | ''
  >(CALENDAR_SELECTED_INSTRUCTOR, undefined);

  // Data is already in store from SelectorComponent
  // No API call needed here anymore

  const instructorOptions = store.instructors.map((instructor) => ({
    name: `${instructor.first_name} ${instructor.last_name}`,
    id: instructor.id,
    email: instructor.email,
    avatar: instructor.image?.url as string,
    key: instructor.id,
  }));

  // If no instructors available, don't render
  if (instructorOptions.length === 0) {
    return null;
  }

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
