/**
 * Document Layout Configuration Form
 *
 * API Flow:
 * 1. GET /api/v1/documents/layout-config/defaults
 *    - Provides: Form structure, dropdown options, validation constraints
 *    - Used for: Building form UI, creating validation schema
 *
 * 2. GET /api/v1/documents/layout-config
 *    - Provides: Current saved configuration values
 *    - Used for: Pre-filling form with user's existing settings
 *
 * 3. PATCH /api/v1/documents/layout-config
 *    - Purpose: Save/update configuration
 *    - Triggered: On form submit
 *
 * Form State Management:
 * - Uses react-hook-form with Controller pattern
 * - Form defaults prioritize: currentConfig → API defaults → empty
 * - isDirty automatically tracked by react-hook-form
 * - Submit button disabled when form is pristine (!isDirty)
 */

import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import QuantityInput from '@/components/ui/quantity-input';
import SelectDropdown from '@/components/ui/select-dropdown';
import { FileInput } from '@/components/ui/file-input';
import toast from 'react-hot-toast';
import { useQuery } from 'react-query';
import { QUERY_KEYS } from '@/config/query-config';
import {
  LogoPosition,
  LogoType,
  ValidationHelpers,
  DocumentLayoutConfiguration,
  DefaultLayoutConfigResponse,
} from '@/types/document-layout-config';
import { DefaultValueUtils } from './defaultValues';
import { createFormSchema, FormData } from './schema';
import { documentLayoutConfigApi } from '@/data/api/fs-manager/finSuite/document-layout-config-api';
import { isAxiosError } from 'axios';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import ApiError from '@/components/ui/api-error';
import FormGroup from '@/app/shared/form-group';
import FormFooter from '@/components/form-footer';
import { useCommonTranslation } from '@/hooks/use-translation';
import compareObjects from '@/utils/compare-objects';
import { formatFileSize } from '@/utils/file-size';

/**
 * Get form default values following the API flow:
 * 1. Use current config (from GET /api/v1/documents/layout-config) to pre-fill form with saved values
 * 2. Fall back to defaults (from GET /api/v1/documents/layout-config/defaults) if no saved config exists
 *
 * @param currentConfig - Current saved configuration (used to pre-fill form)
 * @param defaults - API defaults (used only if no saved config exists)
 */
const getFormDefaultValues = (
  currentConfig?: DocumentLayoutConfiguration | null,
  defaults?: DefaultLayoutConfigResponse | null
): Partial<FormData> => {
  // Priority 1: Use saved configuration to pre-fill the form
  if (currentConfig) {
    return {
      logo_position: currentConfig.logo_position,
      logo_type: currentConfig.logo_type || undefined,
      page_margins: ValidationHelpers.parsePageMargins(
        currentConfig.page_margins
      ),
      logo_file: undefined, // File inputs are always undefined initially
    };
  }

  // Priority 2: Use API defaults if no saved configuration exists
  if (defaults?.default_logo_position && defaults?.default_page_margins) {
    return {
      logo_position: defaults.default_logo_position,
      logo_type: undefined,
      page_margins: ValidationHelpers.parsePageMargins(
        defaults.default_page_margins
      ),
      logo_file: undefined,
    };
  }

  return {};
};

interface DocumentLayoutConfigFormProps {
  onSave: (data: any) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
  onSaveSuccess?: () => void; // Callback after successful save
}

