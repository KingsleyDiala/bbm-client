import {
  LogoPosition,
  LogoType,
  PageMargins,
} from '@/types/document-layout-config';

/**
 * Default values and fallback configurations for the Document Layout Config form
 */
export const DEFAULT_VALUES = {
  // Schema Defaults
  SCHEMA: {
    MAX_MARGIN: 500,
    MIN_MARGIN: 0,
    MAX_FILE_SIZE: 2097152, // 2MB in bytes
    ALLOWED_IMAGE_TYPES: [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'image/svg+xml', // SVG with correct MIME type
    ],
  },

  // Form Field Defaults
  FORM: {
    LOGO_POSITION: LogoPosition.TOP_LEFT,
    PAGE_MARGINS: {
      top: 72,
      right: 72,
      bottom: 72,
      left: 72,
    } as PageMargins,
  },

  // Fallback Options (when API doesn't provide translations)
  FALLBACK_OPTIONS: {
    LOGO_POSITIONS: [
      {
        label: 'Oben Links',
        value: LogoPosition.TOP_LEFT,
        name: 'Oben Links',
      },
      {
        label: 'Oben Mitte',
        value: LogoPosition.TOP_CENTER,
        name: 'Oben Mitte',
      },
      {
        label: 'Oben Rechts',
        value: LogoPosition.TOP_RIGHT,
        name: 'Oben Rechts',
      },
      {
        label: 'Kopfzeile Links',
        value: LogoPosition.HEADER_LEFT,
        name: 'Kopfzeile Links',
      },
      {
        label: 'Kopfzeile Mitte',
        value: LogoPosition.HEADER_CENTER,
        name: 'Kopfzeile Mitte',
      },
      {
        label: 'Kopfzeile Rechts',
        value: LogoPosition.HEADER_RIGHT,
        name: 'Kopfzeile Rechts',
      },
    ] as Array<{ label: string; value: LogoPosition; name: string }>,
    LOGO_TYPES: [
      {
        label: 'Quadratisch (1:1 Verhältnis)',
        value: LogoType.SQUARE,
        name: 'Quadratisch',
      },
      {
        label: 'Horizontal (Querformat)',
        value: LogoType.HORIZONTAL,
        name: 'Horizontal',
      },
      {
        label: 'Vertikal (Hochformat)',
        value: LogoType.VERTICAL,
        name: 'Vertikal',
      },
    ] as Array<{ label: string; value: LogoType; name: string }>,
  },

  // Fallback Text Labels (when API doesn't provide translations)
  FALLBACK_LABELS: {
    LOGO_POSITION: 'Logo Position',
    LOGO_TYPE: 'Logo Format',
    MARGINS_TITLE: 'Seitenränder',
    MARGINS_DESCRIPTION: 'Legen Sie die Seitenränder in Punkten fest.',
    CONVERSION_NOTE: '72 Punkte = 1 Zoll',
    TOP_MARGIN: 'Oben',
    RIGHT_MARGIN: 'Rechts',
    BOTTOM_MARGIN: 'Unten',
    LEFT_MARGIN: 'Links',
    LOGO_TITLE: 'Logo Datei',
    LOGO_UPLOAD: 'Laden Sie eine Logo-Datei hoch (optional).',
    CURRENT_LOGO: 'Aktuelles Logo:',
    SELECT_LOGO_POSITION: 'Logo Position auswählen',
    SELECT_LOGO_TYPE: 'Logo Format auswählen',
    SELECT_LOGO_FILE: 'Logo-Datei auswählen',
    UPDATE: 'Aktualisieren',
    ERROR: 'Ein Fehler ist aufgetreten',
  },

  // Descriptions
  DESCRIPTIONS: {
    LOGO_POSITION: 'Wählen Sie die Position des Logos auf dem Dokument',
    LOGO_TYPE:
      'Wählen Sie das Format des Logos basierend auf dessen Abmessungen',
  },
} as const;

/**
 * Utility functions for working with default values
 */
export const DefaultValueUtils = {
  /**
   * Get file size limit in MB for display purposes
   */
  getFileSizeLimitMB: (
    maxFileSize: number = DEFAULT_VALUES.SCHEMA.MAX_FILE_SIZE
  ): number => {
    return Math.round(maxFileSize / 1024 / 1024);
  },

  /**
   * Get allowed file types as a comma-separated string for display
   */
  getAllowedTypesDisplay: (
    allowedTypes: readonly string[] = DEFAULT_VALUES.SCHEMA.ALLOWED_IMAGE_TYPES
  ): string => {
    return allowedTypes.join(', ');
  },

  /**
   * Get allowed file types for the accept attribute
   * Includes both MIME types and file extensions for better browser compatibility
   */
  getAllowedTypesAccept: (
    allowedTypes: readonly string[] = DEFAULT_VALUES.SCHEMA.ALLOWED_IMAGE_TYPES
  ): string => {
    // Map MIME types to extensions
    const mimeToExtension: Record<string, string> = {
      'image/jpeg': '.jpg,.jpeg',
      'image/png': '.png',
      'image/gif': '.gif',
      'image/webp': '.webp',
      'image/svg+xml': '.svg',
    };

    // Combine MIME types and their extensions
    const acceptValues: string[] = [];
    allowedTypes.forEach((mimeType) => {
      acceptValues.push(mimeType);
      if (mimeToExtension[mimeType]) {
        acceptValues.push(mimeToExtension[mimeType]);
      }
    });

    return acceptValues.join(',');
  },

  /**
   * Create file size description for upload component
   * Note: This returns English text as fallback. The form should use
   * API translations when available for proper i18n support.
   */
  createFileSizeDescription: (
    maxFileSize: number = DEFAULT_VALUES.SCHEMA.MAX_FILE_SIZE,
    allowedTypes: readonly string[] = DEFAULT_VALUES.SCHEMA.ALLOWED_IMAGE_TYPES
  ): string => {
    const sizeMB = DefaultValueUtils.getFileSizeLimitMB(maxFileSize);
    const typesDisplay = DefaultValueUtils.getAllowedTypesDisplay(allowedTypes);
    // Fallback in English - form should use API translations
    return `Maximum ${sizeMB}MB. Allowed: ${typesDisplay}`;
  },
} as const;
