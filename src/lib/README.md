# Lib Directory

Core library functions and providers.

## Files

| File                | Purpose                           |
| ------------------- | --------------------------------- |
| `auth-context.tsx`  | Authentication provider and hooks |
| `api-client.ts`     | Axios instance with interceptors  |
| `token-manager.ts`  | JWT token management              |
| `server-i18n.ts`    | Server-side i18n helpers          |
| `utils.ts`          | Utility functions (cn, clsx)      |
| `tiptap-utils.ts`   | Rich text editor utilities        |
| `i18n-constants.ts` | i18n configuration                |

## Auth Context (`auth-context.tsx`)

Provides authentication state globally:

```typescript
"use client";

import { useAuth, useAuthUser } from "@/lib/auth-context";

function MyComponent() {
  const { user, isAuthenticated, loading, login, logout } = useAuth();

  if (loading) return <Spinner />;

  if (!isAuthenticated) {
    return <button onClick={() => login(email, password)}>Login</button>;
  }

  return (
    <div>
      <p>Welcome, {user.name}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### Permission Checking

```typescript
const { can } = useAuth();

if (can.readUsers()) {
  // Show users section
}

if (can.writeStudents()) {
  // Show create student button
}
```

## API Client (`api-client.ts`)

Axios instance with automatic token refresh:

```typescript
import { apiClient } from '@/lib/api-client';

// All requests go through proxy for mobile compatibility
const response = await apiClient.get('/students');
const data = await apiClient.post('/students', { name: 'John' });
```

Features:

- Base URL: `/api/proxy` (browser) or backend URL (server)
- Automatic token refresh on 401
- Redirect on auth failure
- Cookie-based authentication

## Token Manager (`token-manager.ts`)

Handles JWT tokens:

```typescript
import { refreshAccessToken, clearTokens } from '@/lib/token-manager';

// Token refresh is automatic via interceptors
// Manual refresh if needed:
await refreshAccessToken();

// Clear on logout:
clearTokens();
```

## Server i18n (`server-i18n.ts`)

Server-side translation helpers:

```typescript
// In server components
import { getServerTranslations } from "@/lib/server-i18n";

export default async function Page() {
  const t = await getServerTranslations();
  return <h1>{t("common.welcome")}</h1>;
}
```

## Usage Pattern

```typescript
// Wrap app with AuthProvider
// app/layout.tsx
import { AuthProvider } from "@/lib/auth-context";

export default function RootLayout({ children }) {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
}
```
