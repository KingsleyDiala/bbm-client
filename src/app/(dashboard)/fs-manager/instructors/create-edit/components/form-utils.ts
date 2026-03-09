import { CreateStudentInput } from '@/utils/validators/create-student.schema';

export function defaultValues(student?: CreateStudentInput) {
  return {
    // Personal Info
    salutation: student?.salutation ?? '',
    title: student?.title ?? '',
    firstName: student?.first_name ?? '',
    lastName: student?.last_name ?? '',
    middleName: student?.middle_name ?? '',
    email: student?.email ?? '',
    phone: student?.telephone ?? undefined,
    street: student?.address ?? '',
    postcode: student?.postcode ?? undefined,
    city: student?.city ?? '',
    country: student?.country ?? '',
    birthday: student?.birthday ? new Date(student.birthday) : undefined,
    placeOfBirth: student?.place_of_birth ?? '',
    languages: student?.languages ?? [],
    extraPersonalInfo: student?.extra_personal_info ?? '',

    // Training Info
    branch: student?.branch_id ?? '',
    registrationDate: student?.registration_date
      ? new Date(student.registration_date)
      : Date.now(),
    class: student?.classes ?? '',
    issueType: student?.issue_type ?? '',
    course: student?.courses ?? '',
    priceList: student?.price_list_id ?? '',
    paymentMethod: student?.payment_methods ?? '',
    costBearer: student?.benefactors ?? '',
    drivingInstructor: student?.driving_instructors ?? '',
    applicationDate: student?.application_date
      ? new Date(student.application_date)
      : undefined,
    returnNo: student?.return_number ?? '',
    testCenter: student?.test_center ?? '',
    tuv: student?.tuvs ?? '',
    eyeAid: student?.visual_aid ?? false,
    studentImage: student?.image_id ?? [],
    extraTrainingInfo: student?.extra_training_info ?? '',
  };
}
