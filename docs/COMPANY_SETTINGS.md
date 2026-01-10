# Company Settings (Unternehmenseinstellungen)

Frontend documentation for the Company Settings feature, accessible via the FS-Manager admin panel at `/fs-manager/stammdaten/unternehmen`.

## Overview

The Company Settings page provides a tabbed interface for managing:

1. **Stammdaten (Basic Info)** - Company name, email, website, phone numbers
2. **Adresse (Address)** - Street, city, postal code, country
3. **Rechtliches (Legal)** - Tax ID, VAT number, registration details
4. **Social Media** - Facebook, Instagram, Twitter, LinkedIn, YouTube, TikTok
5. **Branding** - Logo upload, primary/secondary colors
6. **Bankverbindung (Banking)** - Bank details for invoices

## File Structure

```
src/
├── app/
│   ├── (dashboard)/fs-manager/stammdaten/unternehmen/
│   │   └── [[...id]]/
│   │       └── page.tsx              # Page component
│   └── shared/stammdaten/
│       ├── company-settings-view.tsx  # Main view component
│       └── company-settings-schema.ts # Validation schema
├── data/api/helper/fahrschule/
│   └── company-settings.ts           # API client
├── locales/
│   ├── de/companySettings.json       # German translations
│   └── en/companySettings.json       # English translations
└── config/
    └── query-config.ts               # Query key: COMPANY_SETTINGS
```

## Components

### CompanySettingsView

Main view component with tabbed interface.

**Location:** `src/app/shared/stammdaten/company-settings-view.tsx`

**Features:**

- Animated tab navigation (Framer Motion)
- Drag-and-drop logo upload
- Color picker for branding
- Form validation with Zod
- React Query for data fetching/mutations
- i18n support (German/English)

**Dependencies:**

- `react-hook-form` - Form management
- `@hookform/resolvers/zod` - Validation
- `react-query` - Data fetching
- `@uploadthing/react` - Drag-and-drop upload
- `framer-motion` - Animations
- `next-intl` - Internationalization

---

## Validation Schema

The validation schema is extracted to a separate file for reusability.

**Location:** `src/app/shared/stammdaten/company-settings-schema.ts`

### Exported Functions

```typescript
// Create schema with translated messages
createCompanySettingsSchema(t: TranslationFn): ZodSchema

// Validation helpers
isValidEmail(val: string): boolean
isValidPhone(val: string): boolean
isValidIban(val: string): boolean
isValidBic(val: string): boolean
```

### Exported Types

```typescript
type CompanySettingsFormData = z.infer<typeof schema>;
```

### Exported Constants

```typescript
const companySettingsDefaultValues: CompanySettingsFormData;
```

### Validation Rules

