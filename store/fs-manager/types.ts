import {
  TuvType,
  StudentPaymentMethodType,
  BenefactorType,
  TrainingProgressType,
} from './master-data/types';
import type { TClass } from '@/data/api/helper/fahrschule/class';
import type { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { TPriceList, TPriceListItem } from './finsuite/price-list-store';
import { TBranch } from '@/data/api/helper/fahrschule/branch';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import { TTestPlan } from './test-store';
import { TrainingTestType } from '@/app/(dashboard)/fs-manager/exam-planner/[[...id]]/form-default-values';
import {
  TCreditTransaction,
  TTrainingInvoice,
} from '@/data/api/helper/fahrschule/credit-transaction-data';
import { TPriceListEntryType } from '@/data/api/helper/fahrschule/finSuite/price-list-products';

export enum Day {
  Montag = 'Montag',
  Dienstag = 'Dienstag',
  Mittwoch = 'Mittwoch',
  Donnerstag = 'Donnerstag',
  Freitag = 'Freitag',
  Samstag = 'Samstag',
  Sonntag = 'Sonntag',
}

export enum StudentStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  QUIT = 'QUIT',
  TRANSFERRED_OUT = 'TRANSFERRED_OUT',
  TRANSFERRED_IN = 'TRANSFERRED_IN',
  COMPLETED = 'COMPLETED',
  SUSPENDED = 'SUSPENDED',
  ARCHIVED = 'ARCHIVED',
}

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
  languages?: string[];
  image?: TFile;
  availability: TAvailability[];
  branches: TBranch[];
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
  languages?: string[];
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
  // Guardian information (for minors)
  guardian_name?: string;
  guardian_phone?: string;
  guardian_email?: string;
  guardian_relationship?: string;
  second_guardian_name?: string;
  second_guardian_phone?: string;
  second_guardian_relationship?: string;
  // Issue-type-specific fields
  reissuance_sub_type?: string;
  sperrfrist_end?: string;
  mpu_required?: boolean;
  mpu_completed_at?: string;
  revocation_date?: string;
  revocation_authority?: string;
  previous_school_name?: string;
  previous_school_city?: string;
  transfer_certificate_date?: string;
  previous_application_ref?: string;
  upgrade_from_class_id?: string;
  upgrade_from_class?: TClass;
  upgrade_holding_since?: string;
  upgrade_qualifies_short?: boolean;
  key_number_type?: string;
  renewal_expiry_date?: string;
  prof_qual_type?: string;
  prof_qual_modules_completed?: number;
  paid?: number;
  to_pay?: number;
  total?: number;
  status?: StudentStatus | string;
  deleted_at?: string;
  eye_aid?: boolean;
  tuvs?: TuvType[];
  invoices?: TTrainingInvoice[];
  payment_methods?: StudentPaymentMethodType[];
  benefactors?: BenefactorType[];
  driving_instructors?: TInstructor[];
  trainings_progress?: TrainingProgressType[];
  appointments?: TTrainingAppointment[];
  classes: TClass[];
  credit_transactions: TCreditTransaction[];
  // New unified balance fields from CreditTransaction system
  balance: number; // Current credit balance (positive = credit, negative = owes)
  booking_restricted: boolean; // Whether booking is blocked
  restriction_reason: string | null; // Reason for restriction (if any)
  credit_limit: number | null; // Individual credit limit for this student
  created_at: string;
  archived_at?: string;
  image?: TFile;
  image_id?: string;
  courses?: TTrainingCourse[];
  class: string;
  tests: TTestPlan[];
};

export type TAvailability = {
  id: string;
  day: Day;
  is_available: boolean;
  from_time: string;
  till_time: string;
  created_at: Date;
  deleted_at?: Date | null;
  instructor: TInstructor;
  instructor_id: string;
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
  email_invoice: boolean;
  product_id?: string;
  product: TPriceListEntryType;
  /** Whether the appointment has been charged (payment processed) */
  is_charged?: boolean;
  /** Whether payment was received */
  is_paid?: boolean;
  /** Whether a refund was processed */
  is_payment_refunded?: boolean;
  /** Reason for cancellation (if cancelled) */
  cancellation_reason?: string | null;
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
