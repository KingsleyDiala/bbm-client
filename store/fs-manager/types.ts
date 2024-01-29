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
};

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

export interface StudentPaymentMethodType  {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  deletedAt?: string;
  students: StudentType[];
  archivedAt?: string;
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
