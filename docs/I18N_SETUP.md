# Internationalization (i18n) Setup

This project uses **i18next** with **React** for internationalization. The setup supports German (default) and English languages.

## 🚀 Features

- ✅ **German** as the base language
- ✅ **English** as secondary language
- ✅ Automatic language detection
- ✅ Language persistence in localStorage
- ✅ Professional folder structure
- ✅ Type-safe translation hooks
- ✅ Language switcher component
- ✅ Utility functions for formatting

## 📁 Project Structure

```batch
src/
├── lib/
│   └── i18n.ts                    # Main i18n configuration
├── locales/
│   ├── de/                        # German translations
│   │   ├── common.json
│   │   ├── navigation.json
│   │   ├── auth.json
│   │   ├── dashboard.json
│   │   └── forms.json
│   └── en/                        # English translations
│       ├── common.json
│       ├── navigation.json
│       ├── auth.json
│       ├── dashboard.json
│       └── forms.json
├── components/
│   ├── providers/
│   │   └── i18n-provider.tsx      # Client-side i18n provider
│   ├── language-switcher.tsx      # Language switcher component
│   └── translation-demo.tsx       # Demo component
├── hooks/
│   └── use-translation.ts         # Translation hooks
└── utils/
    └── i18n-helpers.ts            # Utility functions
```

## 🎯 Usage

### 1. Using Translation Hooks

```tsx
import {
  useCommonTranslation,
  useAuthTranslation,
} from '@/hooks/use-translation';

function MyComponent() {
  const { t: tCommon } = useCommonTranslation();
  const { t: tAuth } = useAuthTranslation();

  return (
    <div>
      <h1>{tCommon('welcome')}</h1>
      <button>{tAuth('signIn')}</button>
    </div>
  );
}
```

### 2. Using Generic Hook with Namespace

```tsx
import { useTranslation } from '@/hooks/use-translation';

function MyComponent() {
  const { t } = useTranslation('dashboard');

  return <h1>{t('overview')}</h1>;
}
```

### 3. Language Switcher

```tsx
import LanguageSwitcher from '@/components/language-switcher';

function Header() {
  return (
    <div>
      <LanguageSwitcher className="w-48" />
    </div>
  );
}
```

### 4. Utility Functions

```tsx
import {
  getCurrentLanguage,
  changeLanguage,
  formatCurrency,
  formatDate,
} from '@/utils/i18n-helpers';

// Get current language
const currentLang = getCurrentLanguage(); // 'de' or 'en'

// Change language programmatically
await changeLanguage('en');

// Format currency
const price = formatCurrency(19.99); // "19,99 €" (DE) or "$19.99" (EN)

// Format date
const date = formatDate(new Date()); // Localized date format
```

## 📝 Available Namespaces

### `common`

Basic UI elements and actions

- welcome, loading, error, success
- save, cancel, delete, edit, create
- settings, profile, logout, etc.

### `navigation`

Navigation-related terms

- dashboard, home, menu, sidebar
- tabs, dropdown, modal, etc.

### `auth`

Authentication and user management

- signIn, signUp, email, password
- firstName, lastName, createAccount, etc.

### `dashboard`

Dashboard and analytics terms

- overview, analytics, reports
- totalUsers, revenue, sales, etc.

### `forms`

Form-related terminology

- form, field, label, placeholder
- validation, required, optional, etc.

## 🌍 Adding New Languages

1. **Add language to configuration:**

```ts
// src/lib/i18n.ts
const languages = ['de', 'en', 'fr']; // Add 'fr'
```

2. **Create translation files:**

```bash
mkdir src/locales/fr
touch src/locales/fr/common.json
touch src/locales/fr/navigation.json
# ... etc
```

3. **Update language switcher:**

```ts
// src/components/language-switcher.tsx
const languageLabels: Record<string, string> = {
  de: 'Deutsch',
  en: 'English',
  fr: 'Français', // Add French
};

const languageFlags: Record<string, string> = {
  de: '🇩🇪',
  en: '🇺🇸',
  fr: '🇫🇷', // Add French flag
};
```

## 🔧 Configuration

### Main Configuration (`src/lib/i18n.ts`)

```ts
i18n.init({
  debug: process.env.NODE_ENV === 'development',
  fallbackLng: 'de', // German as fallback
  lng: 'de', // German as default
  supportedLngs: ['de', 'en'], // Supported languages
  ns: ['common', 'navigation', 'auth', 'dashboard', 'forms'],
  defaultNS: 'common',
});
```

### Next.js Configuration (`next.config.mjs`)

```js
const nextConfig = {
  i18n: {
    locales: ['de', 'en'],
    defaultLocale: 'de',
    localeDetection: true,
  },
};
```

## 💡 Best Practices

1. **Use namespace-specific hooks** for better organization
2. **Keep translations in logical groups** (common, auth, etc.)
3. **Use interpolation** for dynamic content:

   ```json
   {
     "welcomeUser": "Willkommen, {{name}}!"
   }
   ```

   ```tsx
   t('welcomeUser', { name: 'John' });
   ```

4. **Use pluralization** for count-dependent text:

   ````json
   {
     "items_one": "{{count}} Element",
     "items_other": "{{count}} Elemente"
   }
   ```json

   ```tsx
   t('items', { count: 5 });
   ````

## 🎨 Demo Component

A demo component is available at `src/components/translation-demo.tsx` to test translations. You can add it to any page to see the i18n system in action.

## 🛠️ Development

- All translation files are in JSON format
- Hot reload works for translation changes in development
- Language preference is stored in localStorage
- Fallback to German if translation is missing
