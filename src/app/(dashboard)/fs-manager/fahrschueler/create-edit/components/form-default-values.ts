// This file contains the default values for the student form.
import { TPaymentMethod } from '@/data/api/helper/fahrschule/payment-methods-data';
import type { CreateStudentInput } from '@/utils/validators/create-student.schema';
import { parseISO } from 'date-fns';
import type { TStudent } from 'store/fs-manager/types';

export function defaultValues(
  student?: TStudent & { payment_methods: TPaymentMethod[] }
): CreateStudentInput {
  return {
    // Personal Info
    salutation: student?.salutation ?? '',
    title: student?.title ?? '',
    first_name: student?.first_name ?? '',
    last_name: student?.last_name ?? '',
    middle_name: student?.middle_name ?? '',
    email: student?.email ?? '',
    telephone: student?.telephone ?? '',
    address: student?.address ?? '',
    postcode: student?.postcode ?? '',
    city: student?.city ?? '',
    country: student?.country ?? '',
    // @ts-ignore
    birthday: student?.birthday ? parseISO(student.birthday) : null,
    place_of_birth: student?.place_of_birth ?? '',
    language: student?.language ?? '',
    extra_personal_info: student?.extra_personal_info ?? '',
    citizenship: student?.citizenship ?? '',
    // Training Info
    branch_id: student?.branch_id ?? '',
    registration_date: student?.registration_date
      ? new Date(student.registration_date)
      : new Date(),
    classes: student?.classes?.map((item) => item.id) ?? [],
    issue_type: student?.issue_type ?? '',
    courses: student?.courses?.map((item) => item.id) ?? [],
    // @ts-ignore
    price_list_id: student?.price_list_id ?? null,
    payment_methods: student?.payment_methods.map((item) => item.id) ?? [],
    benefactors: student?.benefactors?.map((item) => item?.id) ?? [],
    driving_instructors:
      student?.driving_instructors?.map((item) => item.id) ?? [],
    application_date: student?.application_date
      ? new Date(student.application_date)
      : undefined,
    return_number: student?.return_number ?? '',
    test_center: student?.test_center ?? '',
    tuvs: student?.tuvs?.map((item) => item.id) ?? [],
    visual_aid: student?.visual_aid ?? false,
    image_id: student?.image_id ?? undefined,
    extra_training_info: student?.extra_training_info ?? '',
    new_image: undefined,
  };
}
