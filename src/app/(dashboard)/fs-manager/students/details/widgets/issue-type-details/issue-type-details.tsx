'use client';

import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import type { TStudent } from 'store/fs-manager/types';
import { motion, AnimatePresence } from 'framer-motion';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useCommonTranslation, useFormsTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/utils/format-date';

const ISSUE_TYPE_KEYS: Record<string, string> = {
  FIRST_ISSUE: 'firstIssue',
  EXTENSION: 'extension',
  CONVERSION: 'conversion',
  REISSUANCE: 'reissuance',
  SCHOOL_TRANSFER: 'schoolTransfer',
  CLASS_UPGRADE: 'classUpgrade',
  KEY_NUMBER: 'keyNumber',
  RENEWAL: 'renewal',
  PROFESSIONAL_QUALIFICATION: 'professionalQualification',
};

const SECTION_TITLE_KEYS: Record<string, string> = {
  REISSUANCE: 'reissuanceDetails',
  SCHOOL_TRANSFER: 'schoolTransferDetails',
  CLASS_UPGRADE: 'classUpgradeDetails',
  KEY_NUMBER: 'keyNumberDetails',
  RENEWAL: 'renewalDetails',
  PROFESSIONAL_QUALIFICATION: 'professionalQualificationDetails',
};

interface IssueTypeDetailsProps {
  student: TStudent | undefined;
}

