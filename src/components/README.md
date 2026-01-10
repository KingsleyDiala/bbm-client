# Components Directory

Reusable React components organized by type and domain.

## Structure

```
components/
├── ui/                      # Base UI components
│   ├── api-error.tsx        # Error display with i18n
│   ├── alert-dialog.tsx     # Confirmation dialogs
│   ├── pagination.tsx       # Pagination controls
│   ├── file-input.tsx       # File upload input
│   ├── date-range-picker.tsx
│   └── avatar-card.tsx
├── controlled-table/        # Data table components
│   ├── index.tsx            # Main table
│   ├── table-filter.tsx     # Filter controls
│   ├── table-pagination.tsx # Pagination
│   └── status-field.tsx     # Status renderer
├── tiptap-ui/               # Rich editor components
├── tiptap-templates/        # Email templates
├── alert/
├── charts/
├── cards/
├── invoice/
└── compliance-documents/
```

## Component Pattern

```typescript
"use client";

import React from "react";
import cn from "@/utils/class-names";

interface ButtonProps {
  variant?: "primary" | "secondary";
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Button({
  variant = "primary",
  children,
  className,
  onClick
}: ButtonProps) {
  return (
    <button
      className={cn(
        "px-4 py-2 rounded-md",
        variant === "primary" && "bg-blue-500 text-white",
        variant === "secondary" && "bg-gray-200 text-gray-800",
        className
      )}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
```

## Class Name Utility

Always use `cn()` for Tailwind class merging:

```typescript
import cn from "@/utils/class-names";

<div className={cn(
  "base-classes",
  isActive && "active-classes",
  className // Allow overrides from props
)}>
```

## Client Components

Mark interactive components with `"use client"`:

```typescript
"use client";

import { useState } from "react";

export function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(c => c + 1)}>{count}</button>;
}
```

## Using Translations

```typescript
"use client";

import { useCommonTranslation } from "@/hooks/use-common-translation";

export function SaveButton() {
  const { t } = useCommonTranslation();
  return <button>{t("common.save")}</button>;
}
```

## Adding New Components

1. Create file in appropriate subdirectory
2. Add `"use client"` if interactive
3. Define TypeScript interface for props
4. Use `cn()` for class merging
5. Export named function (not default)
