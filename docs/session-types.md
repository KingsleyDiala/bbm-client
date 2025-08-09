# Enhanced NextAuth Session Types

## Overview

The `useSession` hook from NextAuth now has proper TypeScript typing with complete type safety for accessing account data, user information, and permissions. This enhancement provides full intellisense support and prevents runtime errors.

## What's New

### 1. Enhanced Session Interface

The session object now includes properly typed properties:

```typescript
const { data: session } = useSession();

if (session) {
  // User information
  const userId = session.user.id; // string
  const userEmail = session.user.email; // string
  const userName = session.user.name; // string
  const entityId = session.user.userId; // string (entity_id from account)

  // Complete account profile
  const account = session.account; // AccountProfile
  const accountId = session.account.id; // string
  const entityType = session.account.entity_type; // EntityType
  const entityData = session.account.entity; // Entity data
  const roles = session.account.roles; // AccountRole[]
  const isActive = session.account.is_active; // boolean

  // Permissions array
  const permissions = session.permissions; // string[]
}
```

### 2. Custom useAuth Hook

For even better developer experience, use the custom `useAuth` hook which provides additional utilities:

```typescript
import { useAuth } from '@/hooks/use-auth';

function MyComponent() {
  const {
    // Session status
    isLoading,
    isAuthenticated,
    status,

    // Data
    session,
    user,
    account,
    permissions,

    // Permission checks
    can,
    isRole,

    // Entity information
    entity,

    // Account information
    accountInfo,
  } = useAuth();

  // Easy permission checking
  if (can.readUsers()) {
    // User can read users
  }

  // Role checking
  if (isRole.admin()) {
    // User is an admin
  }

  // Entity checks
  if (entity.isInstructor) {
    // User is an instructor
  }
}
```

### 3. Type-Safe Permission Checking

```typescript
// Permission checks with full type safety
const canManageUsers = can.manageUsers();
const canTeachLessons = can.teachLessons();
const hasCustomPermission = can.hasPermission('CUSTOM_PERMISSION');

// Role checks
const isSuperAdmin = isRole.superAdmin();
const isInstructor = isRole.instructor();
const canTeach = isRole.canTeach();
```

### 4. Entity Access Control

```typescript
// Check access to specific entity data
const canAccessStudentData = can.accessEntityData('STUDENT', studentId);
const canAccessOwnData = can.accessOwnData();

// Entity information
const userEntityType = entity.type; // 'USER' | 'STUDENT' | 'INSTRUCTOR'
const userEntityId = entity.id; // string
const entityData = entity.data; // Complete entity object
```

## Usage Examples

### Basic Session Access

```typescript
import { useSession } from 'next-auth/react';

function ProfileComponent() {
  const { data: session, status } = useSession();

  if (status === 'loading') return <div>Loading...</div>;
  if (!session) return <div>Not authenticated</div>;

  return (
    <div>
      <h1>Welcome, {session.user.name}!</h1>
      <p>Email: {session.user.email}</p>
      <p>Entity Type: {session.account.entity_type}</p>
      <p>Permissions: {session.permissions.join(', ')}</p>
    </div>
  );
}
```

### Advanced Permission-Based Rendering

```typescript
import { useAuth } from '@/hooks/use-auth';

function AdminPanel() {
  const { can, isRole, entity } = useAuth();

  return (
    <div>
      {can.manageUsers() && (
        <button>Manage Users</button>
      )}

      {can.teachLessons() && (
        <button>Schedule Lesson</button>
      )}

      {isRole.admin() && (
        <button>Admin Settings</button>
      )}

      {entity.isInstructor && (
        <div>Instructor Dashboard</div>
      )}
    </div>
  );
}
```

### Conditional Data Access

```typescript
function StudentList() {
  const { can, account } = useAuth();

  // Only show student list if user has permission
  if (!can.readUsers()) {
    return <div>Access denied</div>;
  }

  return (
    <div>
      <h2>Student List</h2>
      {/* Student list component */}
    </div>
  );
}
```

## Benefits

1. **Type Safety**: Full TypeScript support with intellisense
2. **Runtime Safety**: Prevents undefined access errors
3. **Developer Experience**: Clear API with helpful utilities
4. **Permission Management**: Easy and consistent permission checking
5. **Role-Based Access**: Simple role verification methods
6. **Entity Awareness**: Built-in entity type and access control

## Migration

No migration is needed! The enhanced types are backward compatible. Existing code using `useSession` will continue to work with improved type safety.

For new code, consider using the `useAuth` hook for the best developer experience and additional utilities.
