import { TEventType } from '@/types';
import { DrivingAppointmentTypes } from 'store/fs-manager/types';
import { TrainingTestType } from '../pruefungsplaner/[[...id]]/form-default-values';

export let navigate = {
  PREVIOUS: 'ZURÜCK',
  NEXT: 'NÄCHSTE',
  TODAY: 'HEUTE',
  DATE: 'DATUM',
};

export let views = {
  MONTH: 'Monat',
  WEEK: 'Woche',
  WORK_WEEK: 'arbeits_woche',
  DAY: 'Tag',
  AGENDA: 'Tagesordnung',
  ALLDAY: 'Ganztägig',
  EVENT: 'Termin',
  NOEVENTSINRANGE: 'Keine Ereignisse im Bereich',
  SHOWMORE: 'mehr',
  TIME: 'ZEIT',
  TOMORROW: 'Morgen',
  YESTERDAY: 'Gestern',
};

export const eventColors: Record<
  TEventType | DrivingAppointmentTypes | TrainingTestType,
  string
> = {
  // General Event Types
  [TEventType.Meeting]: 'bg-blue-600',
  [TEventType.Holiday]: 'bg-green-600',
  [TEventType.Task]: 'bg-yellow-600',
  [TEventType.Appointment]: 'bg-red-600',
  [TEventType.Reminder]: 'bg-purple-600',

  // Driving Appointment Types
  [DrivingAppointmentTypes.BasicDrivingTask]: 'bg-teal-600',
  [DrivingAppointmentTypes.PracticeDrive]: 'bg-emerald-600',
  [DrivingAppointmentTypes.HighwayDrive]: 'bg-orange-600',
  [DrivingAppointmentTypes.CountryDrive]: 'bg-amber-600',
  [DrivingAppointmentTypes.NightDrive]: 'bg-indigo-600',
  [DrivingAppointmentTypes.GearShiftCompetence]: 'bg-cyan-600',
  [DrivingAppointmentTypes.MissedLesson]: 'bg-rose-600',
  [DrivingAppointmentTypes.Instruction]: 'bg-sky-600',
  [DrivingAppointmentTypes.SimulatorSession]: 'bg-lime-600',
  [DrivingAppointmentTypes.ManualTraining]: 'bg-secondary-600',

  // TEST TYPES
  [TrainingTestType.Practical]: 'bg-violet-600',
  [TrainingTestType.Theory]: 'bg-fuchsia-600',
};
