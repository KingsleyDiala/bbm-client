# Hooks Directory

Custom React hooks for reusable logic.

## Structure

```
hooks/
├── api/                     # API-specific hooks
│   ├── use-fetch-students.ts
│   ├── use-fetch-instructors.ts
│   ├── use-student-exams.ts
│   └── ...
├── use-auth.ts              # Authentication with permissions
├── use-debounce.ts          # Debounced values
├── use-local-storage.ts     # LocalStorage state
├── use-table.ts             # Table filtering/sorting
├── use-mobile.ts            # Mobile detection
├── use-disclosure-state.ts  # Modal/drawer state
├── use-tiptap-editor.ts     # Rich text editor
├── use-confirmation-modal.tsx
└── with-auth.tsx            # Auth HOC
```

## Core Hooks

### `useAuth`

```typescript
import { useAuth } from "@/hooks/use-auth";

function MyComponent() {
  const { user, isAuthenticated, loading, can } = useAuth();

  if (loading) return <Spinner />;
  if (!isAuthenticated) return <Redirect to="/login" />;

  // Permission checks
  if (can.readUsers()) {
    // Show user list
  }

  return <div>Welcome, {user.name}</div>;
}
```

### `useDebounce`

```typescript
import { useDebounce } from '@/hooks/use-debounce';

function SearchInput() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    // Fetch with debounced value
    fetchResults(debouncedSearch);
  }, [debouncedSearch]);
}
```

### `useLocalStorage`

```typescript
import { useLocalStorage } from "@/hooks/use-local-storage";

function Settings() {
  const [theme, setTheme] = useLocalStorage("theme", "light");

  return (
    <button onClick={() => setTheme(t => t === "light" ? "dark" : "light")}>
      Toggle Theme
    </button>
  );
}
```

### `useTable`

```typescript
import { useTable } from "@/hooks/use-table";

function StudentTable({ data }) {
  const {
    sortConfig,
    handleSort,
    filteredData,
    handleFilter,
    paginatedData,
    currentPage,
    setCurrentPage
  } = useTable(data, { pageSize: 10 });

  return (
    <Table
      data={paginatedData}
      onSort={handleSort}
      sortConfig={sortConfig}
    />
  );
}
```

## API Hooks

```typescript
// hooks/api/use-fetch-students.ts
import { useQuery } from "@tanstack/react-query";
import { studentsApi } from "@/data/api";

export const useFetchStudents = (options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: ["students"],
    queryFn: studentsApi.getAll,
    ...options
  });
};

// Usage
function StudentList() {
  const { data, isLoading, error } = useFetchStudents();

  if (isLoading) return <Spinner />;
  if (error) return <Error message={error.message} />;

  return <Table data={data} />;
}
```

## Creating New Hooks

1. Create file: `use-[feature].ts`
2. Follow React hooks rules
3. Return typed values
4. Handle loading/error states for async hooks

```typescript
// hooks/use-my-feature.ts
import { useState, useCallback } from 'react';

export function useMyFeature(initialValue: string) {
  const [value, setValue] = useState(initialValue);

  const reset = useCallback(() => {
    setValue(initialValue);
  }, [initialValue]);

  return { value, setValue, reset };
}
```
