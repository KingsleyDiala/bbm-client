import { z } from 'zod';
import type { AuthTranslationFn } from '@/types/i18n';

export const createSignUpSchema = (t: AuthTranslationFn) =>
  z
    .object({
      first_name: z.string().min(1, t('pages.signUp.errors.firstNameRequired')),
      last_name: z.string().min(1, t('pages.signUp.errors.lastNameRequired')),
      email: z.string().email(t('invalidEmail')),
      password: z.string().min(8, t('passwordTooShort')),
      confirmPassword: z.string(),
      entity_type: z.enum(['USER', 'STUDENT', 'INSTRUCTOR'] as const),
      isAgreed: z
        .boolean()
        .refine(
          (val) => val === true,
          t('pages.signUp.errors.acceptTermsRequired')
        ),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t('passwordsDoNotMatch'),
      path: ['confirmPassword'],
    });

export type SignUpSchema = z.infer<ReturnType<typeof createSignUpSchema>>;

export const signUpInitialValues: SignUpSchema = {
  first_name: '',
  last_name: '',
  email: '',
  password: '',
  confirmPassword: '',
  entity_type: 'USER',
  isAgreed: false,
};

export const createEntityTypeOptions = (t: AuthTranslationFn) => [
  { name: 'USER', value: 'USER', label: t('pages.signUp.entityTypes.user') },
  {
    name: 'STUDENT',
    value: 'STUDENT',
    label: t('pages.signUp.entityTypes.student'),
  },
  {
    name: 'INSTRUCTOR',
    value: 'INSTRUCTOR',
    label: t('pages.signUp.entityTypes.instructor'),
  },
];
