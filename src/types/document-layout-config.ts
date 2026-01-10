/**
 * Document Layout Configuration API Types
 *
 * This file contains all TypeScript interfaces and types that the frontend
 * should expect when consuming the Document Layout Configuration API endpoints.
 *
 * Base URL: /api/documents/layout-config
 *
 * Last Updated: November 1, 2025
 * Backend Version: Single Global Configuration (Updated from actual API response)
 */

// ===============================================
// ENUMS - Must match backend database enums
// ===============================================

export enum LogoType {
  SQUARE = 'SQUARE', // 1:1 ratio - ideal for logos, icons
  HORIZONTAL = 'HORIZONTAL', // Landscape - wider than tall
  VERTICAL = 'VERTICAL', // Portrait - taller than wide
}

export enum LogoPosition {
  TOP_LEFT = 'TOP_LEFT',
  TOP_CENTER = 'TOP_CENTER',
  TOP_RIGHT = 'TOP_RIGHT',
  HEADER_LEFT = 'HEADER_LEFT', // Within header template
  HEADER_CENTER = 'HEADER_CENTER', // Within header template
  HEADER_RIGHT = 'HEADER_RIGHT', // Within header template
}

// ===============================================
// TRANSLATION INTERFACES
// ===============================================

/**
 * Translation interfaces for UI display
 */
export interface DocumentLayoutTranslations {
  language: string;

  // Display labels for enum values (NOT the enum values themselves)
  logo_types_display: {
    SQUARE: string;
    HORIZONTAL: string;
    VERTICAL: string;
  };

  logo_positions_display: {
    TOP_LEFT: string;
    TOP_CENTER: string;
    TOP_RIGHT: string;
    HEADER_LEFT: string;
    HEADER_CENTER: string;
    HEADER_RIGHT: string;
  };

  // UI Labels and descriptions
  labels: {
    title: string;
    description: string;
    logo_title: string;
    logo_upload: string;
    logo_position: string;
    logo_type: string;
    logo_constraints: string;
    margins_title: string;
    margins_description: string;
    top_margin: string;
    right_margin: string;
    bottom_margin: string;
    left_margin: string;
    margin_unit: string;
    margin_conversion: string;
  };

  // Action buttons
  actions: {
    create: string;
    update: string;
    delete: string;
    preview: string;
    reset_to_defaults: string;
  };

  // Status options
  status: {
    active: string;
    inactive: string;
    make_active: string;
  };

  // Success messages
  messages: {
    created_successfully: string;
    updated_successfully: string;
    deleted_successfully: string;
    activated_successfully: string;
    logo_uploaded_successfully: string;
    no_active_configuration: string;
    configuration_not_found: string;
  };

  // Validation messages
  validation: {
    branch_required: string;
    logo_position_invalid: string;
    margins_invalid: string;
    file_too_large: string;
    invalid_file_type: string;
  };

  // Business rules explanations
  business_rules: {
    authentication_required: string;
    manage_permission_required: string;
    read_permission_required: string;
  };
}

// ===============================================
// BASE INTERFACES
// ===============================================

/**
 * Page margins configuration in points (72 points = 1 inch)
 */
export interface PageMargins {
  top: number; // Range: 0-500 points
  right: number; // Range: 0-500 points
  bottom: number; // Range: 0-500 points
  left: number; // Range: 0-500 points
}

/**
 * File information for uploaded logos
 */
export interface LogoFile {
  id: string;
  bucket: string;
  file_name: string;
  original_name: string;
  size: number;
  type: string;
  url: string;
  created_at: string;
  updated_at: string | null;
}

/**
 * Branch information (minimal subset)
 */
export interface BranchInfo {
  id: string;
  name: string;
  email?: string;
  phone?: string;
}

// ===============================================
// MAIN DOCUMENT LAYOUT CONFIGURATION
// ===============================================

/**
 * Global Document Layout Configuration object
 * This is what you'll receive from GET requests
 */
export interface DocumentLayoutConfiguration {
  id: string;
  logo_file_id: string | null;
  logo_type: LogoType | null;
  logo_position: LogoPosition;
  page_margins: PageMargins | string; // Can be string from API or parsed object
  signature_file_id: string | null; // School/Company signature
  created_at: string;
  updated_at: string | null;

  // Relations (when included)
  logo_file?: LogoFile | null;
  signature_file?: LogoFile | null; // Reusing LogoFile interface for signature
}

// ===============================================
// REQUEST PAYLOADS
// ===============================================

