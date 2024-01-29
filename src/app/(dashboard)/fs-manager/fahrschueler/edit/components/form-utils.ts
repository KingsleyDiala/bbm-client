
import { CreateStudentInput } from '@/utils/validators/create-student.schema';
import { StudentType } from 'store/fs-manager/types';

export function defaultValues(student?: any) {
  return {
    // Personal Info
    salutation: student?.salutation ?? '',
    title: student?.title ?? '',
    firstName: student?.firstName ?? '',
    lastName: student?.lastName ?? '',
    middleName: student?.middleName ?? '',
    email: student?.email ?? '',
    phone: student?.telephone ?? undefined,
    street: student?.address ?? '',
    postcode: student?.postcode ?? undefined,
    city: student?.city ?? '',
    country: student?.country ?? '',
    birthday: student?.birthday
      ? new Date(student.birthday)
      : undefined,
    placeOfBirth: student?.placeOfBirth ?? '',
    language: student?.language ?? '',
    extraPersonalInfo: student?.extraPersonalInfo ?? '',
    extraTrainingInfo: student?.extraTrainingInfo ?? '',

    // Training Info
    branch: student?.branch ?? '',
    registrationDate: student?.registeredAt
      ? new Date(student.registeredAt)
      : Date.now(),
    class:  '',
    issueType: student?.issueType ?? '',
    course: student?.course ?? '',
    priceList: student?.priceList ?? '',
    paymentMethod: student?.paymentMethods ?? '',
    costBearer: student?.benefactors ?? '',
    drivingInstructor: student?.instructors ?? '',
    applicationDate: student?.applicationDate
      ? new Date(student.applicationDate)
      : undefined,
    returnNo: student?.returnNumber ?? '',
    testCenter: student?.testCenter ?? '',
    tuv: student?.tuv ?? '',
    eyeAid: student?.eyeAid ?? false,
    studentImage:  [],
  };
}
