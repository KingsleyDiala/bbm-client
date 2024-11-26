import { getServerSession } from 'next-auth/next';
import { createUploadthing, type FileRouter } from 'uploadthing/next';
// import { authOptions } from '@/app/api/auth/[...nextauth]/auth-options';

const f = createUploadthing();

// Authentication middleware
const auth = async (_: Request) => {
  const session = await getServerSession();

  console.log(session);

  if (!session || !session.user?.email) {
    throw new Error('Unauthorized');
  }

  return { id: session.user.email };
};

// FileRouter for your app, can contain multiple FileRoutes
export const ourFileRouter = {
  // Define as many FileRoutes as you like, each with a unique routeSlug
  avatar: f({ image: { maxFileSize: '4MB', maxFileCount: 4 } })
    .middleware(({ req }) => auth(req))
    .onUploadComplete((data) => console.log('file', data)),

  profilePic: f({ image: { maxFileSize: '4MB', maxFileCount: 16 } })
    .middleware(({ req }) => auth(req))
    .onUploadComplete((data) => console.log('file', data)),

  generalMedia: f({
    'application/pdf': { maxFileSize: '4MB', maxFileCount: 4 },
    image: { maxFileSize: '2MB', maxFileCount: 4 },
    video: { maxFileSize: '256MB', maxFileCount: 1 },
  })
    .middleware(({ req }) => auth(req))
    .onUploadComplete((data) => console.log('file', data)),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
