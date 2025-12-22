# Utils Directory

Utility functions and helpers.

## Structure

```
utils/
├── validators/              # Zod validation schemas
│   ├── login.schema.ts
│   ├── signup.schema.ts
│   ├── create-student.schema.ts
│   └── ...
├── api-core.ts              # HTTP client methods
├── class-names.ts           # Tailwind class merging (cn)
├── format-date.ts           # Date formatting
├── format-number.ts         # Number formatting
├── to-currency.ts           # Currency formatting
├── export-to-csv.ts         # CSV export
├── email.ts                 # Email validation
├── cookies.ts               # Cookie management
├── translation-helpers.ts   # i18n helpers
└── ...
```

## Key Utilities

### Class Names (`class-names.ts`)

**Always use for Tailwind classes:**

```typescript
import cn from "@/utils/class-names";

<div className={cn(
  "px-4 py-2",              // Base classes
  isActive && "bg-blue-500", // Conditional
  className                  // Props override
)}>
```

### Date Formatting

```typescript
import { formatDate, formatDateTime, formatDateI18n } from "@/utils/format-date";

formatDate(new Date());          // "01.01.2024"
formatDateTime(new Date());      // "01.01.2024 14:30"
formatDateI18n(new Date(), "de"); // Localized format
```

### Currency Formatting

```typescript
import { toCurrency } from "@/utils/to-currency";

toCurrency(1234.56);        // "1.234,56 €"
toCurrency(1234.56, "USD"); // "$1,234.56"
```

### CSV Export

```typescript
import { exportToCSV } from "@/utils/export-to-csv";

exportToCSV(data, "students.csv", [
  { key: "firstName", label: "First Name" },
  { key: "lastName", label: "Last Name" },
  { key: "email", label: "Email" }
]);
```

## Validation Schemas

```typescript
// validators/create-student.schema.ts
import { z } from "zod";

export const createStudentSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email"),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format")
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
```

### Usage with React Hook Form

```typescript
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createStudentSchema, CreateStudentInput } from "@/utils/validators/create-student.schema";

function StudentForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<CreateStudentInput>({
    resolver: zodResolver(createStudentSchema)
  });

  const onSubmit = (data: CreateStudentInput) => {
    // data is validated and typed
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register("firstName")} />
      {errors.firstName && <span>{errors.firstName.message}</span>}
    </form>
  );
}
```

## Adding Utilities

1. Create file with descriptive name
2. Export named functions
3. Keep functions pure when possible
4. Add TypeScript types
5. Handle edge cases
