import { StudentType, InstructorType } from "../types";

export interface TrainingPaymentType {
  id: string;
  subject: string;
  price: number;
  student: StudentType;
  class?: ClassType;
  classId?: string;
  studentId: string;
  createdAt: string;
  deletedAt?: string;
  archivedAt?: string;
  trainingAppointment?: TrainingAppointmentType;
  trainingAppointmentId?: string;
}

export interface TrainingAppointmentType {
  id: string;
  type: string;
  info?: string;
  date: string;
  minutes?: string;
  time: string;
  status: string;
  price: number;
  payments: TrainingPaymentType[];
  instructor?: InstructorType;
  instructorId?: string;
  createdAt: string;
  deletedAt?: string;
  student: StudentType;
  studentId: string;
  archivedAt?: string;
}

export interface TrainingProgressType {
  id: string;
  name: string;
  mandatoryHours: number;
  completedHours: number;
  createdAt: string;
  deletedAt?: string;
  class: ClassType;
  student: StudentType;
  studentId: string;
  classId: string;
  archivedAt?: string;
}

export interface TuvType {
  id: string;
  name: string;
  street: string;
  city: string;
  postcode: string;
  description?: string;
  createdAt: string;
  deletedAt?: string;
  students: StudentType[];
  archivedAt?: string;
}

export interface ClassType  {
  id: string;
  name: string;
  description?: string;
  priceLists: PriceListType[];
  createdAt: string;
  deletedAt?: string;
  trainings: TrainingProgressType[];
  archivedAt?: string;
  trainingPayments: TrainingPaymentType[];
};

export interface PriceListType {
  id: string;
  name: string;
  description?: string;
  price: number;
  createdAt: string;
  deletedAt?: string;
  class: ClassType;
  classId: string;
  archivedAt?: string;
};

export interface StudentPaymentMethodType {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  deletedAt?: string;
  students: StudentType[];
  archivedAt?: string;
  isActive: boolean;
  paymentMethod: TrainingPayment;
};

type TrainingPayment = {
  /* Type for TrainingPayment model */
};

export interface BenefactorType {
  id: string;
  firstName: string;
  lastName: string;
  companyName?: string;
  address: string;
  city: string;
  postcode: string;
  telephone: string;
  email: string;
  info?: string;
  createdAt: string;
  deletedAt?: string;
  student: StudentType;
  studentId: string;
  archivedAt?: string;
};
