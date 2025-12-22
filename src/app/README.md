# App Directory

Next.js 14 App Router structure with pages and layouts.

## Structure

```
app/
├── auth/                    # Authentication pages
│   ├── sign-in/
│   ├── signup/
│   ├── forgot-password/
│   ├── reset-password/
│   └── otp/
├── shared/                  # Dashboard feature pages
│   ├── fs-manager/          # Driving school management
│   ├── stammdaten/          # Master data (branches, classes, vehicles)
│   ├── account-settings/    # User profile settings
│   ├── ecommerce/           # E-commerce features
│   ├── event-calendar/      # Calendar management
│   ├── fahrzeuge/           # Vehicle management
│   └── student/             # Student pages
├── api/                     # API routes
│   └── proxy/               # Backend proxy for mobile
└── layout.tsx               # Root layout
```

## Page Structure

Each page directory contains:

```
sign-in/
├── page.tsx                 # Next.js page component
├── sign-in-form.tsx         # Form component
└── sign-in-page-content.tsx # Page content wrapper
```

## Creating a New Page

```typescript
// app/shared/my-feature/page.tsx
import MyFeatureContent from "./my-feature-content";

export default function MyFeaturePage() {
  return <MyFeatureContent />;
}
```

```typescript
// app/shared/my-feature/my-feature-content.tsx
"use client";

import { useAuth } from "@/lib/auth-context";

export default function MyFeatureContent() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div>
      <h1>My Feature</h1>
      {/* Content */}
    </div>
  );
}
```

## API Routes

Proxy routes handle backend communication:

```typescript
// app/api/proxy/route.ts
export async function POST(request: Request) {
  // Forward to backend with cookies
}
```

## Patterns

- Use `"use client"` for interactive components
- Server components for static content
- Import hooks from `/hooks/`
- Use `/lib/auth-context` for auth state
- Consume APIs from `/data/api/`