/**
 * Data for updating the global layout configuration
 * Used for PATCH /api/documents/layout-config
 */
export interface UpdateLayoutConfigRequest {
  logo_position?: LogoPosition;
  logo_type?: LogoType;
  page_margins?: PageMargins;
  // Logo file should be sent as multipart/form-data with key 'logo'
  // Signature file should be sent as multipart/form-data with key 'signature'
}

// ===============================================
// API RESPONSE WRAPPERS
// ===============================================

/**
 * Standard API success response wrapper
 */
export interface ApiSuccessResponse<T = any> {
  success: true;
  message: string;
  data: T;
}

/**
 * Standard API error response wrapper
 */
export interface ApiErrorResponse {
  success: false;
  message: string;
  error?: string;
  details?: any;
}

/**
 * All API responses follow this pattern
 */
export type ApiResponse<T = any> = ApiSuccessResponse<T> | ApiErrorResponse;

// ===============================================
// ENDPOINT-SPECIFIC RESPONSE TYPES
// ===============================================

/**
 * GET /api/documents/layout-configs/defaults
 * Returns default configuration values and all available options (ENHANCED WITH TRANSLATIONS)
 */
export interface DefaultLayoutConfigResponse {
  // Default values
  default_page_margins: PageMargins;
  default_logo_position: LogoPosition;

  // All available options (enum values - keep as server values)
  logo_types: LogoType[];
  logo_positions: LogoPosition[];

  // File upload constraints
  max_logo_file_size: number; // In bytes (2MB = 2097152)
  allowed_image_types: string[]; // ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp", "image/svg+xml"]
  logo_form_field_name: string; // "logo" - use this as the key when uploading files

  // Validation constraints
  margin_constraints: {
    min_value: number; // 0
    max_value: number; // 500
    unit: string; // "points"
    conversion_note: string; // "72 points = 1 inch"
  };

  // Template information
  template_syntax: string; // "handlebars"
  available_template_variables: {
    branch: string[]; // ["name", "email", "phone", "address", "city", "postcode", "country"]
    document: string[]; // ["type", "generated_at", "expires_at"]
  };

  // Business rules
  business_rules: {
    single_global_configuration: boolean; // true
    requires_authentication: boolean; // true
    required_permissions: {
      read: string[]; // ["READ_DOCUMENT_TEMPLATE"]
      create: string[]; // ["CREATE_DOCUMENT_TEMPLATE"]
      update: string[]; // ["UPDATE_DOCUMENT_TEMPLATE"]
      delete: string[]; // ["DELETE_DOCUMENT_TEMPLATE"]
    };
  };

  // Translations for UI display (user's language)
  translations: DocumentLayoutTranslations;
}

/**
 * PATCH /api/documents/layout-config
 * Returns updated/created configuration
 */
export type UpdateLayoutConfigResponse =
  ApiResponse<DocumentLayoutConfiguration>;

/**
 * GET /api/documents/layout-config
 * Returns current global configuration (or null if none exists)
 */
export type GetActiveLayoutConfigResponse =
  ApiResponse<DocumentLayoutConfiguration | null>;

// ===============================================
// FILE UPLOAD CONSTRAINTS
// ===============================================

/**
 * Logo file upload constraints (matches backend exactly)
 */
export const LOGO_UPLOAD_CONSTRAINTS = {
  MAX_FILE_SIZE: 2 * 1024 * 1024, // 2MB in bytes
  ALLOWED_TYPES: [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
  ] as const,
  FORM_FIELD_NAME: 'logo', // Use this as the key when uploading files
} as const;

/**
 * Margin validation constraints (matches backend exactly)
 */
export const MARGIN_CONSTRAINTS = {
  MIN_VALUE: 0,
  MAX_VALUE: 500,
  UNIT: 'points',
  POINTS_PER_INCH: 72,
} as const;

/**
 * Default page margins (in points, where 72 points = 1 inch)
 */
export const DEFAULT_PAGE_MARGINS: PageMargins = {
  top: 72,
  right: 72,
  bottom: 72,
  left: 72,
} as const;

// ===============================================
// VALIDATION HELPERS
// ===============================================

/**
 * Helper type guards for runtime validation
 */
