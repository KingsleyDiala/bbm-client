import { z } from 'zod';

export const fileSchema = z.object({
  name: z.string(),
  url: z.string(),
  size: z.number(),
});

export type FileSchema = z.infer<typeof fileSchema>;

export const createValidateEmail = (t: (key: string, params?: any) => string) =>
  z
    .string()
    .min(1, { message: t('validation.required') })
    .email({ message: t('validation.invalidEmail') });

export const createValidatePassword = (
  t: (key: string, params?: any) => string
) =>
  z
    .string()
    .min(1, { message: t('validation.required') })
    .min(8, { message: t('validation.minLength', { minLength: 8 }) })
    .max(128, { message: t('validation.maxLength', { maxLength: 128 }) });

export const createValidateNewPassword = (
  t: (key: string, params?: any) => string
) =>
  z
    .string()
    .min(1, { message: t('validation.required') })
    .min(8, { message: t('validation.minLength', { minLength: 8 }) })
    .max(128, { message: t('validation.maxLength', { maxLength: 128 }) })
    .regex(new RegExp('.*[A-Z].*'), {
      message: t('validation.passwordUppercase'),
    })
    .regex(new RegExp('.*[a-z].*'), {
      message: t('validation.passwordLowercase'),
    })
    .regex(new RegExp('.*\\d.*'), {
      message: t('validation.passwordNumeric'),
    })
    .regex(new RegExp('.*[@$!%*?&].*'), {
      message: t('validation.passwordSpecialCharacter'),
    });

export const createValidateConfirmPassword = (
  t: (key: string, params?: any) => string
) =>
  z
    .string()
    .min(1, { message: t('validation.required') })
    .min(8, { message: t('validation.minLength', { minLength: 8 }) })
    .max(128, { message: t('validation.maxLength', { maxLength: 128 }) })
    .regex(new RegExp('.*[A-Z].*'), {
      message: t('validation.passwordUppercase'),
    })
    .regex(new RegExp('.*[a-z].*'), {
      message: t('validation.passwordLowercase'),
    })
    .regex(new RegExp('.*\\d.*'), {
      message: t('validation.passwordNumeric'),
    })
    .regex(new RegExp('.*[@$!%*?&].*'), {
      message: t('validation.passwordSpecialCharacter'),
    });

// Legacy exports for backward compatibility.
// Deprecated: Use the following factory functions instead:
//   - validateEmail      => createValidateEmail
//   - validatePassword   => createValidatePassword
//   - validateNewPassword => createValidateNewPassword
//   - validateConfirmPassword => createValidateConfirmPassword
// These legacy exports will be removed in v2.0.0.
export const validateEmail = z
  .string()
  .min(1, { message: 'Email is required' })
  .email({ message: 'Invalid email' });

export const validatePassword = z
  .string()
  .min(1, { message: 'Password is required' })
  .min(8, { message: 'Password must be at least 8 characters' })
  .max(128, { message: 'Password must be at most 128 characters' });

export const validateNewPassword = z
  .string()
  .min(1, { message: 'Password is required' })
  .min(8, { message: 'Password must be at least 8 characters' })
  .max(128, { message: 'Password must be at most 128 characters' })
  .regex(new RegExp('.*[A-Z].*'), {
    message: 'Password must contain at least one uppercase letter',
  })
  .regex(new RegExp('.*[a-z].*'), {
    message: 'Password must contain at least one lowercase letter',
  })
  .regex(new RegExp('.*\\d.*'), {
    message: 'Password must contain at least one number',
  })
  .regex(new RegExp('.*[@$!%*?&].*'), {
    message: 'Password must contain at least one special character (@$!%*?&)',
  });

export const validateConfirmPassword = z
  .string()
  .min(1, { message: 'Confirm password is required' })
  .min(8, { message: 'Password must be at least 8 characters' })
  .max(128, { message: 'Password must be at most 128 characters' })
  .regex(new RegExp('.*[A-Z].*'), {
    message: 'Password must contain at least one uppercase letter',
  })
  .regex(new RegExp('.*[a-z].*'), {
    message: 'Password must contain at least one lowercase letter',
  })
  .regex(new RegExp('.*\\d.*'), {
    message: 'Password must contain at least one number',
  })
  .regex(new RegExp('.*[@$!%*?&].*'), {
    message: 'Password must contain at least one special character (@$!%*?&)',
  });
