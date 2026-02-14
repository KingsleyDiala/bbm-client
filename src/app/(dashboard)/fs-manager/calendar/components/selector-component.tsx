'use client';

import React, { useEffect, useRef } from 'react';
import InstructorSelector from './instructor-selector';
import { Tab, Tabs, Spinner } from '@heroui/react';
import { FaCar, FaUserGraduate } from 'react-icons/fa6';
import VehicleSelector from './vehicle-selector';
import useLocalStorage from 'react-use/lib/useLocalStorage';
import { FS_APPOINTMENT_CALENDAR_MODE } from '@/config/constants';
import useFsManagerStore from 'store/fs-manager';
import useInstructorStore from 'store/fs-manager/instructors';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import calendarApi from '@/data/api/fs-manager/calendar-api';

/**
 * Calendar selector component that shows instructor/vehicle tabs based on user permissions.
 * Uses the calendar form-dependencies API to get filtered data and permission flags.
 */
const SelectorComponent = () => {
  const [calendarMode, setCalendarMode] = useLocalStorage<
    'instructor' | 'vehicle'
  >(FS_APPOINTMENT_CALENDAR_MODE, 'instructor');
  const store = useFsManagerStore();
  const instructorStore = useInstructorStore();
  const vehicleStore = useVehicleStore();

  // Track if we've already processed this data to prevent infinite loops
  const processedDataRef = useRef<string | null>(null);

  // Fetch calendar form dependencies with permission-filtered data
  const {
    data: formData,
    isLoading,
    error: formError,
  } = useQuery({
    queryKey: [QUERY_KEYS.CALENDAR_FORM_DEPENDENCIES],
    queryFn: async () => {
      const response = await calendarApi.getFormDependencies();
      return response.data.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Handle error silently (TanStack Query v5 pattern)
  useEffect(() => {
    if (formError) {
      console.warn('Failed to load calendar form dependencies');
    }
  }, [formError]);

  // Populate stores with filtered data from form-dependencies
  // Only run once per unique data to prevent infinite loops
  useEffect(() => {
    if (!formData) return;

    // Create a unique key for this data
    const dataKey = JSON.stringify({
      instructorIds: formData.instructors.map((i) => i.id),
      vehicleIds: formData.vehicles.map((v) => v.id),
    });

    // Skip if we've already processed this exact data
    if (processedDataRef.current === dataKey) return;
    processedDataRef.current = dataKey;

    // Populate instructor store if user has permission
    if (
      formData.permissions.canViewInstructors &&
      formData.instructors.length > 0
    ) {
      // Transform to match instructor store format
      const instructors = formData.instructors.map((i) => ({
        id: i.id,
        first_name: i.name.split(' ')[0] || '',
        last_name: i.name.split(' ').slice(1).join(' ') || '',
        email: i.email,
        image: i.image,
        availability: i.availability,
      }));
      instructorStore.setInstructor(instructors as any);
    }

    // Populate vehicle store if user has permission
    if (formData.permissions.canViewVehicles && formData.vehicles.length > 0) {
      // Transform to match vehicle store format
      const vehicles = formData.vehicles.map((v) => ({
        id: v.id,
        name: v.name,
        license_plate: v.licensePlate,
      }));
      vehicleStore.setVehicles(vehicles as any);
    }

    // Auto-select first available mode based on permissions
    const canViewInstructors = formData.permissions.canViewInstructors;
    const canViewVehicles = formData.permissions.canViewVehicles;

    // If current mode is not allowed, switch to an allowed mode
    if (
      store.calendarMode === 'instructor' &&
      !canViewInstructors &&
      canViewVehicles
    ) {
      setCalendarMode('vehicle');
      store.setCalendarMode('vehicle');
    } else if (
      store.calendarMode === 'vehicle' &&
      !canViewVehicles &&
      canViewInstructors
    ) {
      setCalendarMode('instructor');
      store.setCalendarMode('instructor');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData]);

  // If still loading, show spinner
  if (isLoading) {
    return (
      <div className="flex items-center gap-4">
        <Spinner size="sm" />
      </div>
    );
  }

  // Get permission flags
  const canViewInstructors = formData?.permissions?.canViewInstructors ?? false;
  const canViewVehicles = formData?.permissions?.canViewVehicles ?? false;

  // If user has no permissions, show nothing (silent failure)
  if (!canViewInstructors && !canViewVehicles) {
    return null;
  }

  // If user has only one permission, show single selector without tabs
  if (canViewInstructors && !canViewVehicles) {
    return (
      <div className="w-[400px]">
        <InstructorSelector />
      </div>
    );
  }

  if (canViewVehicles && !canViewInstructors) {
    return (
      <div className="w-[400px]">
        <VehicleSelector />
      </div>
    );
  }

  // User has both permissions - show tabs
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
            setCalendarMode(key.toString() as 'instructor' | 'vehicle');
            store.setCalendarMode(key.toString() as 'instructor' | 'vehicle');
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