const IssueTypeDetails: React.FC<IssueTypeDetailsProps> = ({ student }) => {
  const { t } = useCommonTranslation();
  const { t: tForms } = useFormsTranslation();
  const { isOpen, toggleDisclosure } = useDisclosureState(
    'student-detail-view',
    'issue-type-details',
    true
  );

  const issueType = student?.issue_type;

  // Only show for issue types that have additional fields
  const hasDetails =
    issueType &&
    [
      'REISSUANCE',
      'SCHOOL_TRANSFER',
      'CLASS_UPGRADE',
      'KEY_NUMBER',
      'RENEWAL',
      'PROFESSIONAL_QUALIFICATION',
    ].includes(issueType);

  if (!hasDetails) return null;

  const sectionTitleKey = SECTION_TITLE_KEYS[issueType!];
  const sectionTitle = sectionTitleKey
    ? tForms(`studentRegistration.labels.${sectionTitleKey}` as any)
    : issueType;

  const formatDateValue = (value?: string) => {
    if (!value) return '------';
    try {
      return formatDate(new Date(value));
    } catch {
      return '------';
    }
  };

  const OPTION_KEY_MAP: Record<string, string> = {
    COURT_REVOCATION: 'courtRevocation',
    ADMINISTRATIVE_REVOCATION: 'administrativeRevocation',
    VOLUNTARY_SURRENDER: 'voluntarySurrender',
    INITIAL_QUALIFICATION: 'initial',
    REFRESHER: 'refresher',
    B196: 'b196',
    B96: 'b96',
  };

  const translateOption = (namespace: string, value?: string) => {
    if (!value) return '------';
    const key = OPTION_KEY_MAP[value] ?? value;
    return tForms(
      `studentRegistration.options.${namespace}.${key}` as any
    ) || value;
  };

  return (
    <div className="w-full overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800"
            >
              <h2>{sectionTitle}</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key="issue-type-details"
                  initial={{ opacity: 0, height: 1 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="relative flex flex-wrap justify-between gap-6 px-5 py-6">
                    {issueType === 'REISSUANCE' && (
                      <ReissuanceFields
                        student={student}
                        tForms={tForms}
                        t={t}
                        formatDateValue={formatDateValue}
                        translateOption={translateOption}
                      />
                    )}
                    {issueType === 'SCHOOL_TRANSFER' && (
                      <SchoolTransferFields
                        student={student}
                        tForms={tForms}
                        formatDateValue={formatDateValue}
                      />
                    )}
                    {issueType === 'CLASS_UPGRADE' && (
                      <ClassUpgradeFields
                        student={student}
                        tForms={tForms}
                        t={t}
                        formatDateValue={formatDateValue}
                      />
                    )}
                    {issueType === 'KEY_NUMBER' && (
                      <KeyNumberFields
                        student={student}
                        tForms={tForms}
                        translateOption={translateOption}
                      />
                    )}
                    {issueType === 'RENEWAL' && (
                      <RenewalFields
                        student={student}
                        tForms={tForms}
                        formatDateValue={formatDateValue}
                      />
                    )}
                    {issueType === 'PROFESSIONAL_QUALIFICATION' && (
                      <ProfQualFields
                        student={student}
                        tForms={tForms}
                        translateOption={translateOption}
                      />
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </Disclosure>
    </div>
  );
};

/* ── Field Row helper ──────────────────────────────────── */
function FieldRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="relative flex w-[30%] min-w-[350px] items-center">
      <h5 className="h-fit w-[40%] text-sm font-bold">{label}:</h5>
      <p className="truncate text-sm text-gray-700">{value}</p>
    </div>
  );
}

/* ── Shared prop types ─────────────────────────────────── */
type TranslateFn = (key: any) => string;
interface BaseFieldProps {
  student: TStudent | undefined;
  tForms: TranslateFn;
}
interface WithDateFormat {
  formatDateValue: (value?: string) => string;
}
interface WithTranslateOption {
  translateOption: (namespace: string, value?: string) => string;
}
interface WithCommonT {
  t: TranslateFn;
}

/* ── REISSUANCE ─────────────────────────────────────────── */
function ReissuanceFields({
  student,
  tForms,
  t,
  formatDateValue,
  translateOption,
}: BaseFieldProps & WithDateFormat & WithTranslateOption & WithCommonT) {
  return (
    <>
      <FieldRow
        label={tForms('studentRegistration.labels.reissuanceSubType')}
        value={translateOption(
          'reissuanceSubType',
          student?.reissuance_sub_type
        )}
      />
      <FieldRow
        label={tForms('studentRegistration.labels.sperrfristEnd')}
        value={formatDateValue(student?.sperrfrist_end)}
      />
      <FieldRow
        label={tForms('studentRegistration.labels.mpuRequired')}
        value={
          student?.mpu_required !== undefined
            ? student.mpu_required
              ? t('yes')
              : t('no')
            : '------'
        }
      />
      <FieldRow
        label={tForms('studentRegistration.labels.mpuCompletedAt')}
        value={formatDateValue(student?.mpu_completed_at)}
      />
      <FieldRow
        label={tForms('studentRegistration.labels.revocationDate')}
        value={formatDateValue(student?.revocation_date)}
      />
      <FieldRow
        label={tForms('studentRegistration.labels.revocationAuthority')}
        value={student?.revocation_authority || '------'}
      />
    </>
  );
}

/* ── SCHOOL TRANSFER ────────────────────────────────────── */
function SchoolTransferFields({
  student,
  tForms,
  formatDateValue,
}: BaseFieldProps & WithDateFormat) {
  return (
    <>
      <FieldRow
        label={tForms('studentRegistration.labels.previousSchoolName')}
        value={student?.previous_school_name || '------'}
      />
      <FieldRow
        label={tForms('studentRegistration.labels.previousSchoolCity')}
        value={student?.previous_school_city || '------'}
      />
      <FieldRow
        label={tForms('studentRegistration.labels.transferCertificateDate')}
        value={formatDateValue(student?.transfer_certificate_date)}
      />
      <FieldRow
        label={tForms('studentRegistration.labels.previousApplicationRef')}
        value={student?.previous_application_ref || '------'}
      />
    </>
  );
}

/* ── CLASS UPGRADE ──────────────────────────────────────── */
function ClassUpgradeFields({
  student,
  tForms,
  t,
  formatDateValue,
}: BaseFieldProps & WithDateFormat & WithCommonT) {
  return (
    <>
      <FieldRow
        label={tForms('studentRegistration.labels.upgradeFromClass')}
        value={student?.upgrade_from_class?.name || '------'}
      />
      <FieldRow
        label={tForms('studentRegistration.labels.upgradeHoldingSince')}
        value={formatDateValue(student?.upgrade_holding_since)}
      />
      <FieldRow
        label={tForms('studentRegistration.labels.upgradeQualifiesShort')}
        value={
          student?.upgrade_qualifies_short !== undefined
            ? student.upgrade_qualifies_short
              ? t('yes')
              : t('no')
            : '------'
        }
      />
    </>
  );
}

/* ── KEY NUMBER ─────────────────────────────────────────── */
function KeyNumberFields({ student, tForms, translateOption }: BaseFieldProps & WithTranslateOption) {
  return (
    <FieldRow
      label={tForms('studentRegistration.labels.keyNumberType')}
      value={translateOption('keyNumberType', student?.key_number_type)}
    />
  );
}

/* ── RENEWAL ────────────────────────────────────────────── */
function RenewalFields({ student, tForms, formatDateValue }: BaseFieldProps & WithDateFormat) {
  return (
    <FieldRow
      label={tForms('studentRegistration.labels.renewalExpiryDate')}
      value={formatDateValue(student?.renewal_expiry_date)}
    />
  );
}

/* ── PROFESSIONAL QUALIFICATION ─────────────────────────── */
function ProfQualFields({ student, tForms, translateOption }: BaseFieldProps & WithTranslateOption) {
  return (
    <>
      <FieldRow
        label={tForms('studentRegistration.labels.profQualType')}
        value={translateOption('profQualType', student?.prof_qual_type)}
      />
      <FieldRow
        label={tForms('studentRegistration.labels.modulesCompleted')}
        value={
          student?.prof_qual_modules_completed !== undefined
            ? `${student.prof_qual_modules_completed} / 5`
            : '------'
        }
      />
    </>
  );
}

export default IssueTypeDetails;