export default function DocumentLayoutConfigForm({
  onSave,
  onCancel,
  isLoading = false,
  onSaveSuccess,
}: DocumentLayoutConfigFormProps) {
  const { t } = useCommonTranslation();

  // Translation helper for fallback text
  const getTranslatedText = (key: string, fallback: string) => {
    try {
      return t(key as any);
    } catch {
      return fallback;
    }
  };

  /**
   * API DATA FETCHING
   *
   * Two endpoints are used following this flow:
   * 1. GET /defaults - Provides form structure (options, constraints, validation rules)
   * 2. GET /current - Provides saved values to pre-fill the form
   */

  /**
   * Fetch defaults from GET /api/v1/documents/layout-config/defaults
   * Purpose: Form structure, dropdown options, constraints, validation rules
   */
  const {
    data: defaultsResponse,
    isLoading: defaultsLoading,
    error: defaultsError,
    refetch,
  } = useQuery([QUERY_KEYS.DOCUMENT_LAYOUT_CONFIG_DEFAULTS], () =>
    documentLayoutConfigApi.getDefaults()
  );

  /**
   * Fetch current config from GET /api/v1/documents/layout-config
   * Purpose: Pre-fill form with saved configuration values
   */
  const {
    data: currentResponse,
    isLoading: currentLoading,
    error: currentError,
    refetch: refetchCurrent,
  } = useQuery([QUERY_KEYS.DOCUMENT_LAYOUT_CONFIGS], () =>
    documentLayoutConfigApi.getCurrent()
  );

  /**
   * Extract data from API response wrappers
   * - defaults: Used to build form structure (options, validation)
   * - currentConfig: Used to pre-fill form with saved values
   */
  const defaults = defaultsResponse?.success ? defaultsResponse.data : null;
  const currentConfig = currentResponse?.success ? currentResponse.data : null;

  // Create dynamic schema based on API constraints
  const formSchema = React.useMemo(() => {
    if (
      defaults?.margin_constraints?.max_value == null ||
      defaults?.margin_constraints?.min_value == null ||
      defaults?.max_logo_file_size == null ||
      !defaults?.allowed_image_types
    ) {
      return null;
    }

    const maxMargin = defaults.margin_constraints.max_value;
    const minMargin = defaults.margin_constraints.min_value;
    const maxFileSize = defaults.max_logo_file_size;
    const allowedTypes = defaults.allowed_image_types;

    const form = createFormSchema(
      maxMargin,
      minMargin,
      maxFileSize,
      allowedTypes
    );
    return form;
  }, [defaults]);

  // Create form default values using the helper function
  const formDefaultValues = getFormDefaultValues(currentConfig, defaults);

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormData>({
    resolver: formSchema ? zodResolver(formSchema) : undefined,
    defaultValues: formDefaultValues,
    mode: 'onChange',
  });

  /**
   * Form initialization and update logic:
   * - Reset form when currentConfig or defaults change
   * - Always prioritize currentConfig over defaults
   * - After successful save, form will reset with new values (making isDirty = false)
   */
  const prevCurrentConfigRef = React.useRef<DocumentLayoutConfiguration | null>(
    null
  );

  React.useEffect(() => {
    // Case 1: Current config is available - always use it (highest priority)
    if (currentConfig && !currentLoading) {
      const currentValues = getFormDefaultValues(currentConfig, null);
      if (Object.keys(currentValues).length > 0) {
        // Only reset if the config has actually changed (prevents unnecessary resets)
        const hasChanged =
          JSON.stringify(prevCurrentConfigRef.current) !==
          JSON.stringify(currentConfig);
        if (hasChanged || !prevCurrentConfigRef.current) {
          reset(currentValues);
          prevCurrentConfigRef.current = currentConfig;
        }
      }
    }
    // Case 2: No current config, but defaults are available
    else if (!currentConfig && !currentLoading && defaults) {
      const defaultValues = getFormDefaultValues(null, defaults);
      if (
        Object.keys(defaultValues).length > 0 &&
        !prevCurrentConfigRef.current
      ) {
        reset(defaultValues);
      }
    }
  }, [currentConfig, currentLoading, defaults, reset]);

  // Create logo position options from API data
  const logoPositionOptions = React.useMemo(() => {
    if (
      !defaults?.logo_positions ||
      !defaults?.translations?.logo_positions_display ||
      !Array.isArray(defaults.logo_positions)
    ) {
      return [];
    }

    return defaults.logo_positions
      .filter(
        (position) =>
          position && defaults.translations.logo_positions_display[position]
      )
      .map((position: LogoPosition) => ({
        label: defaults.translations.logo_positions_display[position],
        value: position,
        name: defaults.translations.logo_positions_display[position],
      }));
  }, [defaults]);

  // Create logo type options from API data
  const logoTypeOptions = React.useMemo(() => {
    if (
      !defaults?.logo_types ||
      !defaults?.translations?.logo_types_display ||
      !Array.isArray(defaults.logo_types)
    ) {
      return [];
    }

    return defaults.logo_types
      .filter((type) => type && defaults.translations.logo_types_display[type])
      .map((type: LogoType) => ({
        label: defaults.translations.logo_types_display[type],
        value: type,
        name: defaults.translations.logo_types_display[type],
      }));
  }, [defaults]);

  const onSubmit = async (data: FormData) => {
    try {
      let formData;

      if (currentConfig) {
        // Update existing configuration - only send changed fields
        const changedData = compareObjects(formDefaultValues, data);
        formData = {
          ...changedData,
          ...(changedData.logo_file && { logo: changedData.logo_file }),
        };
        // Remove the logo_file key if it exists since API expects 'logo'
        if ('logo_file' in formData) {
          delete formData.logo_file;
        }
      } else {
        // Create new configuration - send all data
        formData = {
          logo_position: data.logo_position,
          page_margins: data.page_margins,
          ...(data.logo_type && { logo_type: data.logo_type }),
          ...(data.logo_file && { logo: data.logo_file }),
        };
      }

      await onSave(formData);

      /**
       * After successful save:
       * 1. Parent updates cache with response data
       * 2. Trigger callback to signal successful save
       * 3. Wait briefly for cache to update, then reset form with submitted values
       *    This ensures isDirty becomes false immediately
       */
      if (onSaveSuccess) {
        onSaveSuccess();
      }

      // Reset form with the submitted values to mark form as clean (isDirty = false)
      // The useEffect will update again when new data arrives from cache
      reset(data, { keepValues: true });
    } catch (error) {
      const message = isAxiosError(error)
        ? error.response?.data?.message ||
          getTranslatedText('error', 'Error occurred')
        : getTranslatedText('error', 'Error occurred');
      toast.error(message);
    }
  };

  if (defaultsLoading || currentLoading) {
    return <LoadingSpinner height={500} />;
  }

  if (defaultsError) {
    return (
      <div className="p-6">
        <ApiError error={defaultsError as any} retry={refetch} />
      </div>
    );
  }

  if (currentError) {
    return (
      <div className="p-6">
        <ApiError error={currentError as any} retry={refetchCurrent} />
      </div>
    );
  }

  // Comprehensive validation to ensure all required data is available
  const isDataIncomplete =
    !defaults ||
    !formSchema ||
    !defaults.translations?.labels ||
    !defaults.margin_constraints ||
    !defaults.allowed_image_types ||
    !defaults.max_logo_file_size;

  if (isDataIncomplete) {
    return (
      <div className="p-6">
        <div className="text-center text-gray-500">
          {defaults?.translations?.messages?.configuration_not_found ||
            'Configuration data is not available. Please try refreshing the page.'}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col @container">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col">
        <div className="flex-1 space-y-6">
          <div className="mb-10 grid gap-7 divide-y divide-dashed divide-gray-200 @2xl:gap-9 @3xl:gap-11">
            {/* Logo Position */}
            <FormGroup
              title={
                defaults.translations.labels.logo_position || 'Logo Position'
              }
              description={defaults.translations.labels.description || ''}
              className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
            >
              <Controller
                name="logo_position"
                control={control}
                render={({ field }) => (
                  <SelectDropdown
                    name="logo_position"
                    placeholder={
                      defaults.translations.labels.logo_position ||
                      'Select logo position'
                    }
                    returnType="string"
                    options={logoPositionOptions}
                    value={field.value || ''}
                    onChange={field.onChange}
                    errorMessage={errors.logo_position?.message}
                    className="col-span-full"
                  />
                )}
              />
            </FormGroup>

            {/* Logo Type */}
            <FormGroup
              title={defaults.translations.labels.logo_type || 'Logo Type'}
              description={defaults.translations.labels.description || ''}
              className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
            >
              <Controller
                name="logo_type"
                control={control}
                render={({ field }) => (
                  <SelectDropdown
                    name="logo_type"
                    placeholder={
                      defaults.translations.labels.logo_type ||
                      'Select logo type'
                    }
                    returnType="string"
                    options={logoTypeOptions}
                    value={field.value || ''}
                    onChange={field.onChange}
                    errorMessage={errors.logo_type?.message}
                    className="col-span-full"
                  />
                )}
              />
            </FormGroup>

            {/* Page Margins */}
            <FormGroup
              title={
                defaults.translations.labels.margins_title || 'Page Margins'
              }
              description={`${
                defaults.translations.labels.margins_description ||
                'Set page margins'
              } ${defaults.margin_constraints.conversion_note || ''}`}
              className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
            >
              <Controller
                name="page_margins.top"
                control={control}
                render={({ field }) => (
                  <QuantityInput
                    name="page_margins_top"
                    label={defaults.translations.labels.top_margin || 'Top'}
                    min={defaults.margin_constraints.min_value || 0}
                    defaultValue={field.value || 0}
                    onChange={field.onChange}
                    error={errors.page_margins?.top?.message}
                    minDecrement={defaults.margin_constraints.min_value || 0}
                    incrementBy={1}
                  />
                )}
              />
              <Controller
                name="page_margins.right"
                control={control}
                render={({ field }) => (
                  <QuantityInput
                    name="page_margins_right"
                    label={defaults.translations.labels.right_margin || 'Right'}
                    min={defaults.margin_constraints.min_value || 0}
                    defaultValue={field.value || 0}
                    onChange={field.onChange}
                    error={errors.page_margins?.right?.message}
                    minDecrement={defaults.margin_constraints.min_value || 0}
                    incrementBy={1}
                  />
                )}
              />
              <Controller
                name="page_margins.bottom"
                control={control}
                render={({ field }) => (
                  <QuantityInput
                    name="page_margins_bottom"
                    label={
                      defaults.translations.labels.bottom_margin || 'Bottom'
                    }
                    min={defaults.margin_constraints.min_value || 0}
                    defaultValue={field.value || 0}
                    onChange={field.onChange}
                    error={errors.page_margins?.bottom?.message}
                    minDecrement={defaults.margin_constraints.min_value || 0}
                    incrementBy={1}
                  />
                )}
              />
              <Controller
                name="page_margins.left"
                control={control}
                render={({ field }) => (
                  <QuantityInput
                    name="page_margins_left"
                    label={defaults.translations.labels.left_margin || 'Left'}
                    min={defaults.margin_constraints.min_value || 0}
                    defaultValue={field.value || 0}
                    onChange={field.onChange}
                    error={errors.page_margins?.left?.message}
                    minDecrement={defaults.margin_constraints.min_value || 0}
                    incrementBy={1}
                  />
                )}
              />
            </FormGroup>

            {/* Logo File Upload */}
            <FormGroup
              title={defaults.translations.labels.logo_title || 'Logo File'}
              description={`${
                defaults.translations.labels.logo_upload || 'Upload logo file'
              } ${DefaultValueUtils.createFileSizeDescription(
                defaults.max_logo_file_size,
                defaults.allowed_image_types
              )}`}
              className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
            >
              <div className="col-span-full space-y-3">
                {/* Show current logo preview if exists */}
                {currentConfig?.logo_file?.url && (
                  <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <div className="mb-2 text-sm font-medium text-gray-700">
                      {defaults.translations?.labels?.logo_title ||
                        'Current Logo:'}
                    </div>
                    <div className="flex items-center gap-4">
                      <img
                        src={currentConfig.logo_file.url}
                        alt={
                          defaults.translations?.labels?.logo_title ||
                          'Current logo'
                        }
                        className="h-20 w-auto max-w-[200px] rounded border border-gray-300 bg-white object-contain p-2"
                      />
                      <div className="text-xs text-gray-600">
                        <div className="font-medium">
                          {currentConfig.logo_file.original_name}
                        </div>
                        <div className="text-gray-500">
                          {formatFileSize(currentConfig.logo_file.size)}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <Controller
                  name="logo_file"
                  control={control}
                  render={({ field }) => (
                    <FileInput
                      color="primary"
                      accept={DefaultValueUtils.getAllowedTypesAccept(
                        defaults.allowed_image_types
                      )}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        field.onChange(file);
                      }}
                      placeholder={
                        defaults.translations.labels.logo_upload ||
                        'Select logo file'
                      }
                      error={errors.logo_file?.message}
                    />
                  )}
                />
              </div>
            </FormGroup>
          </div>
        </div>

        <FormFooter
          isLoading={isSubmitting || isLoading}
          isDisabled={!isDirty}
          altBtnText={t('cancel')}
          submitBtnText={
            currentConfig
              ? defaults.translations?.actions?.update || 'Update'
              : defaults.translations?.actions?.create || 'Create'
          }
          handleAltBtn={onCancel}
        />
      </form>
    </div>
  );
}
