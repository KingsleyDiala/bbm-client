import type { TBranch } from '@/data/api/helper/fahrschule/branch';

interface InstructorBranchEntity {
  branches?: Array<TBranch | { id: string; name: string }>;
  first_name?: string;
  last_name?: string;
}

interface StudentBranchEntity {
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
    instructor?: InstructorBranchEntity;
    student?: StudentBranchEntity;
    vehicle?: VehicleEntity;
  },
  t: (key: string, params?: Record<string, unknown>) => string
): string[] {
  const warnings: string[] = [];
  const iBranches = entities.instructor?.branches ?? [];
  const iBranchIds = new Set(iBranches.map((b) => b.id));
  const sBranch = entities.student?.branch;

  // Instructor vs Student branch mismatch
  if (iBranches.length > 0 && sBranch && !iBranchIds.has(sBranch.id)) {
    warnings.push(
      t('branchWarnings.instructorStudentMismatch', {
        instructorName: `${entities.instructor?.first_name ?? ''} ${entities.instructor?.last_name ?? ''}`.trim(),
        instructorBranch: iBranches.map((b) => b.name).join(', '),
        studentName: `${entities.student?.first_name ?? ''} ${entities.student?.last_name ?? ''}`.trim(),
        studentBranch: sBranch.name,
      })
    );
  }

  // Vehicle vs Instructor branch mismatch
  if (entities.vehicle?.branches?.length && iBranches.length > 0) {
    if (!entities.vehicle.branches.some((b) => iBranchIds.has(b.id))) {
      warnings.push(
        t('branchWarnings.vehicleInstructorMismatch', {
          vehicleName: entities.vehicle.name ?? '',
          vehicleBranches: entities.vehicle.branches
            .map((b) => b.name)
            .join(', '),
          instructorBranch: iBranches.map((b) => b.name).join(', '),
        })
      );
    }
  }

  return warnings;
}

/**
 * Check if any students in a list have a branch mismatch with an instructor.
 * Returns students whose branch is not in any of the instructor's branches.
 */
export function getStudentBranchMismatches(
  instructorBranches: Array<{ id: string; name: string }> | null | undefined,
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
  if (!instructorBranches || instructorBranches.length === 0) return [];

  const branchIds = new Set(instructorBranches.map((b) => b.id));

  return students
    .filter((s) => s.branch && !branchIds.has(s.branch.id))
    .map((s) => ({
      id: s.id,
      name: `${s.first_name ?? ''} ${s.last_name ?? ''}`.trim(),
      studentBranch: s.branch!.name,
    }));
}
