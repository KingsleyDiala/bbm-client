# Styles Directory

Global and component-specific CSS.

## Files

| File                       | Purpose                            |
| -------------------------- | ---------------------------------- |
| `globals.css`              | Global styles and Tailwind imports |
| `_variables.css`           | CSS custom properties              |
| `_keyframe-animations.css` | Animation definitions              |
| `tiptap.css`               | Tiptap editor styles               |

## Global Styles (`globals.css`)

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Custom global styles */
@layer base {
  html {
    font-family: var(--font-inter);
  }
}

@layer components {
  .btn-primary {
    @apply rounded-md bg-blue-500 px-4 py-2 text-white;
  }
}
```

## CSS Variables (`_variables.css`)

```css
:root {
  /* Colors */
  --primary: 210 100% 50%;
  --primary-foreground: 0 0% 100%;
  --secondary: 220 10% 95%;
  --background: 0 0% 100%;
  --foreground: 220 10% 10%;

  /* Spacing */
  --sidebar-width: 16rem;
  --header-height: 4rem;
}

[data-theme='dark'] {
  --background: 220 10% 10%;
  --foreground: 0 0% 100%;
}
```

## Animations (`_keyframe-animations.css`)

```css
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    transform: translateY(10px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.animate-fadeIn {
  animation: fadeIn 0.3s ease-out;
}

.animate-slideUp {
  animation: slideUp 0.3s ease-out;
}
```

## Usage

Import in layout:

```typescript
// app/layout.tsx
import '@/styles/globals.css';
```

Use CSS variables in Tailwind:

```typescript
<div className="bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]">
```

## Tailwind Configuration

Styles integrate with `tailwind.config.ts`:

```typescript
// tailwind.config.ts
export default {
  theme: {
    extend: {
      colors: {
        primary: 'hsl(var(--primary))',
        secondary: 'hsl(var(--secondary))',
      },
    },
  },
};
```
