import { z } from 'zod';

// form zod validation schema
export const createAddTeamMemberSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    first_name: z.string().min(1, { message: t('validation.required') }),
    last_name: z.string().optional(),
    email: z
      .string({ message: t('validation.required') })
      .email({ message: t('validation.invalidEmail') }),
    role: z.string({ required_error: t('validation.required') }),
    country: z.string().optional(),
    teams: z.string({ required_error: t('validation.required') }),
  });

// generate form types from zod validation schema
export type AddTeamMemberInput = z.infer<
  ReturnType<typeof createAddTeamMemberSchema>
>;

// Backward compatibility export
export const addTeamMemberSchema = createAddTeamMemberSchema(
  (key: string) => key
);
