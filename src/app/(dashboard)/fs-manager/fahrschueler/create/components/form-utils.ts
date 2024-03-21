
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
    street: student?.street ?? '',
    postcode: student?.postcode ?? undefined,
    city: student?.city ?? '',
    country: student?.country ?? '',
    birthday: student?.birthday
      ? new Date(student.birthday)
      : undefined,
    placeOfBirth: student?.place_of_birth ?? '',
    language: student?.language ?? '',
    extraPersonalInfo: student?.extra_personal_info ?? '',

    // Training Info
    branch: student?.branch ?? '',
    registrationDate: student?.registration_date
      ? new Date(student.registration_date)
      : Date.now(),
    class: student?.class ?? '',
    issueType: student?.issue_type ?? '',
    course: student?.course ?? '',
    priceList: student?.price_list ?? '',
    paymentMethod: student?.payment_method ?? '',
    costBearer: student?.benefactor ?? '',
    drivingInstructor: student?.driving_instructor ?? '',
    applicationDate: student?.application_date
      ? new Date(student.application_date)
      : undefined,
    returnNo: student?.return_no ?? '',
    testCenter: student?.test_center ?? '',
    tuv: student?.tuv ?? '',
    eyeAid: student?.visual_aid ?? false,
    studentImage: student?.student_image ?? [],
    extraTrainingInfo: student?.extra_training_info ?? '',
  };
}
