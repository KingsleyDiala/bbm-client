# Types Directory

TypeScript type definitions.

## Files

| File                      | Purpose            |
| ------------------------- | ------------------ |
| `index.ts`                | Main type exports  |
| `i18n.ts`                 | Translation types  |
| `messages.ts`             | Message types      |
| `notifications.ts`        | Notification types |
| `audit-logs.ts`           | Audit log types    |
| `document-templates.ts`   | Document types     |
| `student-exam.ts`         | Exam types         |
| `license-application.ts`  | License types      |
| `compliance-documents.ts` | Compliance types   |

## Common Types (`index.ts`)

```typescript
// Types exported from index.ts
export interface Address {
  street: string;
  city: string;
  zipCode: string;
  country: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type: TEventType;
}

export type TEventType = 'lesson' | 'exam' | 'meeting' | 'holiday';
```

## Entity Types

```typescript
// types/student.ts
export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  birthDate: string;
  phone?: string;
  address?: Address;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateStudentInput {
  firstName: string;
  lastName: string;
  email: string;
  birthDate: string;
  phone?: string;
}
```

## API Response Types

```typescript
// types/api.ts
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
```

## Usage

```typescript
import { Student, CreateStudentInput, ApiResponse } from '@/types';

const createStudent = async (
  data: CreateStudentInput
): Promise<ApiResponse<Student>> => {
  const response = await apiClient.post('/students', data);
  return response.data;
};
```

## Best Practices

1. Export types from `index.ts` for easy imports
2. Use interfaces for object shapes
3. Use type aliases for unions/primitives
4. Keep types close to their usage
5. Avoid `any` - use `unknown` if needed
