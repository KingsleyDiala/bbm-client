import { TTestPlan } from 'store/fs-manager/test-store';

export enum TrainingTestType {
  Theory = 'Theorie',
  Practical = 'Praxis',
}
export interface CreateTestPlannerBody {
  type: TrainingTestType;
  test_center: string;
  date: string;
  seats_available: number;
  seats_booked?: number; // Optional
  notes?: string; // Optional
  status?: DrivingTestPlanStatus;
  classes: string[];
}

export enum DrivingTestPlanStatus {
  Scheduled = 'Geplant',
  Completed = 'Abgeschlossen',
  Cancelled = 'Abgesagt',
  Postponed = 'Aufgeschoben',
  Archived = 'Archiviert',
}

export function TestPlanDefaultValues(
  testPlan?: TTestPlan | undefined
): CreateTestPlannerBody | {} {
  return {
    type: testPlan?.type,
    test_center: testPlan?.test_center?.id,
    date: (testPlan?.date && new Date(testPlan?.date)) || '',
    seats_available: testPlan?.seats_available.toString() ?? null,
    seats_booked: testPlan?.seats_booked,
    notes: testPlan?.notes || '',
    status: testPlan?.status || DrivingTestPlanStatus.Scheduled,
    classes: testPlan?.classes.map((x) => x.id) ?? '',
  };
}
