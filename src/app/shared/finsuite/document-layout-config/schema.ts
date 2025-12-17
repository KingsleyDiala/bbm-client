import { z } from 'zod';
import { LogoPosition, LogoType } from '@/types/document-layout-config';

// Dynamic schema that will be updated based on API data
export const createFormSchema = (
  maxMargin: number,
  minMargin: number,
  maxFileSize: number,
  allowedImageTypes: readonly string[]
) =>
  z.object({
    logo_position: z.nativeEnum(LogoPosition),
    logo_type: z.nativeEnum(LogoType).optional(),
    page_margins: z.object({
      top: z.number().min(minMargin).max(maxMargin),
      right: z.number().min(minMargin).max(maxMargin),
      bottom: z.number().min(minMargin).max(maxMargin),
      left: z.number().min(minMargin).max(maxMargin),
    }),
    logo_file: z
      .instanceof(File)
      .optional()
      .refine(
        (file) => {
          if (!file) return true;
          return file.size <= maxFileSize;
        },
        `File size must be less than ${Math.round(maxFileSize / 1024 / 1024)}MB`
      )
      .refine(
        (file) => {
          if (!file) return true;
          return allowedImageTypes.includes(file.type);
        },
        `Only ${allowedImageTypes.join(', ')} files are allowed`
      ),
    signature: z.string().optional(), // Base64 signature string
    remove_signature: z.boolean().optional(), // Flag to remove existing signature
  });

export type FormData = z.infer<ReturnType<typeof createFormSchema>>;
