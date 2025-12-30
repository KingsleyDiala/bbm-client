# Server Directory

Server-side actions and utilities for Next.js Server Components.

## Files

| File             | Purpose                         |
| ---------------- | ------------------------------- |
| `uploadthing.ts` | File upload configuration       |
| `delete-file.ts` | Server action for file deletion |

## Server Actions

Use `"use server"` directive for server-side operations:

```typescript
// server/delete-file.ts
'use server';

import { utapi } from './uploadthing';

export async function deleteFile(fileKey: string) {
  try {
    await utapi.deleteFiles(fileKey);
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to delete file' };
  }
}
```

## File Upload (`uploadthing.ts`)

UploadThing configuration:

```typescript
// server/uploadthing.ts
import { createUploadthing, type FileRouter } from 'uploadthing/next';

const f = createUploadthing();

export const ourFileRouter = {
  imageUploader: f({ image: { maxFileSize: '4MB' } }).onUploadComplete(
    async ({ file }) => {
      console.log('Upload complete:', file.url);
    }
  ),

  documentUploader: f({ pdf: { maxFileSize: '16MB' } }).onUploadComplete(
    async ({ file }) => {
      console.log('Document uploaded:', file.url);
    }
  ),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
```

## Usage in Client Components

```typescript
"use client";

import { deleteFile } from "@/server/delete-file";

function FileManager() {
  const handleDelete = async (fileKey: string) => {
    const result = await deleteFile(fileKey);
    if (result.success) {
      // Update UI
    }
  };

  return (
    <button onClick={() => handleDelete("file-key")}>
      Delete File
    </button>
  );
}
```

## When to Use Server Actions

- File operations (upload, delete)
- Database mutations
- Sensitive operations (no client exposure)
- Form submissions without API routes

## Best Practices

1. Always use `"use server"` directive
2. Validate inputs server-side
3. Return typed responses
4. Handle errors gracefully
5. Don't expose sensitive data in responses
