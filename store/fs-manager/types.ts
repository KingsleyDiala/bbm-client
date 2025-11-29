import {
  TuvType,
  StudentPaymentMethodType,
  BenefactorType,
  TrainingPaymentType,
  TrainingProgressType,
} from './stammdaten/types';
import type { TClass } from '@/data/api/helper/fahrschule/class';
import type { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { TPriceList, TPriceListItem } from './finsuite/price-list-store';
import { TBranch } from '@/data/api/helper/fahrschule/branch';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import { TTestPlan } from './test-store';
import { TPaymentMethod } from '@/data/api/helper/fahrschule/payment-methods-data';
import { TrainingTestType } from '@/app/(dashboard)/fs-manager/pruefungsplaner/[[...id]]/form-default-values';
import { TCreditTransaction } from '@/data/api/helper/fahrschule/credit-transaction-data';
import { TPriceListEntryType } from '@/data/api/helper/fahrschule/finSuite/price-list-products';

export type TInstructor = {
  id: string; // VarChar(10)
  first_name: string; // VarChar(25)
  last_name: string; // VarChar(25)
  middle_name?: string | null; // Nullable, VarChar(25)
  gender: string; // VarChar(15)
  birthday: string | Date; // VarChar(10)
  email: string; // Unique, VarChar(50)
  telephone: string; // VarChar(20)
  address?: string | null; // Nullable, VarChar(80)
  city?: string | null; // Nullable, VarChar(30)
  postcode?: string | null; // Nullable, VarChar(10)
  training_classes?: string[]; // Array of VarChar(10)
  vehicles: TVehicle[]; // Array of related Vehicle type
  active_since?: Date | null; // Nullable DateTime
  active_till?: Date | null; // Nullable DateTime
  also_active_at: string; // VarChar(50)
  students?: TStudent[]; // Array of related Student type
  password?: string | null; // Nullable, VarChar(200)
  created_at: Date; // DateTime with default (now())
  deleted_at?: Date | null | undefined; // Nullable Timestamp
  training_appointments?: TTrainingAppointment[]; // Array of related TTrainingAppointment type
  archived_at?: Date | null; // Nullable Timestamp
  status: string; // VarChar(10)
  image_id?: string;
  country: string;
  salutation: string;
  classes: TClass[];
  additional_info?: string;
  image?: TFile;
  availability: TAvailability[];
};

export type TStudent = {
  id: string;
  first_name: string;
  last_name: string;
  middle_name: string;
  gender: string;
  birthday: string;
  email: string;
  telephone: string;
  address: string;
  city: string;
  postcode: string;
  registered_at?: string;
  branch?: TBranch;
  branch_id?: string;
  place_of_birth?: string;
  salutation?: string;
  title?: string;
  issue_type: string;
  price_list?: TPriceList;
  price_list_id: string;
  language?: string;
  citizenship?: string;
  country?: string;
  application_date?: string;
  expiration_date?: string;
  registration_date?: string;
  return_number?: string;
  test_center?: string;
  extra_personal_info?: string;
  extra_training_info?: string;
  visual_aid?: boolean;
  total?: number;
  to_pay?: number;
  balance?: number;
  status?: string;
  deleted_at?: string;
  eye_aid?: boolean;
  tuvs?: TuvType[];
  tickets?: Ticket[];
  orders?: Order[];
  invoices?: Invoice[];
  payment_methods?: StudentPaymentMethodType[];
  benefactors?: BenefactorType[];
  driving_instructors?: TInstructor[];
  trainings_progress?: TrainingProgressType[];
  appointments?: TTrainingAppointment[];
  payments?: TrainingPaymentType[];
  classes: TClass[];
  credit_transactions: TCreditTransaction[];
  created_at: string;
  archived_at?: string;
  image?: TFile;
  image_id?: string;
  courses?: TTrainingCourse[];
  class: string;
  tests: TTestPlan[];
};

export type TAvailability = {
  id: string; // Matches Int in Prisma
  day: Day; // Assuming Day is an enum or type defined elsewhere
  is_available: boolean; // Adjusted to camelCase for TypeScript conventions
  from_time: string; // Matches String in Prisma
  till_time: string; // Matches String in Prisma
  created_at: Date; // Matches DateTime in Prisma
  deleted_at?: Date | null; // Matches optional DateTime in Prisma
  instructor: TInstructor; // Matches DrivingInstructor relation
  instructor_id: string; // Matches instructor_id in Prisma
};

type Ticket = {
  // Define the properties of the Ticket type if not already defined
};

type Order = {
  // Define the properties of the Order type if not already defined
};

type Invoice = {
  // Define the properties of the Invoice type if not already defined
};

export type TTrainingPayment = {
  id: string;
  subject: string;
  price: number;
  class_id?: string | null;
  student_id: string;
  created_at: Date;
  deleted_at?: Date | null;
  archived_at?: Date | null;
  training_appointment_id?: string | null;
  class?: TClass | null;
  student: TStudent;
  training_appointment?: TTrainingAppointment | null;
  payment_method: TPaymentMethod[];
};

export type TTrainingAppointment = {
  id: string;
  type: DrivingAppointmentTypes & TrainingTestType;
  start: string;
  end: string;
  units: string;
  status: TrainingAppointmentStatus | string;
  price?: number | null;
  instructor_id?: string | null;
  created_at?: string | null;
  deleted_at?: string | null;
  student_id: string;
  instructor_notes?: string;
  signature_id?: string;
  vehicle_mileage?: string;
  signature?: File;
  archived_at?: string | null;
  updated_at?: string | undefined;
  vehicle_id?: string | null;
  class_id?: string | null;
  notes?: string | null;
  class?: TClass | null;
  test_info_id?: string | null;
  instructor?: TInstructor | null;
  student: TStudent;
  test_info: TTestPlan;
  vehicle?: TVehicle | null;
  payments: TTrainingPayment[];
  email_invoice: boolean;
  product_id?: string;
  product: TPriceListEntryType;
};

export enum TrainingAppointmentStatus {
  PLANNED = 'PLANNED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  PENDING = 'PENDING',
  PASSED = 'PASSED',
  FAILED = 'FAILED',
  ARCHIVED = 'ARCHIVED',
  RESCHEDULED = 'RESCHEDULED',
  MISSED = 'MISSED',
}

type TVehicle = {
  id: string; // VarChar(50)
  name: string; // Unique, VarChar(100)
  license_plate: string; // Unique, VarChar(20)
  chassis_no: string; // VarChar(50)
  transmission: string; // VarChar(10)
  driving_instructors: TInstructor[]; // Array of related DrivingInstructor type
  appointments: TTrainingAppointment[]; // Array of related TTrainingAppointment type
  classes: TClass[]; // Array of related Class type
  status: string; // VarChar(30)
  created_at: Date; // DateTime with default (now())
  deleted_at?: Date | null; // Nullable Timestamp
  archived_at?: Date | null; // Nullable Timestamp
  current_millage: string;
};

export enum EntryTypes {
  Grundbetrag = 'Grundbetrag',
  GrundbetragErweiterung = 'Grundbetrag Erweiterung',
  GrundbetragUmschreibung = 'Grundbetrag Umschreibung',
  GrundbetragAufstieg = 'Grundbetrag Aufstieg',
  GrundbetragWiedererteilung = 'Grundbetrag Wiedererteilung',
  LehrmaterialGrundbetragFahrschulwechsel = 'Lehrmaterial Grundbetrag Fahrschulwechsel',
  Grundfahraufgabe = 'Grundfahraufgabe',
  Übungsfahrt = 'Übungsfahrt',
  ÜbungsfahrtTyp1 = 'Übungsfahrt Typ 1',
  ÜbungsfahrtTyp2 = 'Übungsfahrt Typ 2',
  Überlandfahrt = 'Überlandfahrt',
  Autobahnfahrt = 'Autobahnfahrt',
  Beleuchtungsfahrt = 'Beleuchtungsfahrt',
  Prüfungsfahrt = 'Prüfungsfahrt',
  Testfahrt = 'Testfahrt',
  PraktischeÜbung = 'Praktische Übung',
  Beobachtungsfahrt = 'Beobachtungsfahrt',
  SonstigeFehlstunde = 'Sonstige/Fehlstunde',
  Unterweisung = 'Unterweisung',
  Simulatorstunde = 'Simulatorstunde',
  TheoretischePrüfung = 'Theoretische Prüfung',
  PraktischePrüfung = 'Praktische Prüfung',
  RetourgebührBank = 'Retourgebühr Bank',
  TÜVGebührTheorie = 'TÜV Gebühr Theorie',
  TÜVGebührPraxis = 'TÜV Gebühr Praxis',
  SonstigeKosten = 'Sonstige Kosten',
}

export type TTaxRate = {
  id: string;
  rate: number;
  description: string;
  applicable_rules: string;
  is_active: boolean;
  created_at: Date;
  archived_at?: Date | null;
  deleted_at?: Date | null;
  priceList_items: TPriceListItem[];
};

export enum DrivingAppointmentTypes {
  BasicDrivingTask = 'Grundfahraufgabe',
  PracticeDrive = 'Übungsfahrt',
  HighwayDrive = 'Autobahnfahrt',
  CountryDrive = 'Überlandfahrt',
  NightDrive = 'Nachtfahrt',
  GearShiftCompetence = 'Schaltkompetenz',
  MissedLesson = 'Fehlstunde',
  Instruction = 'Unterweisung',
  SimulatorSession = 'Simulatorstunde',
  ManualTraining = 'Schaltstunde',
}

export enum TrainingTestAppointmentStatus {
  Pending = 'Ausstehend',
  Failed = 'Gescheitert',
  Passed = 'Bestanden',
  Cancelled = 'Abgesagt',
  Missed = 'Verpasst',
}

export enum TrainingTestAppointmentTypes {
  Theory = 'Theorie',
  Practical = 'Praxis',
}