export const ValidationHelpers = {
  isValidUUID: (uuid: string): boolean => {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(uuid);
  },

  isValidLogoPosition: (position: string): position is LogoPosition => {
    return Object.values(LogoPosition).includes(position as LogoPosition);
  },

  isValidLogoType: (type: string): type is LogoType => {
    return Object.values(LogoType).includes(type as LogoType);
  },

  isValidMargin: (value: number): boolean => {
    return (
      !isNaN(value) &&
      value >= MARGIN_CONSTRAINTS.MIN_VALUE &&
      value <= MARGIN_CONSTRAINTS.MAX_VALUE
    );
  },

  isValidPageMargins: (margins: any): margins is PageMargins => {
    return (
      typeof margins === 'object' &&
      margins !== null &&
      ValidationHelpers.isValidMargin(margins.top) &&
      ValidationHelpers.isValidMargin(margins.right) &&
      ValidationHelpers.isValidMargin(margins.bottom) &&
      ValidationHelpers.isValidMargin(margins.left)
    );
  },

  /**
   * Parse page_margins from API response (handles both string and object formats)
   * @param pageMargins - The page_margins from API (can be string or object)
   * @param fallback - Fallback margins if parsing fails
   * @returns Parsed PageMargins object
   */
  parsePageMargins: (
    pageMargins: PageMargins | string | undefined | null,
    fallback: PageMargins = DEFAULT_PAGE_MARGINS
  ): PageMargins => {
    if (!pageMargins) return fallback;

    if (typeof pageMargins === 'string') {
      try {
        const parsed = JSON.parse(pageMargins);
        return ValidationHelpers.isValidPageMargins(parsed) ? parsed : fallback;
      } catch (e) {
        console.warn('Failed to parse page_margins:', pageMargins);
        return fallback;
      }
    }

    return ValidationHelpers.isValidPageMargins(pageMargins)
      ? pageMargins
      : fallback;
  },
} as const;

// ===============================================
// USAGE EXAMPLES AND DOCUMENTATION
// ===============================================

/**
 * USAGE EXAMPLES:
 *
 * 1. Get ALL configuration options (with translations):
 *    GET /api/documents/layout-config/defaults
 *    Headers: { Accept-Language: 'de' } // Optional: Request German translations
 *    Response: ApiResponse<DefaultLayoutConfigResponse>
 *
 *    This endpoint returns everything the frontend needs:
 *    - Default values for all configuration options
 *    - Complete list of valid enum values (logo_position, logo_type)
 *    - File upload constraints (size, types, field name)
 *    - Validation rules and limits
 *    - Business rules and permission requirements
 *    - TRANSLATIONS: Complete UI translations in user's language
 *
 * 2. Get current global configuration:
 *    GET /api/documents/layout-config
 *    Response: GetActiveLayoutConfigResponse
 *
 *    Returns the existing global configuration or null if not set.
 *    Use this to populate the form with current values.
 *
 * 3. Update global configuration:
 *    PATCH /api/documents/layout-config
 *    Content-Type: multipart/form-data
 *    Body: {
 *      logo_position: "TOP_CENTER",     // Use enum value, not display text
 *      logo_type: "SQUARE",             // Use enum value, not display text
 *      page_margins: { top: 72, right: 72, bottom: 72, left: 72 },
 *      logo: File // Optional: new logo file
 *    }
 *    Response: UpdateLayoutConfigResponse
 *
 *    Updates the existing global configuration. All fields are optional.
 */

