import type {
  ExistingLicense,
  CreateExistingLicensePayload,
} from '@/data/api/fs-manager/student-class-api';
import type { ValidateEligibilityResponse } from '@/app/(dashboard)/fs-manager/fahrschueler/register/types';

// Shared class option type for multi-select dropdowns
// Uses index signature to be compatible with MultiSelectOption
export interface ClassOption {
  value: string;
  name: string;
  label: string;
  key: string;
  category?: string;
  [key: string]: unknown;
}

// Props for ExistingLicenseFormModal
export interface ExistingLicenseFormModalProps {
  studentName: string;
  classOptions: ClassOption[];
  license?: ExistingLicense;
  isResubmit?: boolean;
  onSubmit: (data: CreateExistingLicensePayload) => Promise<void>;
  onClose: () => void;
}

// Props for RejectLicenseModal
export interface RejectLicenseModalProps {
  license: ExistingLicense;
  studentName: string;
  onSubmit: (reason: string) => Promise<void>;
  onClose: () => void;
}

// Props for EligibilityResultsCard
export interface EligibilityResultsCardProps {
  result: ValidateEligibilityResponse;
}
