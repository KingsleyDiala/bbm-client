import type { TBranch } from '@/data/api/helper/fahrschule/branch';

interface BranchEntity {
  branch?: TBranch | { id: string; name: string } | null;
  first_name?: string;
  last_name?: string;
}

interface VehicleEntity {
  branches?: Array<{ id: string; name: string }>;
  name?: string;
}

/**
 * Check for branch mismatches between instructor, student, and vehicle.
 * Returns an array of warning messages (empty = no mismatches).
 */
export function getBranchMismatchWarnings(
  entities: {
    instructor?: BranchEntity;
    student?: BranchEntity;
    vehicle?: VehicleEntity;
  },
  t: (key: string, params?: Record<string, unknown>) => string
): string[] {
  const warnings: string[] = [];
  const iBranch = entities.instructor?.branch;
  const sBranch = entities.student?.branch;

  // Instructor vs Student branch mismatch
  if (iBranch && sBranch && iBranch.id !== sBranch.id) {
    warnings.push(
      t('branchWarnings.instructorStudentMismatch', {
        instructorName: `${entities.instructor?.first_name ?? ''} ${entities.instructor?.last_name ?? ''}`.trim(),
        instructorBranch: iBranch.name,
        studentName: `${entities.student?.first_name ?? ''} ${entities.student?.last_name ?? ''}`.trim(),
        studentBranch: sBranch.name,
      })
    );
  }

  // Vehicle vs Instructor branch mismatch
  if (entities.vehicle?.branches?.length && iBranch) {
    if (!entities.vehicle.branches.some((b) => b.id === iBranch.id)) {
      warnings.push(
        t('branchWarnings.vehicleInstructorMismatch', {
          vehicleName: entities.vehicle.name ?? '',
          vehicleBranches: entities.vehicle.branches
            .map((b) => b.name)
            .join(', '),
          instructorBranch: iBranch.name,
        })
      );
    }
  }

  return warnings;
}

/**
 * Check if any students in a list have a branch mismatch with an instructor.
 * Returns students that are in a different branch.
 */
export function getStudentBranchMismatches(
  instructorBranch: { id: string; name: string } | null | undefined,
  students: Array<{
    id: string;
    first_name?: string;
    last_name?: string;
    branch?: { id: string; name: string } | null;
  }>
): Array<{
  id: string;
  name: string;
  studentBranch: string;
}> {
  if (!instructorBranch) return [];

  return students
    .filter((s) => s.branch && s.branch.id !== instructorBranch.id)
    .map((s) => ({
      id: s.id,
      name: `${s.first_name ?? ''} ${s.last_name ?? ''}`.trim(),
      studentBranch: s.branch!.name,
    }));
}
