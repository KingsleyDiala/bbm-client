import { TrainingAppointmentType, TuvType, StudentPaymentMethodType, BenefactorType, TrainingPaymentType, TrainingProgressType } from "./stammdaten/types";

export type InstructorType = {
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

export type StudentType = {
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
  branch?: Branch;
  branch_id?: string;
  place_of_birth?: string;
  salutation?: string;
  title?: string;
  issue_type?: string;
  price_list?: string;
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
  paid?: number;
  balance?: number;
  status?: string;
  deleted_at?: Date;
  eye_aid?: boolean;
  tuvs?: TuvType[];
  tickets?: Ticket[];
  orders?: Order[];
  invoices?: Invoice[];
  payment_methods?: StudentPaymentMethodType[];
  benefactors?: BenefactorType[];
  driving_instructors?: DrivingInstructor[];
  trainings?: TrainingProgressType[];
  appointments?: TrainingAppointment[];
  payments?: TrainingPaymentType[];
  classes?: Class[];
  created_at: Date;
  archived_at?: Date;
  images?: Image;
  image_id?: string;
  courses?: TrainingCourse[];
};


type Branch = {
  // Define the properties of the Branch type if not already defined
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

type DrivingInstructor = {
  // Define the properties of the DrivingInstructor type if not already defined
};

type TrainingAppointment = {
  // Define the properties of the TrainingAppointment type if not already defined
};

type Class = {
  // Define the properties of the Class type if not already defined
};

type Image = {
  // Define the properties of the Image type if not already defined
};

type TrainingCourse = {
  // Define the properties of the TrainingCourse type if not already defined
};

