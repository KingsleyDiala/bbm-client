# 🍪 Cookie-Based Locale System

This system allows the backend to know the user's preferred language by storing the locale in cookies. This enables server-side components to render content in the correct language from the first request.

## 🎯 How It Works

### 1. **Client-Side Language Switching**

When a user changes their language preference:

1. **localStorage** is updated for client-side persistence
2. **i18next** language is changed for immediate UI updates
3. **Client-side cookie** is set for immediate server requests
4. **Server-side cookie** is updated via server action for future requests

### 2. **Server-Side Locale Detection**

Server components can read the user's locale from:

1. **Cookies** (primary source)
2. **Accept-Language header** (fallback)
3. **Default locale** ('de') as final fallback

## 🔧 Usage

### Client Components (Language Switching)

```tsx
'use client';

import { useLocale } from '@/hooks/use-locale';

export default function MyComponent() {
  const { currentLocale, changeLanguage, availableLocales } = useLocale();

  const handleLanguageChange = async (locale: 'de' | 'en') => {
    await changeLanguage(locale);
    // Automatically updates:
    // ✅ localStorage for client persistence
    // ✅ i18next for immediate UI updates
    // ✅ Client & server cookies for server access
    // ✅ API request headers for backend communication
  };

  return (
    <div>
      <p>Current locale: {currentLocale}</p>
      <button onClick={() => handleLanguageChange('de')}>Deutsch</button>
      <button onClick={() => handleLanguageChange('en')}>English</button>
    </div>
  );
}
```

### API Requests (Automatic Headers)

```tsx
import { accountApi, updateApiLocale, getApiLocale } from '@/utils/api-core';

// All API requests automatically include language headers
const response = await accountApi.get('/some-endpoint');
// Headers sent:
// Accept-Language: de (or en)
// X-User-Locale: de (or en)

// Manually update API locale if needed
updateApiLocale('en');

// Check current API locale
const currentApiLocale = getApiLocale(); // 'de' or 'en'
```

### Server Components (Reading Locale)

```tsx
import { getUserLocale } from '@/lib/server-translations';
import { headers } from 'next/headers';

export default async function MyServerComponent() {
  // Get user's locale from cookies
  const headersList = headers();
  const userLocale = getUserLocale(headersList);

  const { t } = await getAuthTranslation(userLocale);

  return (
    <div>
      <h1>{t('pages.signIn.title')}</h1>
      <p>Rendering in: {userLocale}</p>
    </div>
  );
}
```

### Server Actions

```tsx
'use server';

import { setLocaleCookie, getLocaleCookie } from '@/lib/server-actions/locale';

export async function updateUserLanguage(locale: 'de' | 'en') {
  await setLocaleCookie(locale);
  // Cookie is now available for all subsequent requests
}

export async function getCurrentUserLocale() {
  const locale = await getLocaleCookie();
  return locale; // 'de' or 'en'
}
```

## 🛠️ Architecture

### Files Structure

```txt
src/
├── utils/cookies.ts                 # Cookie utility functions
├── hooks/use-locale.ts             # Client-side locale management hook
├── lib/server-actions/locale.ts    # Server actions for locale cookies
├── lib/server-translations.ts      # Updated getUserLocale function
├── components/language-switcher.tsx # Updated to use cookies
└── middleware.ts                   # Cookie initialization middleware
```

### Key Components

1. **Cookie Utilities** (`src/utils/cookies.ts`)

   - Client and server-side cookie operations
   - Locale-specific helper functions
   - Cookie configuration constants

2. **Locale Hook** (`src/hooks/use-locale.ts`)

   - Manages localStorage, i18next, and cookies
   - Provides async language change function
   - Syncs client and server state

3. **Server Actions** (`src/lib/server-actions/locale.ts`)

   - Server-side cookie management
   - Type-safe locale operations
   - Secure cookie configuration

4. **Middleware** (`src/middleware.ts`)
   - Initializes default locale cookie
   - Ensures consistent cookie presence
   - Security headers for production

## 🔒 Security

- **HttpOnly: false** - Allows client-side reading for immediate use
- **SameSite: Lax** - CSRF protection while allowing normal navigation
- **Secure: true** - HTTPS-only in production (handled by Next.js)
- **1-year expiration** - Long-term preference storage

## ⚡ Performance Benefits

1. **No Hydration Mismatches** - Server renders with correct locale from first request
2. **Immediate Updates** - Client-side cookie updates take effect immediately
3. **Persistent Preferences** - User language preference survives browser restarts
4. **SEO Friendly** - Search engines see properly localized content

## 🧪 Testing

The system automatically:

- ✅ Sets default 'de' locale if no cookie exists
- ✅ Validates locale values ('de' or 'en' only)
- ✅ Falls back gracefully if invalid locale detected
- ✅ Syncs between localStorage and cookies
- ✅ Updates server-side rendering immediately

## 🎯 Backend Integration

Your backend can now:

1. **Read locale from cookies** in API requests
2. **Read locale from headers** for immediate detection
3. **Return localized data** based on user preference
4. **Send emails** in user's preferred language
5. **Log events** with locale context
6. **Customize responses** per language

### Headers Sent to Backend

Every API request automatically includes:

```http
Cookie: language=de
Accept-Language: de
X-User-Locale: de
X-Client-User-Agent: Mozilla/5.0...
X-Device-ID: nextjs-client
```

### Example API Integration

````typescript
// In your API routes
export async function GET(request: Request) {
  // Method 1: Read from headers
  const locale = request.headers.get('X-User-Locale'); // 'de' or 'en'

  // Method 2: Read from cookies
  const getUserLocale = (request: Request) => {
    const cookieHeader = request.headers.get('cookie');
    // Parse language cookie...
  };

  // Return data in user's language
  const localizedData = await fetchDataInLanguage(locale);

  return Response.json(localizedData);
}
```## 📝 Migration Notes

If you had localStorage-only locale storage:

1. **No breaking changes** - existing localStorage values are preserved
2. **Automatic upgrade** - cookies are set when user changes language
3. **Backward compatible** - system works with or without cookies
4. **Gradual adoption** - users get cookies as they interact with language switcher

The system is production-ready and requires no additional configuration! 🚀
````
