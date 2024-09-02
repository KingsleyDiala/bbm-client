import { TStudent, TInstructorType } from '../types';

export interface TrainingPaymentType {
  id: string;
  subject: string;
  price: number;
  student: TStudent;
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
  instructor?: TInstructorType;
  instructorId?: string;
  createdAt: string;
  deletedAt?: string;
  student: TStudent;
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
  student: TStudent;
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
  students: TStudent[];
  archivedAt?: string;
}

export interface ClassType {
  id: string;
  name: string;
  description?: string;
  priceLists: PriceListType[];
  createdAt: string;
  deletedAt?: string;
  trainings: TrainingProgressType[];
  archivedAt?: string;
  trainingPayments: TrainingPaymentType[];
}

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
}

export interface StudentPaymentMethodType {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  deletedAt?: string;
  students: TStudent[];
  archivedAt?: string;
  isActive: boolean;
  paymentMethod: TrainingPayment;
}

type TrainingPayment = {
  /* Type for TrainingPayment model */
};

export interface BenefactorType {
  id: string;
  name: string;
  address: string;
  additional_address: string | null;
  city: string;
  postcode: string;
  telephone: string;
  telephone_office: string;
  email: string;
  info: string;
  branch_id: string;
  balance: string;
  total: string;
  paid: string;
  payment_method_id: string;
  created_at: string;
  deleted_at: string | null;
  status: string;
  archived_at: string | null;
}
