import {
  UploadButton,
  UploadDropzone,
  Uploader,
  generateReactHelpers,
  generateUploadButton,
} from '@uploadthing/react';
import type { OurFileRouter } from '@/app/api/uploadthing/core';
export { UploadButton, UploadDropzone, Uploader, generateUploadButton };

export const { useUploadThing, uploadFiles, createUpload } =
  generateReactHelpers<OurFileRouter>();
