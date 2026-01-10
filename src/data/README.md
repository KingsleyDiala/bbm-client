# Data Directory

Mock data, API client definitions, and data transformation helpers.

## Structure

```
data/
├── api/                     # API endpoint definitions
│   ├── fs-manager/          # Driving school APIs
│   │   ├── students-api.ts
│   │   ├── instructor-api.ts
│   │   ├── lesson-api.ts
│   │   └── stammdaten/      # Master data APIs
│   ├── general/             # Common APIs
│   │   ├── user.ts
│   │   └── notifications.ts
│   ├── audit/               # Audit log APIs
│   ├── helper/              # Data transformation
│   │   ├── auth.ts          # Auth helpers
│   │   └── fahrschule/      # Domain helpers
│   ├── types.ts             # API response types
│   └── index.ts             # Exports all modules
├── users-data.ts            # Mock user data
├── profile-data.ts          # Mock profile data
└── invoice-data.ts          # Mock invoice data
```

## API Module Pattern

```typescript
// data/api/fs-manager/students-api.ts
import { apiClient } from '@/lib/api-client';
import { Student, CreateStudentInput } from '@/types';

export const studentsApi = {
  getAll: async (params?: { page?: number; limit?: number }) => {
    const response = await apiClient.get('/students', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get(`/students/${id}`);
    return response.data;
  },

  create: async (data: CreateStudentInput) => {
    const response = await apiClient.post('/students', data);
    return response.data;
  },

  update: async (id: string, data: Partial<CreateStudentInput>) => {
    const response = await apiClient.put(`/students/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await apiClient.delete(`/students/${id}`);
    return response.data;
  },
};
```

## Helper Functions

Transform and validate API data:

```typescript
// data/api/helper/fahrschule/students-data.ts
import { Student } from '@/types';

export const formatStudentForDisplay = (student: Student) => ({
  ...student,
  fullName: `${student.firstName} ${student.lastName}`,
  formattedBirthDate: formatDate(student.birthDate),
});

export const hasCompletedCourse = (student: Student) =>
  student.courses.some((c) => c.status === 'COMPLETED');
```

## Usage in Hooks

```typescript
// hooks/api/use-fetch-students.ts
import { useQuery } from '@tanstack/react-query';
import { studentsApi } from '@/data/api/fs-manager/students-api';

export const useFetchStudents = (params?: { page?: number }) => {
  return useQuery(['students', params], () => studentsApi.getAll(params));
};
```

## Adding New API Module

1. Create file: `data/api/[domain]/[entity]-api.ts`
2. Export object with CRUD methods
3. Use `apiClient` for HTTP calls
4. Add helpers in `data/api/helper/` if needed
5. Export from `data/api/index.ts`
