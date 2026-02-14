# BABM Permission Matrix

This document defines which roles have which permissions in the BABM system.

## Overview

The BABM system uses a **Granular CRUD Permission Pattern**:

- `CREATE_X` - Create new records
- `READ_X` - View/list records
- `UPDATE_X` - Edit existing records
- `DELETE_X` - Delete records
- `MANAGE_X` / `SIGN_X` / `BOOK_X` - Action-based permissions for non-CRUD operations

## System Roles

| Role            | Description                                        | System Role |
| --------------- | -------------------------------------------------- | ----------- |
| **SUPER_ADMIN** | Full system access                                 | Yes         |
| **ADMIN**       | Administrator with comprehensive management rights | Yes         |
| **OWNER**       | Driving school owner with management rights        | Yes         |
| **MANAGER**     | Manager for instructors and students               | Yes         |
| **INSTRUCTOR**  | Driving instructor                                 | Yes         |
| **STUDENT**     | Driving student                                    | Yes         |
| **USER**        | Basic user with minimal rights                     | Yes         |

## Permission Matrix

Legend: ✅ = Has Permission | ❌ = No Permission

### User Management

| Permission   | SUPER_ADMIN | ADMIN | OWNER | MANAGER | INSTRUCTOR | STUDENT | USER |
| ------------ | :---------: | :---: | :---: | :-----: | :--------: | :-----: | :--: |
| CREATE_USERS |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |
| READ_USERS   |     ✅      |  ✅   |  ✅   |   ✅    |     ❌     |   ❌    |  ❌  |
| UPDATE_USERS |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |
| DELETE_USERS |     ✅      |  ✅   |  ❌   |   ❌    |     ❌     |   ❌    |  ❌  |
| MANAGE_ROLES |     ✅      |  ✅   |  ❌   |   ❌    |     ❌     |   ❌    |  ❌  |

### Student Management

| Permission      | SUPER_ADMIN | ADMIN | OWNER | MANAGER | INSTRUCTOR | STUDENT | USER |
| --------------- | :---------: | :---: | :---: | :-----: | :--------: | :-----: | :--: |
| CREATE_STUDENTS |     ✅      |  ✅   |  ✅   |   ✅    |     ❌     |   ❌    |  ❌  |
| READ_STUDENTS   |     ✅      |  ✅   |  ✅   |   ✅    |     ✅     |   ❌    |  ❌  |
| UPDATE_STUDENTS |     ✅      |  ✅   |  ✅   |   ✅    |     ❌     |   ❌    |  ❌  |
| DELETE_STUDENTS |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |

### Instructor Management

| Permission         | SUPER_ADMIN | ADMIN | OWNER | MANAGER | INSTRUCTOR | STUDENT | USER |
| ------------------ | :---------: | :---: | :---: | :-----: | :--------: | :-----: | :--: |
| CREATE_INSTRUCTORS |     ✅      |  ✅   |  ✅   |   ✅    |     ❌     |   ❌    |  ❌  |
| READ_INSTRUCTORS   |     ✅      |  ✅   |  ✅   |   ✅    |     ✅     |   ❌    |  ❌  |
| UPDATE_INSTRUCTORS |     ✅      |  ✅   |  ✅   |   ✅    |     ❌     |   ❌    |  ❌  |
| DELETE_INSTRUCTORS |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |

### Lesson Management

| Permission      | SUPER_ADMIN | ADMIN | OWNER | MANAGER | INSTRUCTOR | STUDENT | USER |
| --------------- | :---------: | :---: | :---: | :-----: | :--------: | :-----: | :--: |
| TEACH_LESSONS   |     ✅      |  ✅   |  ❌   |   ❌    |     ✅     |   ❌    |  ❌  |
| BOOK_LESSONS    |     ✅      |  ✅   |  ✅   |   ✅    |     ❌     |   ✅    |  ❌  |
| CANCEL_LESSONS  |     ✅      |  ✅   |  ✅   |   ✅    |     ❌     |   ✅    |  ❌  |
| MANAGE_SCHEDULE |     ✅      |  ✅   |  ✅   |   ✅    |     ✅     |   ❌    |  ❌  |

