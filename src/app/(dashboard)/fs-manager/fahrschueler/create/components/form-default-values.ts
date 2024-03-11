
import { CreateStudentInput } from '@/utils/validators/create-student.schema';

export function defaultValues(student?: CreateStudentInput) {
  return {
    // Personal Info
    salutation: student?.salutation ?? '',
    title: student?.title ?? '',
    first_name: student?.first_name ?? '',
    last_name: student?.last_name ?? '',
    middle_name: student?.middle_name ?? '',
    email: student?.email ?? '',
    phone: student?.telephone ?? undefined,
    street: student?.street ?? '',
    postcode: student?.postcode ?? undefined,
    city: student?.city ?? '',
    country: student?.country ?? '',
    birthday: student?.birthday
      ? new Date(student.birthday)
      : undefined,
    place_of_birth: student?.place_of_birth ?? '',
    language: student?.language ?? '',
    extra_personal_info: student?.extra_personal_info ?? '',

    // Training Info
    branch: student?.branch ?? '',
    registration_date: student?.registration_date
      ? new Date(student.registration_date)
      : Date.now(),
    class: student?.class ?? '',
    issue_type: student?.issue_type ?? '',
    course: student?.course ?? '',
    price_list: student?.price_list ?? '',
    payment_method: student?.payment_method ?? '',
    benefactor: student?.benefactor ?? '',
    driving_instructor: student?.driving_instructor ?? '',
    application_date: student?.application_date
      ? new Date(student.application_date)
      : undefined,
    return_no: student?.return_no ?? '',
    test_center: student?.test_center ?? '',
    tuv: student?.tuv ?? '',
    visual_aid: student?.visual_aid ?? false,
    student_image: student?.student_image ?? [],
    extra_training_info: student?.extra_training_info ?? '',
  };
}
