import { TrainingAppointmentType, TuvType, StudentPaymentMethodType, BenefactorType, TrainingPaymentType, TrainingProgressType } from "./stammdaten/types";

export interface InstructorType {
  id: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  gender: string;
  birthday: string;
  email: string;
  telephone: string;
  address?: string;
  city?: string;
  postcode?: string;
  trainingClasses: string[];
  activeSince?: string; // DateTime?
  activeTill?: string; // DateTime?
  alsoActiveAt: string;
  students: StudentType[];
  password?: string;
  createdAt: string; // DateTime
  deletedAt?: string; // DateTime?
  trainingAppointments: TrainingAppointmentType[];
  archivedAt?: string; // DateTime?
}

export interface StudentType {
  id: string;
  firstName: string;
  lastName: string;
  middleName: string;
  gender: string;
  country: string;
  birthday: string;
  email: string;
  telephone: string;
  address: string;
  city: string;
  total: string;
  paid: string;
  balance: string;
  postcode: string;
  registeredAt?: string; // DateTime?
  branch?: string;
  placeOfBirth?: string;
  salutation?: string;
  expirationDate?: string; // DateTime?
  title?: string;
  issueType?: string;
  course?: string;
  priceList?: string;
  language?: string;
  citizenship?: string;
  applicationDate?: string; // DateTime?
  returnNumber?: string;
  testCenter?: string;
  extraPersonalInfo?: string;
  extraTrainingInfo?: string;
  visualAid?: boolean;
  deletedAt?: string; // DateTime?
  eyeAid?: boolean;
  tuv: TuvType[];
  // tickets: Ticket[];
  // orders: Order[];
  // invoices: Invoice[];
  paymentMethods: StudentPaymentMethodType[];
  benefactors: BenefactorType[];
  instructors: InstructorType[];
  trainings: TrainingProgressType[];
  appointments: TrainingAppointmentType[];
  payments: TrainingPaymentType[];
  createdAt: string; // DateTime
  archivedAt?: string; // DateTime?
}