### Document Management

| Permission       | SUPER_ADMIN | ADMIN | OWNER | MANAGER | INSTRUCTOR | STUDENT | USER |
| ---------------- | :---------: | :---: | :---: | :-----: | :--------: | :-----: | :--: |
| CREATE_DOCUMENTS |     ✅      |  ✅   |  ✅   |   ✅    |     ❌     |   ❌    |  ❌  |
| READ_DOCUMENTS   |     ✅      |  ✅   |  ✅   |   ✅    |     ✅     |   ✅    |  ❌  |
| UPDATE_DOCUMENTS |     ✅      |  ✅   |  ✅   |   ✅    |     ❌     |   ❌    |  ❌  |
| DELETE_DOCUMENTS |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |
| SIGN_DOCUMENTS   |     ✅      |  ✅   |  ❌   |   ❌    |     ✅     |   ✅    |  ❌  |

### Document Templates

| Permission               | SUPER_ADMIN | ADMIN | OWNER | MANAGER | INSTRUCTOR | STUDENT | USER |
| ------------------------ | :---------: | :---: | :---: | :-----: | :--------: | :-----: | :--: |
| CREATE_DOCUMENT_TEMPLATE |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |
| READ_DOCUMENT_TEMPLATE   |     ✅      |  ✅   |  ✅   |   ✅    |     ✅     |   ❌    |  ❌  |
| UPDATE_DOCUMENT_TEMPLATE |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |
| DELETE_DOCUMENT_TEMPLATE |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |

### Student Documents

| Permission              | SUPER_ADMIN | ADMIN | OWNER | MANAGER | INSTRUCTOR | STUDENT | USER |
| ----------------------- | :---------: | :---: | :---: | :-----: | :--------: | :-----: | :--: |
| CREATE_STUDENT_DOCUMENT |     ✅      |  ✅   |  ✅   |   ✅    |     ❌     |   ❌    |  ❌  |
| READ_STUDENT_DOCUMENT   |     ✅      |  ✅   |  ✅   |   ✅    |     ✅     |   ✅    |  ❌  |
| UPDATE_STUDENT_DOCUMENT |     ✅      |  ✅   |  ✅   |   ✅    |     ❌     |   ❌    |  ❌  |
| DELETE_STUDENT_DOCUMENT |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |

### Invoices & Payments

| Permission             | SUPER_ADMIN | ADMIN | OWNER | MANAGER | INSTRUCTOR | STUDENT | USER |
| ---------------------- | :---------: | :---: | :---: | :-----: | :--------: | :-----: | :--: |
| CREATE_INVOICES        |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |
| READ_INVOICES          |     ✅      |  ✅   |  ✅   |   ✅    |     ❌     |   ✅    |  ❌  |
| UPDATE_INVOICES        |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |
| DELETE_INVOICES        |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |
| MANAGE_PAYMENTS        |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |
| READ_FINANCIAL_REPORTS |     ✅      |  ✅   |  ✅   |   ✅    |     ❌     |   ❌    |  ❌  |

### Exams

| Permission          | SUPER_ADMIN | ADMIN | OWNER | MANAGER | INSTRUCTOR | STUDENT | USER |
| ------------------- | :---------: | :---: | :---: | :-----: | :--------: | :-----: | :--: |
| SCHEDULE_EXAMS      |     ✅      |  ✅   |  ✅   |   ✅    |     ❌     |   ❌    |  ❌  |
| MANAGE_EXAM_RESULTS |     ✅      |  ✅   |  ✅   |   ✅    |     ❌     |   ❌    |  ❌  |

### Vehicles

