// ============ STEP ENUM ============

export enum BenefactorFormStep {
  General = 0,
  Address = 1,
  Business = 2,
}

// ============ STEP DEFINITIONS ============

export const BENEFACTOR_STEPS = [
  { id: 0, key: 'general' },
  { id: 1, key: 'address' },
  { id: 2, key: 'business' },
] as const;

// Step label keys for translations
export const STEP_LABEL_KEYS = ['general', 'address', 'business'] as const;
