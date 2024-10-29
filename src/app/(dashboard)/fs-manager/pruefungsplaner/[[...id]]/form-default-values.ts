import { TTestPlannerStore } from 'store/fs-manager/test-store';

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
}

export enum DrivingTestPlanStatus {
  Scheduled = 'Geplant',
  Completed = 'Abgeschlossen',
  Cancelled = 'Abgesagt',
  Postponed = 'Aufgeschoben',
}

export function TestPlanDefaultValues(
  testPlan?: TTestPlannerStore | null | undefined
): CreateTestPlannerBody | {} {
  return {
    type: testPlan?.type,
    test_center: testPlan?.test_center?.id,
    date: (testPlan?.date && new Date(testPlan?.date)) || '',
    seats_available: testPlan?.seats_available.toString(),
    seats_booked: testPlan?.seats_booked || 0,
    notes: testPlan?.notes || '',
    status: testPlan?.status || DrivingTestPlanStatus.Scheduled,
  };
}
