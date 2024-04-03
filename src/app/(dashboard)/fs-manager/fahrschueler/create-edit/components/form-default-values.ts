
// This file contains the default values for the student form.
import type { CreateStudentInput } from '@/utils/validators/create-student.schema';

export function defaultValues(student?: CreateStudentInput) {
  return {
    // Personal Info
    salutation: student?.salutation ?? '',
    title: student?.title ?? '',
    first_name: student?.first_name ?? '',
    last_name: student?.last_name ?? '',
    middle_name: student?.middle_name ?? '',
    email: student?.email ?? '',
    telephone: student?.telephone ?? undefined,
    address: student?.address ?? '',
    postcode: student?.postcode ?? undefined,
    city: student?.city ?? '',
    country: student?.country ?? '',
    birthday: student?.birthday ? new Date(student.birthday) : undefined,
    place_of_birth: student?.place_of_birth ?? '',
    language: student?.language ?? '',
    extra_personal_info: student?.extra_personal_info ?? '',

    // Training Info
    branch: student?.branch ?? '',
    registration_date: student?.registration_date
      ? new Date(student.registration_date)
      : new Date(),
    classes: student?.classes ?? [],
    issue_type: student?.issue_type ?? '',
    courses: student?.courses ?? [],
    price_list: student?.price_list ?? '',
    payment_methods: student?.payment_methods ?? [],
    benefactors: student?.benefactors ?? [],
    driving_instructors: student?.driving_instructors ?? [],
    application_date: student?.application_date
      ? new Date(student.application_date)
      : undefined,
    return_number: student?.return_number ?? '',
    test_center: student?.test_center ?? '',
    tuvs: student?.tuvs ?? [],
    visual_aid: student?.visual_aid ?? false,
    image_id: student?.image_id ?? [],
    extra_training_info: student?.extra_training_info ?? '',
  };
}
