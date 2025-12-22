# Locales Directory

Internationalization (i18n) translation files.

## Structure

```
locales/
├── de/                      # German (primary)
│   ├── auth.json            # Authentication strings
│   ├── common.json          # Common/shared strings
│   ├── errors.json          # Error messages
│   ├── forms.json           # Form labels
│   ├── navigation.json      # Menu labels
│   ├── dashboard.json       # Dashboard strings
│   ├── pages.json           # Page-specific strings
│   ├── tables.json          # Table headers
│   └── compliance.json      # Compliance strings
└── en/                      # English (fallback)
    └── (same structure)
```

## Translation Format

JSON with nested keys:

```json
{
  "auth": {
    "signIn": "Anmelden",
    "signUp": "Registrieren",
    "forgotPassword": "Passwort vergessen?",
    "email": "E-Mail",
    "password": "Passwort"
  },
  "common": {
    "save": "Speichern",
    "cancel": "Abbrechen",
    "delete": "Löschen",
    "edit": "Bearbeiten"
  }
}
```

## Usage

### Client Components

```typescript
"use client";

import { useTranslation } from "next-intl";

function LoginForm() {
  const t = useTranslation();

  return (
    <form>
      <label>{t("auth.email")}</label>
      <input type="email" />
      <button>{t("auth.signIn")}</button>
    </form>
  );
}
```

### Custom Hook

```typescript
import { useCommonTranslation } from "@/hooks/use-common-translation";

function SaveButton() {
  const { t } = useCommonTranslation();
  return <button>{t("common.save")}</button>;
}
```

## Language Switching

Cookie-based (no URL routing):

```typescript
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

function LanguageSwitcher() {
  const router = useRouter();

  const switchLanguage = (locale: "de" | "en") => {
    Cookies.set("language", locale, { expires: 365 });
    router.refresh();
  };

  return (
    <select onChange={(e) => switchLanguage(e.target.value)}>
      <option value="de">Deutsch</option>
      <option value="en">English</option>
    </select>
  );
}
```

## Adding Translations

1. Add key to **both** `de/` and `en/` files
2. Use descriptive nested keys
3. Keep German as primary language
4. Test both languages in UI
