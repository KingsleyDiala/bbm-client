# Layouts Directory

Application layout components (header, sidebar, navigation).

## Available Layouts

| Layout       | Description                     |
| ------------ | ------------------------------- |
| `hydrogen/`  | Main dashboard layout (default) |
| `lithium/`   | Alternative dashboard layout    |
| `helium/`    | Minimal layout variant          |
| `beryllium/` | Expanded sidebar layout         |

## Structure

Each layout contains:

```
hydrogen/
├── layout.tsx               # Main layout wrapper
├── header.tsx               # Top header bar
├── sidebar.tsx              # Side navigation
├── menu-items.tsx           # Navigation items config
└── translated-menu-items.tsx # i18n menu items
```

## Shared Components

```
layouts/
├── header-menu-right.tsx    # Right-side header menu
├── notification-dropdown.tsx # Notification bell
├── messages-dropdown.tsx    # Message dropdown
├── profile-menu.tsx         # User profile menu
└── hamburger-button.tsx     # Mobile menu toggle
```

## Using a Layout

```typescript
// app/layout.tsx or page layout
import HydrogenLayout from "@/layouts/hydrogen/layout";

export default function DashboardLayout({ children }) {
  return (
    <HydrogenLayout>
      {children}
    </HydrogenLayout>
  );
}
```

## Layout Components

### Header

```typescript
// layouts/hydrogen/header.tsx
"use client";

import ProfileMenu from "@/layouts/profile-menu";
import NotificationDropdown from "@/layouts/notification-dropdown";

export default function Header() {
  return (
    <header className="flex items-center justify-between px-4 h-16">
      <Logo />
      <div className="flex items-center gap-4">
        <NotificationDropdown />
        <ProfileMenu />
      </div>
    </header>
  );
}
```

### Sidebar

```typescript
// layouts/hydrogen/sidebar.tsx
"use client";

import { translatedMenuItems } from "./translated-menu-items";

export default function Sidebar() {
  const menuItems = translatedMenuItems();

  return (
    <aside className="w-64 bg-gray-900">
      <nav>
        {menuItems.map(item => (
          <MenuItem key={item.href} {...item} />
        ))}
      </nav>
    </aside>
  );
}
```

## Menu Configuration

```typescript
// layouts/hydrogen/menu-items.tsx
export const menuItems = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: HomeIcon,
  },
  {
    name: 'Students',
    href: '/students',
    icon: UsersIcon,
    children: [
      { name: 'All Students', href: '/students' },
      { name: 'Add Student', href: '/students/create' },
    ],
  },
];
```

## Responsive Design

Layouts support mobile with:

- Collapsible sidebar
- Hamburger menu toggle
- Touch-friendly navigation
