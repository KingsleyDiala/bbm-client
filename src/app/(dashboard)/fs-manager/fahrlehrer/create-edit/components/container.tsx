'use client';

import React from 'react';
import cn from '@/utils/class-names';
import { TInstructor } from 'store/fs-manager/types';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import InstructorRegistrationForm from '../../register';

// View component Props
interface IView {
  className?: string;
  instructor?: Omit<TInstructor, 'vehicles'> & { vehicles: TVehicle[] };
  onClose?: VoidFunction;
}

// Modal View Component
const CreateUpdateInstructorView = ({
  instructor,
  className,
  onClose,
}: IView) => {
  return (
    <div
      className={cn(
        'flex h-full min-h-0 w-full flex-col overflow-hidden',
        className
      )}
    >
      <InstructorRegistrationForm
        instructor={instructor}
        onSuccess={() => onClose?.()}
        onCancel={onClose}
      />
    </div>
  );
};

export default CreateUpdateInstructorView;
