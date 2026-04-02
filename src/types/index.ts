import { TrainingTestType } from '@/app/(dashboard)/fs-manager/exam-planner/[[...id]]/form-default-values';
import { CouponType } from '@/config/enums';
import { TClass } from '@/data/api/helper/fahrschule/class';
import { TPriceListEntryType } from '@/data/api/helper/fahrschule/finSuite/price-list-products';
import {
  DrivingAppointmentTypes,
  TrainingAppointmentStatus,
  TStudent,
} from 'store/fs-manager/types';

export interface Coupon {
  id: string;
  name: string;
  type: CouponType;
  slug: string;
  amount?: string;
  code?: string;
}

export interface Address {
  customerName?: string;
  phoneNumber?: string;
  country?: string;
  state?: string;
  city?: string;
  zip?: string;
  street?: string;
}

export interface GoogleMapLocation {
  lat?: number;
  lng?: number;
  street_number?: string;
  route?: string;
  street_address?: string;
  city?: string;
  state?: string;
  country?: string;
  zip?: string;
  formattedAddress?: string;
}

export type ProductColor = {
  name?: string;
  code?: string;
};

export interface CartItem {
  id: number;
  name: string;
  slug?: string;
  description?: string;
  image: string;
  color?: ProductColor | null;
  price: number;
  salePrice?: number;
  quantity: number;
  size: number;
  stock?: number;
  discount?: number;
}

export type Product = {
  id: number;
  slug?: string;
  title: string;
  description?: string;
  price: number;
  sale_price?: number;
  thumbnail: string;
  colors?: ProductColor[];
  sizes?: number[];
  base64?: string;
};

export type PosProduct = {
  id: number;
  name: string;
  description: string;
  image: string;
  price: number;
  salePrice: number;
  quantity: number;
  size: number;
  discount?: number;
  base64?: string;
};

export enum TEventType {
  Meeting = 'Meeting',
  Holiday = 'Holiday',
  Task = 'Task',
  Appointment = 'Appointment',
  Reminder = 'Reminder',
}
export interface CalendarEvent {
  id?: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  title: string;
  description?: string;
  location?: string;
  type?: DrivingAppointmentTypes & TEventType & TrainingTestType;
  participants?: string[];
  vehicles?: string[];
  isDraggable?: boolean;
  isResizable?: boolean;
  instructorId?: string;
  instructor?: string;
  student?: TStudent;
  student_id?: string;
  vehicle_id?: string;
  email_invoice?: boolean;
  units?: number;
  created_at?: Date;
  updated_at?: Date;
  status?: TrainingAppointmentStatus;
  product?: TPriceListEntryType;
  class?: TClass;
  /** Whether this is a pending booking request (not yet an appointment) */
  isPendingRequest?: boolean;
  /** Who initiated the pending request */
  initiatedBy?: 'STUDENT' | 'ADMIN' | 'INSTRUCTOR';
  /** Whether this appointment has been charged (payment processed) */
  isCharged?: boolean;
  /** Whether this appointment has been paid */
  isPaid?: boolean;
  /** Whether payment has been refunded */
  isRefunded?: boolean;
  /** Lesson price */
  price?: number | null;
  /** Instructor notes */
  instructorNotes?: string | null;
  /** General notes */
  notes?: string | null;
  /** Vehicle mileage recorded at lesson */
  vehicleMileage?: string | null;
  /** Reason for cancellation (if cancelled) */
  cancellationReason?: string | null;
}