| Permission      | SUPER_ADMIN | ADMIN | OWNER | MANAGER | INSTRUCTOR | STUDENT | USER |
| --------------- | :---------: | :---: | :---: | :-----: | :--------: | :-----: | :--: |
| CREATE_VEHICLES |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |
| READ_VEHICLES   |     ✅      |  ✅   |  ✅   |   ✅    |     ✅     |   ❌    |  ❌  |
| UPDATE_VEHICLES |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |
| DELETE_VEHICLES |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |

### Reports

| Permission     | SUPER_ADMIN | ADMIN | OWNER | MANAGER | INSTRUCTOR | STUDENT | USER |
| -------------- | :---------: | :---: | :---: | :-----: | :--------: | :-----: | :--: |
| CREATE_REPORTS |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |
| READ_REPORTS   |     ✅      |  ✅   |  ✅   |   ✅    |     ❌     |   ❌    |  ❌  |
| UPDATE_REPORTS |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |
| DELETE_REPORTS |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |

### Audit & System

| Permission              | SUPER_ADMIN | ADMIN | OWNER | MANAGER | INSTRUCTOR | STUDENT | USER |
| ----------------------- | :---------: | :---: | :---: | :-----: | :--------: | :-----: | :--: |
| READ_AUDIT_LOGS         |     ✅      |  ✅   |  ❌   |   ❌    |     ❌     |   ❌    |  ❌  |
| MANAGE_SYSTEM           |     ✅      |  ❌   |  ❌   |   ❌    |     ❌     |   ❌    |  ❌  |
| MANAGE_BRANCHES         |     ✅      |  ❌   |  ❌   |   ❌    |     ❌     |   ❌    |  ❌  |
| MANAGE_COMPANY_SETTINGS |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |
| MANAGE_FAHRSCHULE       |     ✅      |  ✅   |  ✅   |   ❌    |     ❌     |   ❌    |  ❌  |
| READ_FAHRSCHULE         |     ✅      |  ✅   |  ✅   |   ✅    |     ✅     |   ✅    |  ✅  |
| MANAGE_NOTIFICATIONS    |     ✅      |  ✅   |  ❌   |   ❌    |     ❌     |   ❌    |  ❌  |

## Permission Count by Role

| Role        | Total Permissions |
| ----------- | ----------------- |
| SUPER_ADMIN | 46 (all)          |
| ADMIN       | 43                |
| OWNER       | 38                |
| MANAGER     | 21                |
| INSTRUCTOR  | 10                |
| STUDENT     | 7                 |
| USER        | 1                 |

## Using Permissions in Code

### Frontend (React)

```typescript
import { useAuth } from '@/hooks/use-auth';

function MyComponent() {
  const { can, isRole } = useAuth();

  // Permission check
  if (can.createUsers()) {
    // Show create button
  }

  // Role check
  if (isRole.anyAdmin()) {
    // Show admin panel
  }

  // Entity access check
  if (can.accessEntityData('STUDENT', studentId)) {
    // Show student data
  }
}
```

### Permission Gate Component

```tsx
import { PermissionGate } from '@/hooks/with-auth';

<PermissionGate permission="MANAGE_ROLES" fallback={<AccessDenied />}>
  <RolesManager />
</PermissionGate>;
```

### Role-Based Component

```tsx
import { RoleBased } from '@/hooks/with-auth';

<RoleBased allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
  <AdminOnlyFeature />
</RoleBased>;
```

### Entity Access Component

```tsx
import { EntityAccess } from '@/hooks/with-auth';

<EntityAccess
  entityType="STUDENT"
  entityId={studentId}
  fallback={<AccessDenied />}
>
  <StudentDetails />
</EntityAccess>;
```

### Backend (Express)

```typescript
import { requirePermissions } from '@/middleware/account-auth-middleware';
import { PERMISSIONS } from '@/constants/rbac';

router.post(
  '/users',
  authenticateAccount,
  requirePermissions(PERMISSIONS.CREATE_USERS),
  createUser
);
```

## Complete API Reference

### useAuth() Hook

Returns an object with the following properties:

