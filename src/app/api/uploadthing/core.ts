import { getServerSession } from 'next-auth/next';
import { createUploadthing, type FileRouter } from 'uploadthing/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/auth-options';

const f = createUploadthing();

// Authentication middleware
const auth = async () => {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.email) {
    throw new Error('Unauthorized');
  }

  return { id: session.user.email };
};

// FileRouter for your app
export const ourFileRouter = {
  avatar: f({ image: { maxFileSize: '4MB', maxFileCount: 4 } })
    .middleware(() => auth()) // Removed `req` since it's not used
    .onUploadComplete(({ file }: any) => console.log('Avatar uploaded:', file)),

  profilePic: f({ image: { maxFileSize: '4MB', maxFileCount: 16 } })
    .middleware(() => auth())
    .onUploadComplete(({ file }: any) =>
      console.log('Profile pic uploaded:', file)
    ),

  generalMedia: f({
    'application/pdf': { maxFileSize: '4MB', maxFileCount: 4 },
    image: { maxFileSize: '2MB', maxFileCount: 4 },
    video: { maxFileSize: '256MB', maxFileCount: 1 },
  })
    .middleware(() => auth())
    .onUploadComplete(({ file }: any) =>
      console.log('General media uploaded:', file)
    ),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
