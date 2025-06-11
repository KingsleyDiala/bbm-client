'use client';

import React from 'react';
import InstructorSelector from './instructor-selector';
import { Tab, Tabs } from '@heroui/react';
import { FaCar, FaUserGraduate } from 'react-icons/fa6';
import VehicleSelector from './vehicle-selector';
import useLocalStorage from 'react-use/lib/useLocalStorage';
import { FS_APPOINTMENT_CALENDAR_MODE } from '@/config/constants';
import useFsManagerStore from 'store/fs-manager';

const SelectorComponent = () => {
  const [calendarMode, setCalendarMode] = useLocalStorage<
    'instructor' | 'vehicle'
  >(FS_APPOINTMENT_CALENDAR_MODE, 'instructor');
  const store = useFsManagerStore();

  return (
    <div className="flex items-center gap-4">
      <div className="flex w-full flex-col">
        <Tabs
          selectedKey={store.calendarMode || calendarMode}
          aria-label="Options"
          size="lg"
          radius="sm"
          color="primary"
          onSelectionChange={(key) => {
            setCalendarMode(key.toString() as any);
            store.setCalendarMode(key.toString() as any);
          }}
          variant="light"
        >
          <Tab
            key="instructor"
            title={
              <div className="flex items-center space-x-2 text-[0.9rem]">
                <FaUserGraduate />
                <span>Fahrlehrer</span>
              </div>
            }
          />
          <Tab
            key="vehicle"
            title={
              <div className="flex items-center space-x-2 text-[0.9rem]">
                <FaCar />
                <span>Fahrzeug</span>
              </div>
            }
          />
        </Tabs>
      </div>
      <div className="w-[400px]">
        {store.calendarMode === 'vehicle' ? (
          <VehicleSelector />
        ) : (
          <InstructorSelector />
        )}
      </div>
    </div>
  );
};

export default SelectorComponent;