```typescript
const {
  // Session status
  isLoading, // boolean - True while auth is being checked
  isAuthenticated, // boolean - True if user is logged in

  // User and account data
  user, // User object or null
  account, // Account object or null
  permissions, // string[] - Array of permission names

  // Permission checking
  can, // Object with permission check methods

  // Role checking
  isRole, // Object with role check methods

  // Entity information
  entity, // { type, id, data, isUser, isStudent, isInstructor }

  // Account information
  accountInfo, // { id, email, isActive, isEmailVerified, lastLoginAt, ... }

  // Auth management
  refreshPermissions, // () => Promise<void> - Refresh permissions from server
  refreshTokens, // () => Promise<void> - Refresh auth tokens
  refreshAuth, // () => Promise<void> - Refresh all auth data

  // Utilities
  utils: {
    extractPermissions, // () => string[]
    getAllRoles, // () => Role[]
    getGermanRoles, // () => string[]
  },
} = useAuth();
```

### can.\* Permission Methods

All methods return `boolean`:

| Method                           | Permission               | Description                  |
| -------------------------------- | ------------------------ | ---------------------------- |
| `can.createUsers()`              | CREATE_USERS             | Create user accounts         |
| `can.readUsers()`                | READ_USERS               | View user accounts           |
| `can.updateUsers()`              | UPDATE_USERS             | Edit user accounts           |
| `can.deleteUsers()`              | DELETE_USERS             | Delete user accounts         |
| `can.manageRoles()`              | MANAGE_ROLES             | Assign roles to users        |
| `can.createStudents()`           | CREATE_STUDENTS          | Create student records       |
| `can.readStudents()`             | READ_STUDENTS            | View student records         |
| `can.updateStudents()`           | UPDATE_STUDENTS          | Edit student records         |
| `can.deleteStudents()`           | DELETE_STUDENTS          | Delete student records       |
| `can.createInstructors()`        | CREATE_INSTRUCTORS       | Create instructor records    |
| `can.readInstructors()`          | READ_INSTRUCTORS         | View instructor records      |
| `can.updateInstructors()`        | UPDATE_INSTRUCTORS       | Edit instructor records      |
| `can.deleteInstructors()`        | DELETE_INSTRUCTORS       | Delete instructor records    |
| `can.teachLessons()`             | TEACH_LESSONS            | Conduct driving lessons      |
| `can.bookLessons()`              | BOOK_LESSONS             | Book lessons                 |
| `can.cancelLessons()`            | CANCEL_LESSONS           | Cancel lessons               |
| `can.manageSchedule()`           | MANAGE_SCHEDULE          | Manage availability          |
| `can.createDocuments()`          | CREATE_DOCUMENTS         | Create documents             |
| `can.readDocuments()`            | READ_DOCUMENTS           | View documents               |
| `can.updateDocuments()`          | UPDATE_DOCUMENTS         | Edit documents               |
| `can.deleteDocuments()`          | DELETE_DOCUMENTS         | Delete documents             |
| `can.signDocuments()`            | SIGN_DOCUMENTS           | Sign documents               |
| `can.createDocumentTemplate()`   | CREATE_DOCUMENT_TEMPLATE | Create templates             |
| `can.readDocumentTemplate()`     | READ_DOCUMENT_TEMPLATE   | View templates               |
| `can.updateDocumentTemplate()`   | UPDATE_DOCUMENT_TEMPLATE | Edit templates               |
| `can.deleteDocumentTemplate()`   | DELETE_DOCUMENT_TEMPLATE | Delete templates             |
| `can.createStudentDocument()`    | CREATE_STUDENT_DOCUMENT  | Create student docs          |
| `can.readStudentDocument()`      | READ_STUDENT_DOCUMENT    | View student docs            |
| `can.updateStudentDocument()`    | UPDATE_STUDENT_DOCUMENT  | Edit student docs            |
| `can.deleteStudentDocument()`    | DELETE_STUDENT_DOCUMENT  | Delete student docs          |
| `can.createInvoices()`           | CREATE_INVOICES          | Create invoices              |
| `can.readInvoices()`             | READ_INVOICES            | View invoices                |
| `can.updateInvoices()`           | UPDATE_INVOICES          | Edit invoices                |
| `can.deleteInvoices()`           | DELETE_INVOICES          | Delete invoices              |
| `can.managePayments()`           | MANAGE_PAYMENTS          | Process payments             |
| `can.readFinancialReports()`     | READ_FINANCIAL_REPORTS   | View financial reports       |
| `can.scheduleExams()`            | SCHEDULE_EXAMS           | Schedule exams               |
| `can.manageExamResults()`        | MANAGE_EXAM_RESULTS      | Manage exam results          |
| `can.createVehicles()`           | CREATE_VEHICLES          | Create vehicles              |
| `can.readVehicles()`             | READ_VEHICLES            | View vehicles                |
| `can.updateVehicles()`           | UPDATE_VEHICLES          | Edit vehicles                |
| `can.deleteVehicles()`           | DELETE_VEHICLES          | Delete vehicles              |
| `can.createReports()`            | CREATE_REPORTS           | Create reports               |
| `can.readReports()`              | READ_REPORTS             | View reports                 |
| `can.updateReports()`            | UPDATE_REPORTS           | Edit reports                 |
| `can.deleteReports()`            | DELETE_REPORTS           | Delete reports               |
| `can.readAuditLogs()`            | READ_AUDIT_LOGS          | View audit logs              |
| `can.manageSystem()`             | MANAGE_SYSTEM            | System administration        |
| `can.manageBranches()`           | MANAGE_BRANCHES          | Manage branches              |
| `can.manageCompanySettings()`    | MANAGE_COMPANY_SETTINGS  | Manage company settings      |
| `can.manageFahrschule()`         | MANAGE_FAHRSCHULE        | Manage driving school        |
| `can.readFahrschule()`           | READ_FAHRSCHULE          | View driving school          |
| `can.manageNotifications()`      | MANAGE_NOTIFICATIONS     | Manage notifications         |
| `can.hasPermission(perm)`        | Any                      | Check any permission by name |
| `can.accessEntityData(type, id)` | Context-based            | Check entity access          |

