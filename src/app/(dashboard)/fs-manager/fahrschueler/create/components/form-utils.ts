
import { CreateStudentInput } from '@/utils/validators/create-student.schema';
import isEmpty from 'lodash/isEmpty';

export function defaultValues(student?: CreateStudentInput) {
  return {
    // Personal Info
    salutation: student?.salutation ?? '',
    title: student?.title ?? '',
    firstName: student?.firstName ?? '',
    lastName: student?.lastName ?? '',
    middleName: student?.middleName ?? '',
    email: student?.email ?? '',
    phone: student?.phone ?? undefined,
    mobile: student?.mobile ?? undefined,
    street: student?.street ?? '',
    postcode: student?.postcode ?? undefined,
    city: student?.city ?? '',
    country: student?.country ?? '',
    birthday: student?.birthday
      ? new Date(student.birthday)
      : undefined,
    placeOfBirth: student?.placeOfBirth ?? '',
    language: student?.language ?? '',
    additionalInfo: student?.additionalInfo ?? '',

    // Training Info
    branch: student?.branch ?? '',
    registrationDate: student?.registrationDate
      ? new Date(student.registrationDate)
      : Date.now(),
    class: student?.class ?? '',
    issueType: student?.issueType ?? '',
    course: student?.course ?? '',
    priceList: student?.priceList ?? '',
    paymentMethod: student?.paymentMethod ?? '',
    costBearer: student?.costBearer ?? '',
    drivingInstructor: student?.drivingInstructor ?? '',
    applicationDate: student?.applicationDate
      ? new Date(student.applicationDate)
      : undefined,
    returnNo: student?.returnNo ?? '',
    testCenter: student?.testCenter ?? '',
    tuv: student?.tuv ?? '',
    eyeAid: student?.eyeAid ?? false,
    studentImage: student?.studentImage ?? [],
  };
}