| Field            | Validation                                                        |
| ---------------- | ----------------------------------------------------------------- |
| company_name     | Required, max 200 chars                                           |
| company_email    | Optional, email format                                            |
| company_website  | Optional, URL format                                              |
| company*phone*\* | Optional, min 6 digits                                            |
| bank_iban        | Optional, IBAN format (2 letters + 2 digits + 11-30 alphanumeric) |
| bank_bic         | Optional, BIC format (8 or 11 chars: XXXXCCLL[BBB])               |
| \*\_color        | Optional, hex format (#RRGGBB)                                    |
| \*\_url          | Optional, URL format                                              |

### Regex Patterns

```typescript
// Email
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Phone (optional +, minimum 6 digits)
const PHONE_REGEX = /^\+?[0-9]{6,}$/;

// IBAN (2 letter country + 2 check digits + 11-30 alphanumeric)
const IBAN_REGEX = /^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/;

// BIC/SWIFT (4 bank code + 2 country + 2 location + optional 3 branch)
const BIC_REGEX = /^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/;

// Hex color
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
```

---

## API Client

**Location:** `src/data/api/helper/fahrschule/company-settings.ts`

### Methods

```typescript
const companySettingsData = {
  // Get company settings
  get(): Promise<TCompanySettingsResponse>

  // Update company settings
  update(data: Partial<TCompanySettingsUpdate>): Promise<TCompanySettingsResponse>

  // Upload company logo
  uploadLogo(file: File): Promise<TCompanySettingsResponse>

  // Delete company logo
  deleteLogo(): Promise<TCompanySettingsResponse>

  // Upload favicon
  uploadFavicon(file: File): Promise<TCompanySettingsResponse>

  // Delete favicon
  deleteFavicon(): Promise<TCompanySettingsResponse>
}
```

### Query Key

```typescript
// src/config/query-config.ts
export const QUERY_KEYS = {
  COMPANY_SETTINGS: 'company-settings',
  // ...
};
```

---

## Usage Example

```tsx
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { companySettingsData } from '@/data/api/helper/fahrschule/company-settings';
import { QUERY_KEYS } from '@/config/query-config';

export function MyComponent() {
  const queryClient = useQueryClient();

  // Fetch settings
  const { data: settings, isLoading } = useQuery(
    QUERY_KEYS.COMPANY_SETTINGS,
    () => companySettingsData.get()
  );

  // Update mutation
  const updateMutation = useMutation(
    (data) => companySettingsData.update(data),
    {
      onSuccess: (response) => {
        queryClient.setQueryData(QUERY_KEYS.COMPANY_SETTINGS, response.data);
        toast.success(response.message);
      },
    }
  );

  // Upload logo
  const uploadLogoMutation = useMutation(
    (file: File) => companySettingsData.uploadLogo(file),
    {
      onSuccess: (response) => {
        queryClient.setQueryData(QUERY_KEYS.COMPANY_SETTINGS, response.data);
      },
    }
  );

  return (
    <div>
      {settings?.company_name}
      {settings?.logo_file?.url && (
        <img src={settings.logo_file.url} alt="Logo" />
      )}
    </div>
  );
}
```

---

## Translations

### German (`src/locales/de/companySettings.json`)

```json
{
  "title": "Unternehmenseinstellungen",
  "tabs": {
    "basic": "Stammdaten",
    "address": "Adresse",
    "legal": "Rechtliches",
    "social": "Social Media",
    "branding": "Branding",
    "banking": "Bankverbindung"
  },
  "validation": {
    "companyNameRequired": "Unternehmensname ist erforderlich",
    "invalidEmail": "Ungültige E-Mail-Adresse",
    "invalidPhone": "Ungültige Telefonnummer (z.B. +49 123 456789)",
    "invalidUrl": "Ungültige URL",
    "invalidHex": "Ungültiges Hex-Format",
    "invalidIban": "Ungültige IBAN (z.B. DE89 3704 0044 0532 0130 00)",
    "invalidBic": "Ungültiger BIC/SWIFT-Code (z.B. COBADEFFXXX)"
  }
}
```

### English (`src/locales/en/companySettings.json`)

```json
{
  "title": "Company Settings",
  "tabs": {
    "basic": "Basic Info",
    "address": "Address",
    "legal": "Legal",
    "social": "Social Media",
    "branding": "Branding",
    "banking": "Banking"
  },
  "validation": {
    "companyNameRequired": "Company name is required",
    "invalidEmail": "Invalid email address",
    "invalidPhone": "Invalid phone number (e.g. +49 123 456789)",
    "invalidUrl": "Invalid URL",
    "invalidHex": "Invalid hex format",
    "invalidIban": "Invalid IBAN (e.g. DE89 3704 0044 0532 0130 00)",
    "invalidBic": "Invalid BIC/SWIFT code (e.g. COBADEFFXXX)"
  }
}
```

---

## Logo Upload

### Drag-and-Drop Implementation

Uses `@uploadthing/react` useDropzone hook:

```tsx
import { useDropzone } from '@uploadthing/react';

const { getRootProps, getInputProps, isDragActive } = useDropzone({
  onDrop: (files) => uploadLogoMutation.mutate(files[0]),
  accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp'] },
  multiple: false,
  disabled: uploadLogoMutation.isLoading,
});

// Render
<div {...getRootProps()}>
  <input {...getInputProps()} />
  {isDragActive ? 'Drop file here' : 'Drag file or click to browse'}
</div>;
```

### File Constraints

- **Max size:** 5 MB
- **Allowed types:** PNG, JPEG, GIF, SVG, WebP
- Backend validates both size and type

---

## Color Picker

The branding tab includes color pickers for primary and secondary colors:

```tsx
<Controller
  name="primary_color"
  control={control}
  render={({ field }) => (
    <div className="flex items-center gap-4">
      <input
        type="color"
        value={field.value || '#003D82'}
        onChange={(e) => field.onChange(e.target.value)}
        className="h-12 w-12 cursor-pointer rounded-lg"
      />
      <Input
        {...field}
        placeholder="#003D82"
        error={errors.primary_color?.message}
      />
    </div>
  )}
/>
```

---

## Tab Navigation

Animated tab navigation using Framer Motion:

```tsx
import { motion, AnimatePresence } from 'framer-motion';

// Tab button with animated indicator
<motion.button
  onClick={() => setSelectedTab(tab.id)}
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.98 }}
>
  {selectedTab === tab.id && (
    <motion.div
      layoutId="activeTab"
      className="absolute inset-0 rounded-lg bg-white shadow-md"
      transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
    />
  )}
  <tab.icon className="h-5 w-5" />
  {tab.name}
</motion.button>

// Content with fade animation
<AnimatePresence mode="wait">
  <motion.div
    key={selectedTab}
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.25 }}
  >
    {getTabContent()}
  </motion.div>
</AnimatePresence>
```

---

## Route Configuration

**Route:** `/fs-manager/stammdaten/unternehmen`

Configured in `src/config/routes.ts`:

```typescript
export const routes = {
  stammdaten: {
    companySettings: {
      index: '/fs-manager/stammdaten/unternehmen',
    },
  },
};
```

---

## Access Control

The page requires Admin or Owner role. Menu item is shown in the Stammdaten navigation.

**Navigation location:** `src/app/shared/stammdaten/master-page-navigation.tsx`

---

## Related Files

| File                                                                       | Description             |
| -------------------------------------------------------------------------- | ----------------------- |
| `src/app/(dashboard)/fs-manager/stammdaten/unternehmen/[[...id]]/page.tsx` | Page route              |
| `src/app/shared/stammdaten/company-settings-view.tsx`                      | Main view               |
| `src/app/shared/stammdaten/company-settings-schema.ts`                     | Validation schema       |
| `src/data/api/helper/fahrschule/company-settings.ts`                       | API client              |
| `src/locales/de/companySettings.json`                                      | German translations     |
| `src/locales/en/companySettings.json`                                      | English translations    |
| `src/config/query-config.ts`                                               | Query key configuration |