### isRole.\* Role Methods

All methods return `boolean`:

| Method                | Description                                     |
| --------------------- | ----------------------------------------------- |
| `isRole.superAdmin()` | Check if user is SUPER_ADMIN                    |
| `isRole.admin()`      | Check if user is ADMIN                          |
| `isRole.manager()`    | Check if user is MANAGER                        |
| `isRole.instructor()` | Check if user is INSTRUCTOR                     |
| `isRole.student()`    | Check if user is STUDENT                        |
| `isRole.user()`       | Check if user is USER                           |
| `isRole.anyAdmin()`   | Check if user is SUPER_ADMIN, ADMIN, or MANAGER |
| `isRole.canTeach()`   | Check if user can conduct lessons               |

### Additional Hooks

```typescript
import {
  useRequireAuth,
  useRequirePermission,
  useRequireRole,
} from '@/hooks/use-auth';

// Throws error if not authenticated
const auth = useRequireAuth();

// Throws error if missing permission
const auth = useRequirePermission('CREATE_USERS');

// Throws error if missing role
const auth = useRequireRole('ADMIN');
```

### HOC Components

```typescript
import {
  withAuth,
  PermissionGate,
  RoleBased,
  EntityAccess,
} from '@/hooks/with-auth';

// HOC for wrapping components
const ProtectedComponent = withAuth(MyComponent, {
  requireAuth: true,
  requiredPermission: 'READ_USERS',
  requiredRole: 'ADMIN',
  fallback: LoadingComponent,
});
```

## Source of Truth

The authoritative source for role-permission mappings is:

- **Backend**: `ba-server/src/constants/rbac.ts`
- **Frontend**: `bbm-client/src/data/api/helper/auth.ts`
- **Database Seed**: `ba-server/scripts/seeds/roles-and-permissions.ts`

This documentation should be kept in sync with those files.
