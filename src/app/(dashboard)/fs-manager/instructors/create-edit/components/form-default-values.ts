// This file contains the default values for the instructor form.
import { TClass } from '@/data/api/helper/fahrschule/class';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import type { CreateInstructorInput } from '@/utils/validators/create-instructor.schema';
import type { TInstructor } from 'store/fs-manager/types';

export type ModifiedTInstructor = Omit<TInstructor, 'vehicles' | 'classes'> & {
  vehicles: TVehicle[];
  classes: TClass[];
};

export function defaultValues(
  instructor?: Partial<ModifiedTInstructor>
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
    languages: instructor?.languages ?? [],
    birthday: instructor?.birthday ? new Date(instructor.birthday) : '',
    branch_ids: instructor?.branches?.map((b) => b.id) ?? [],
    active_since: instructor?.active_since
      ? new Date(instructor.active_since)
      : null,
    active_till: instructor?.active_till
      ? new Date(instructor.active_till)
      : null,
    also_active_at: instructor?.also_active_at ?? '',

    // Training Info
    classes: instructor?.classes
      ? instructor?.classes.map((x) => x.id) ?? []
      : [],
    image_id: instructor?.image_id ?? '',
    additional_info: instructor?.additional_info ?? '',
    vehicles: instructor?.vehicles
      ? instructor?.vehicles.map((x) => x.id) ?? []
      : [],
    new_image: undefined,
    website_visible: instructor?.website_visible ?? false,
  };
}
