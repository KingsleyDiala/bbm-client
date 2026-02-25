import { TTestPlan } from 'store/fs-manager/test-store';

// Enum with API values - use these for form submission
export enum TrainingTestType {
  Theory = 'THEORY',
  Practical = 'PRACTICAL',
}

// Display labels for localization
export const TrainingTestTypeLabels = {
  de: {
    [TrainingTestType.Theory]: 'Theorie',
    [TrainingTestType.Practical]: 'Praxis',
  },
  en: {
    [TrainingTestType.Theory]: 'Theory',
    [TrainingTestType.Practical]: 'Practical',
  },
};

export interface CreateTestPlannerBody {
  type: TrainingTestType;
  test_center: string;
  date: string;
  seats_available: number;
  seats_booked?: number; // Optional
  notes?: string; // Optional
  status?: DrivingTestPlanStatus;
  classes: string[];
  branches?: string[];
}

export enum DrivingTestPlanStatus {
  Scheduled = 'Geplant',
  Completed = 'Abgeschlossen',
  Cancelled = 'Abgesagt',
  Postponed = 'Aufgeschoben',
  Archived = 'Archiviert',
}

// Display labels for status localization
export const DrivingTestPlanStatusLabels = {
  de: {
    [DrivingTestPlanStatus.Scheduled]: 'Geplant',
    [DrivingTestPlanStatus.Completed]: 'Abgeschlossen',
    [DrivingTestPlanStatus.Cancelled]: 'Abgesagt',
    [DrivingTestPlanStatus.Postponed]: 'Aufgeschoben',
    [DrivingTestPlanStatus.Archived]: 'Archiviert',
  },
  en: {
    [DrivingTestPlanStatus.Scheduled]: 'Scheduled',
    [DrivingTestPlanStatus.Completed]: 'Completed',
    [DrivingTestPlanStatus.Cancelled]: 'Cancelled',
    [DrivingTestPlanStatus.Postponed]: 'Postponed',
    [DrivingTestPlanStatus.Archived]: 'Archived',
  },
};

export function TestPlanDefaultValues(
  testPlan?: TTestPlan | undefined
): CreateTestPlannerBody | {} {
  return {
    type: testPlan?.type,
    test_center: testPlan?.test_center?.id,
    date: (testPlan?.date && new Date(testPlan?.date)) || '',
    seats_available: testPlan?.seats_available ?? 1,
    seats_booked: testPlan?.seats_booked,
    notes: testPlan?.notes || '',
    status: testPlan?.status || DrivingTestPlanStatus.Scheduled,
    classes: testPlan?.classes.map((x) => x.id) ?? [],
    branches: testPlan?.branches?.map((x: any) => x.id) ?? [],
  };
}
