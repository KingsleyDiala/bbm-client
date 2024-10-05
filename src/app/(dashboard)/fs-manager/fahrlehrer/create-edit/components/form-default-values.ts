// This file contains the default values for the instructor form.
import type { CreateInstructorInput } from '@/utils/validators/create-instructor.schema';
import type { TInstructor } from 'store/fs-manager/types';

export type ModifiedTInstructor = Omit<TInstructor, 'vehicles' | 'classes'> & {
  vehicles: string[];
  classes: string[];
};

export function defaultValues(
  instructor?: ModifiedTInstructor
): CreateInstructorInput {
  return {
    // Personal Info
    salutation: instructor?.salutation ?? '',
    first_name: instructor?.first_name ?? '',
    last_name: instructor?.last_name ?? '',
    middle_name: instructor?.middle_name ?? '',
    email: instructor?.email ?? '',
    telephone: instructor?.telephone ?? '',
    address: instructor?.address ?? '',
    postcode: instructor?.postcode ?? '',
    city: instructor?.city ?? '',
    country: instructor?.country ?? 'Deutschland',
    birthday: instructor?.birthday ? new Date(instructor.birthday) : '',

    // Training Info
    classes: instructor?.classes ?? [],
    image_id: instructor?.image_id ?? '',
    additional_info: instructor?.additional_info ?? '',
    vehicles: instructor?.vehicles ?? [],
  };
}
