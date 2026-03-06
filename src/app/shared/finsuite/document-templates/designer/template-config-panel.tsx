'use client';

import { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import SelectDropdown from '@/components/ui/select-dropdown';
import MultiSelect from '@/components/ui/multi-select';
import SwitchComponent from '@/components/ui/switch-component';
import QuantityInput from '@/components/ui/quantity-input';
import { documentTemplatesApi } from '@/data/api/fs-manager/finSuite/document-templates-api';
import { QUERY_KEYS } from '@/config/query-config';
import { getDocumentTypeLabel } from '@/utils/document-types';
import { getDocumentStatusBadge } from '../columns';
import type {
  TDocumentTemplate,
  UpdateDocumentTemplateData,
  TDocumentTemplateStatus,
  TDocumentPriority,
} from '@/types/document-templates';

interface TemplateConfigPanelProps {
  template: TDocumentTemplate;
  onConfigChange: (data: Partial<UpdateDocumentTemplateData>, hasChanges: boolean) => void;
  t: (key: string, options?: Record<string, unknown>) => string;
}

export default function TemplateConfigPanel({
  template,
  onConfigChange,
  t,
}: TemplateConfigPanelProps) {
  // Local state for config fields
  const [name, setName] = useState(template.name);
  const [description, setDescription] = useState(template.description || '');
  const [priority, setPriority] = useState<TDocumentPriority>(template.priority);
  const [isRequired, setIsRequired] = useState(template.is_required);
  const [autoGenerate, setAutoGenerate] = useState(template.auto_generate);
  const [requiresSignature, setRequiresSignature] = useState(
    template.requires_signature
  );
  const [branchIds, setBranchIds] = useState<string[]>(
    template.branches?.map((b) => b.id) || []
  );
  const [applicableClasses, setApplicableClasses] = useState<string[]>(
    template.applicable_classes || []
  );
  const [legalBasis, setLegalBasis] = useState(template.legal_basis || '');
  const [retentionPeriodDays, setRetentionPeriodDays] = useState<number | undefined>(
    template.retention_period_days ?? undefined
  );
  const [templateVariables, setTemplateVariables] = useState(() => {
    try {
      return typeof template.template_variables === 'object'
        ? JSON.stringify(template.template_variables || {}, null, 2)
        : template.template_variables || '{}';
    } catch {
      return '{}';
    }
  });
  const [jsonError, setJsonError] = useState('');

  // Fetch dependencies
  const { data: dependencies } = useQuery({
    queryKey: [QUERY_KEYS.DOCUMENT_TEMPLATE_DEPENDENCIES],
    queryFn: documentTemplatesApi.getDependencies,
    staleTime: 5 * 60 * 1000,
  });

  // Build config changes and notify parent
  const getConfigChanges = useCallback((): { changes: Partial<UpdateDocumentTemplateData>; hasChanges: boolean } => {
    const changes: Partial<UpdateDocumentTemplateData> = {};
    let hasChanges = false;

    if (name !== template.name) { changes.name = name; hasChanges = true; }
    if (description !== (template.description || '')) { changes.description = description; hasChanges = true; }
    if (priority !== template.priority) { changes.priority = priority as any; hasChanges = true; }
    if (isRequired !== template.is_required) { changes.is_required = isRequired; hasChanges = true; }
    if (autoGenerate !== template.auto_generate) { changes.auto_generate = autoGenerate; hasChanges = true; }
    if (requiresSignature !== template.requires_signature) { changes.requires_signature = requiresSignature; hasChanges = true; }
    if (legalBasis !== (template.legal_basis || '')) { changes.legal_basis = legalBasis; hasChanges = true; }
    if (retentionPeriodDays !== (template.retention_period_days ?? undefined)) { changes.retention_period_days = retentionPeriodDays; hasChanges = true; }
    if (
      JSON.stringify(branchIds) !==
      JSON.stringify(template.branches?.map((b) => b.id) || [])
    ) { changes.branch_ids = branchIds; hasChanges = true; }
    if (
      JSON.stringify(applicableClasses) !==
      JSON.stringify(template.applicable_classes || [])
    ) { changes.applicable_classes = applicableClasses; hasChanges = true; }

    try {
      const parsed = JSON.parse(templateVariables || '{}');
      const original = JSON.stringify(template.template_variables || {});
      if (JSON.stringify(parsed) !== original) {
        changes.template_variables = parsed as Record<string, any>;
        hasChanges = true;
      }
    } catch {
      // Don't include if invalid JSON
    }

    return { changes, hasChanges };
  }, [name, description, priority, isRequired, autoGenerate, requiresSignature, legalBasis, retentionPeriodDays, branchIds, applicableClasses, templateVariables, template]);

  // Notify parent whenever config fields change
  useEffect(() => {
    const { changes, hasChanges } = getConfigChanges();
    onConfigChange(changes, hasChanges);
  }, [getConfigChanges]); // eslint-disable-line react-hooks/exhaustive-deps

  const branchOptions =
    dependencies?.branches.map((b) => ({
      value: b.id,
      name: b.name,
      label: b.name,
    })) || [];

  const classOptions =
    dependencies?.classes.map((c) => ({
      value: c.id,
      name: c.name,
      label: c.name,
      category: c.category,
    })) || [];

  const priorityOptions = [
    {
      value: 'HIGH',
      name: t('table.documentTemplates.form.metadata.priorities.HIGH'),
      label: t('table.documentTemplates.form.metadata.priorities.HIGH'),
    },
    {
      value: 'MEDIUM',
      name: t('table.documentTemplates.form.metadata.priorities.MEDIUM'),
      label: t('table.documentTemplates.form.metadata.priorities.MEDIUM'),
    },
    {
      value: 'LOW',
      name: t('table.documentTemplates.form.metadata.priorities.LOW'),
      label: t('table.documentTemplates.form.metadata.priorities.LOW'),
    },
  ];

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b border-gray-200 px-4 py-2">
        <span className="text-sm font-medium text-gray-700">
          {t('table.documentTemplates.designer.configuration')}
        </span>
      </div>

      {/* Config form */}
      <div className="flex flex-1 flex-col gap-5 overflow-auto p-4">
        {/* Template Info (read-only) */}
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">
                {t('table.documentTemplates.status')}
              </span>
              {getDocumentStatusBadge(
                template.status as TDocumentTemplateStatus,
                t
              )}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">
                {t('table.documentTemplates.documentType')}
              </span>
              <Badge variant="outline">
                {getDocumentTypeLabel(template.document_type, t)}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Version</span>
              <span className="font-mono text-xs">{template.version}</span>
            </div>
          </div>
        </div>

        {/* Name */}
        <Input
          label={t('table.documentTemplates.form.templateNameLabel')}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full"
        />

        {/* Description */}
        <Textarea
          label={t('table.documentTemplates.form.descriptionLabel')}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full"
        />

        {/* Priority */}
        <SelectDropdown
          name="priority"
          options={priorityOptions}
          value={priority}
          onChange={(val) => setPriority(val as TDocumentPriority)}
          label={t('table.documentTemplates.form.metadata.priorityLabel')}
          returnType="string"
          className="w-full"
        />

        {/* Branches */}
        <MultiSelect
          options={branchOptions}
          value={branchIds}
          onChange={(val) => setBranchIds(val as string[])}
          label={t('table.documentTemplates.form.metadata.branchesLabel')}
          placeholder={t(
            'table.documentTemplates.form.metadata.branchesPlaceholder'
          )}
          multiple
          searchable
          withCheckbox
          withChips
          clearable
          className="w-full"
        />

        {/* Applicable Classes */}
        <MultiSelect
          options={classOptions}
          value={applicableClasses}
          onChange={(val) => setApplicableClasses(val as string[])}
          label={t('table.documentTemplates.form.metadata.classesLabel')}
          placeholder={t(
            'table.documentTemplates.form.metadata.classesPlaceholder'
          )}
          multiple
          searchable
          withCheckbox
          withChips
          withSection
          clearable
          className="w-full"
        />

        {/* Legal Basis */}
        <Textarea
          label={t('table.documentTemplates.form.metadata.legalBasisLabel')}
          placeholder={t(
            'table.documentTemplates.form.metadata.legalBasisPlaceholder'
          )}
          value={legalBasis}
          onChange={(e) => setLegalBasis(e.target.value)}
          rows={3}
          className="w-full"
        />

        {/* Retention Period */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            {t('table.documentTemplates.form.metadata.retentionPeriodLabel')}
          </label>
          <QuantityInput
            min={1}
            defaultValue={retentionPeriodDays || 3650}
            onChange={(val) => setRetentionPeriodDays(val)}
            name="retention_period_days"
          />
          {retentionPeriodDays && retentionPeriodDays >= 365 && (
            <p className="mt-1 text-xs text-gray-500">
              ~{Math.round(retentionPeriodDays / 365)}{' '}
              {t(
                retentionPeriodDays >= 730
                  ? 'table.documentTemplates.form.metadata.retentionPeriodYearsPlural'
                  : 'table.documentTemplates.form.metadata.retentionPeriodYears'
              )}
            </p>
          )}
        </div>

        {/* Template Variables (JSON) */}
        <div>
          <Textarea
            label={t(
              'table.documentTemplates.form.metadata.templateVariablesLabel'
            )}
            placeholder={`{
  "studentName": "John Doe",
  "courseType": "Driving License"
}`}
            value={templateVariables}
            onChange={(e) => {
              setTemplateVariables(e.target.value);
              try {
                JSON.parse(e.target.value || '{}');
                setJsonError('');
              } catch {
                setJsonError('Invalid JSON format');
              }
            }}
            rows={5}
            error={jsonError || undefined}
            className="w-full font-mono text-sm"
          />
          <p className="mt-1 text-xs text-gray-500">
            {t('table.documentTemplates.form.metadata.templateVariablesHelp')}
          </p>
        </div>

        {/* Toggle Switches */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-gray-700">
            {t('table.documentTemplates.form.metadata.templateSettingsTitle')}
          </h4>

          <div className="space-y-3">
            <div>
              <SwitchComponent
                isSelected={isRequired}
                onValueChange={setIsRequired}
              >
                {t('table.documentTemplates.form.metadata.requiredLabel')}
              </SwitchComponent>
              <p className="mt-0.5 text-xs text-gray-500">
                {t('table.documentTemplates.form.metadata.requiredHelp')}
              </p>
            </div>

            <div>
              <SwitchComponent
                isSelected={autoGenerate}
                onValueChange={setAutoGenerate}
              >
                {t('table.documentTemplates.form.metadata.autoGenerateLabel')}
              </SwitchComponent>
              <p className="mt-0.5 text-xs text-gray-500">
                {t('table.documentTemplates.form.metadata.autoGenerateHelp')}
              </p>
            </div>

            <div>
              <SwitchComponent
                isSelected={requiresSignature}
                onValueChange={setRequiresSignature}
              >
                {t('table.documentTemplates.form.requiresSignatureLabel')}
              </SwitchComponent>
              <p className="mt-0.5 text-xs text-gray-500">
                {t(
                  'table.documentTemplates.form.metadata.requiresSignatureHelp'
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
