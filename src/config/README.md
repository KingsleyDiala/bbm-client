# Config Directory

Global configuration constants and settings.

## Files

| File               | Purpose                       |
| ------------------ | ----------------------------- |
| `routes.ts`        | Centralized route definitions |
| `constants.ts`     | App-wide constants            |
| `enums.ts`         | TypeScript enums              |
| `color-presets.ts` | Color theme definitions       |
| `query-config.ts`  | React Query settings          |
| `site.config.tsx`  | Site metadata                 |
| `local-storage.ts` | LocalStorage keys             |
| `messages.ts`      | Message templates             |

## Routes (`routes.ts`)

Centralized route definitions with dynamic path support:

```typescript
import { routes } from "@/config/routes";

// Static routes
<Link href={routes.dashboard}>Dashboard</Link>

// Dynamic routes
<Link href={routes.fsManager.fahrschueler.details(studentId)}>
  View Student
</Link>
```

Route structure:

```typescript
export const routes = {
  home: '/',
  dashboard: '/dashboard',
  fsManager: {
    fahrschueler: {
      list: '/fs-manager/students',
      details: (id: string) => `/fs-manager/students/${id}`,
      create: '/fs-manager/students/create',
    },
    // ... more routes
  },
};
```

## Constants (`constants.ts`)

```typescript
import {
  CART_KEY,
  CURRENCY_CODE,
  LOCALE,
  ROW_PER_PAGE_OPTIONS,
} from '@/config/constants';

// Usage
localStorage.getItem(CART_KEY);
formatCurrency(price, CURRENCY_CODE); // EUR
```

## Query Config (`query-config.ts`)

React Query defaults:

```typescript
export const queryConfig = {
  staleTime: 5 * 60 * 1000, // 5 minutes
  cacheTime: 10 * 60 * 1000, // 10 minutes
  retry: 1,
  refetchOnWindowFocus: true,
};
```

## Usage

```typescript
// Import specific config
import { routes } from '@/config/routes';
import { CURRENCY_CODE } from '@/config/constants';
import { queryConfig } from '@/config/query-config';
```

## Adding Configuration

1. Add to appropriate file
2. Export as named constant
3. Use throughout app for consistency
4. Document any complex configuration