/**
 * IMPORTANT NOTES FOR FRONTEND DEVELOPERS:
 *
 * 1. TRANSLATION APPROACH (CRITICAL):
 *    ✅ DO: Use enum values (e.g., "SQUARE", "TOP_LEFT") for API calls
 *    ✅ DO: Use translation display labels for UI (e.g., "Quadratisch (1:1 Verhältnis)")
 *    ❌ DON'T: Send translated display text to the API - it will fail!
 *
 *    Example:
 *    // ✅ CORRECT: Send enum value to API
 *    POST /api/documents/layout-configs/
 *    { logo_position: "TOP_LEFT" }
 *
 *    // ✅ CORRECT: Show translated label in UI
 *    <option value="TOP_LEFT">{translations.logo_positions_display.TOP_LEFT}</option>
 *
 *    // ❌ WRONG: Never send translated text to API
 *    { logo_position: "Oben Links" } // This will cause validation errors!
 *
 * 2. ENHANCED DEFAULTS ENDPOINT: GET /api/documents/layout-configs/defaults
 *    This endpoint now provides COMPLETE configuration information:
 *    - All valid enum values (LogoType, LogoPosition)
 *    - File upload constraints and validation rules
 *    - Template syntax and available variables
 *    - Business rules and permission requirements
 *    - Default values for all configuration options
 *    - TRANSLATIONS: Complete UI translations in user's language
 *
 *    Language Detection:
 *    - Send Accept-Language header for specific language: { 'Accept-Language': 'de' }
 *    - Backend detects from: cookie > header > query parameter
 *    - Fallback to English if requested language not supported
 *    - Supported languages: 'en', 'de'
 *
 * 3. AUTHENTICATION: All endpoints require authentication headers
 *    - Include JWT token in Authorization header
 *
 * 4. PERMISSIONS: Check user permissions before calling endpoints
 *    - CREATE: Requires "CREATE_DOCUMENT_TEMPLATE" permission
 *    - UPDATE: Requires "UPDATE_DOCUMENT_TEMPLATE" permission
 *    - DELETE: Requires "DELETE_DOCUMENT_TEMPLATE" permission
 *    - READ operations: Requires "READ_DOCUMENT_TEMPLATE" permission
 *
 * 5. FILE UPLOADS: Use multipart/form-data with key 'logo'
 *    - Max file size: 2MB (retrieve exact value from defaults endpoint)
 *    - Allowed types: JPEG, PNG, GIF, WebP, SVG (retrieve from defaults endpoint)
 *    - Backend automatically detects logo type (SQUARE/HORIZONTAL/VERTICAL)
 *
 * 6. UNIQUE CONSTRAINTS: Each branch can only have ONE active configuration
 *    - Creating a new active config will deactivate the previous one
 *    - Use is_active=false to create inactive configurations
 *
 * 7. TEMPLATE VARIABLES: Header/footer templates support Handlebars syntax
 *    - Available variables: Get from defaults endpoint -> available_template_variables
 *    - Branch variables: {{branch.name}}, {{branch.email}}, etc.
 *    - Document variables: {{document.type}}, {{document.generated_at}}, etc.
 *
 * 8. ERROR HANDLING: Always check the 'success' field in API responses
 *    - success: true = operation completed successfully
 *    - success: false = error occurred, check 'message' and 'error' fields
 *
 * 9. LOGO POSITIONING: Consider logo type when choosing position
 *    - SQUARE logos work well in any position
 *    - HORIZONTAL logos are better in TOP_* positions
 *    - VERTICAL logos work better in corner positions
 *
 * 10. PAGE MARGINS: Measured in points (get conversion from defaults endpoint)
 *     - Valid range: Get from defaults endpoint -> margin_constraints
 *     - Default: Get from defaults endpoint -> default_page_margins
 *     - Affects document layout and positioning
 *
 * 11. VALIDATION: Use the provided ValidationHelpers or get rules from defaults endpoint
 *     - All validation constraints are now provided by the API
 *     - Use margin_constraints from defaults for client-side validation
 *     - Use allowed_image_types for file type validation
 *
 * 12. ERROR MESSAGES: Use translations for user-friendly error messages
 *     - Get validation messages from translations.validation.*
 *     - Show business rule explanations from translations.business_rules.*
 *     - Display success messages from translations.messages.*
 */

// ===============================================
// COMPREHENSIVE DEFAULTS RESPONSE (NEW)
// ===============================================

/**
 * Complete response structure for GET /api/documents/layout-configs/defaults
 * This replaces the simpler DefaultLayoutConfigResponse above
 */
export interface ComprehensiveDefaultsResponse {
  // Default values
  default_page_margins: PageMargins;
  default_logo_position: LogoPosition;

  // Available options (enum values)
  logo_types: LogoType[];
  logo_positions: LogoPosition[];

  // File upload constraints
  max_logo_file_size: number;
  allowed_image_types: string[];
  logo_form_field_name: string;

  // Validation constraints
  margin_constraints: {
    min_value: number;
    max_value: number;
    unit: string;
    conversion_note: string;
  };

  // Template information
  template_syntax: string;
  available_template_variables: {
    branch: string[];
    document: string[];
  };

  // Business rules
  business_rules: {
    unique_active_per_branch: boolean;
    auto_deactivate_previous: boolean;
    requires_authentication: boolean;
    required_permissions: {
      read: string[];
      manage: string[];
    };
  };

  // Translations
  translations: {
    language: string;
    logo_types: {
      [key in LogoType]: string;
    };
    logo_positions: {
      [key in LogoPosition]: string;
    };
    validation: {
      required_branch: string;
      invalid_margins: string;
      [key: string]: string;
    };
    business_rules: {
      unique_active_per_branch: string;
      auto_deactivate_previous: string;
      [key: string]: string;
    };
    messages: {
      [key: string]: string;
    };
  };
}
