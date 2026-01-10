import { createUploadthing, type FileRouter } from 'uploadthing/next';
import { cookies } from 'next/headers';

const f = createUploadthing();

// Authentication middleware
const authMiddleware = async () => {
  // Check for access token in cookies (our new auth system)
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('accessToken')?.value;

  if (!accessToken) {
    throw new Error('Unauthorized - No access token');
  }

  // For now, we'll use a generic user identifier
  // In the future, you might want to decode the token or make a validation request
  return { id: 'authenticated_user' };
};

// FileRouter for your app
export const ourFileRouter = {
  avatar: f({ image: { maxFileSize: '4MB', maxFileCount: 4 } })
    .middleware(authMiddleware)
    .onUploadComplete(({ file }: any) => console.log('Avatar uploaded:', file)),

  profilePic: f({ image: { maxFileSize: '4MB', maxFileCount: 16 } })
    .middleware(authMiddleware)
    .onUploadComplete(({ file }: any) =>
      console.log('Profile pic uploaded:', file)
    ),

  generalMedia: f({
    'application/pdf': { maxFileSize: '4MB', maxFileCount: 4 },
    image: { maxFileSize: '2MB', maxFileCount: 4 },
    video: { maxFileSize: '256MB', maxFileCount: 1 },
  })
    .middleware(authMiddleware)
    .onUploadComplete(({ file }: any) =>
      console.log('General media uploaded:', file)
    ),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
