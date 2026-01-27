import { z } from 'zod';

// Customer type enum matching backend
export const CustomerTypeEnum = z.enum(['INDIVIDUAL', 'COMPANY']);

/**
 * Schema factory for customer creation with i18n support
 */
export const createCustomerSchema = (
  t: (key: string, params?: Record<string, unknown>) => string
) =>
  z.object({
    // Required fields
    customer_type: CustomerTypeEnum.default('INDIVIDUAL'),
    display_name: z
      .string()
      .min(1, { message: t('validation.required') }),

    // Personal/Company info
    company_name: z.string().optional(),
    first_name: z.string().optional(),
    last_name: z.string().optional(),

    // Contact info
    email: z
      .string()
      .email({ message: t('validation.invalidEmail') })
      .optional()
      .or(z.literal('')),
    phone: z.string().optional(),
    mobile: z.string().optional(),
    fax: z.string().optional(),
    website: z.string().url().optional().or(z.literal('')),
    tax_id: z.string().optional(),

    // Billing address
    billing_address_line1: z.string().optional(),
    billing_address_line2: z.string().optional(),
    billing_city: z.string().optional(),
    billing_state: z.string().optional(),
    billing_postal_code: z.string().optional(),
    billing_country: z.string().optional(),

    // Shipping address
    shipping_same_as_billing: z.boolean().default(true),
    shipping_address_line1: z.string().optional(),
    shipping_address_line2: z.string().optional(),
    shipping_city: z.string().optional(),
    shipping_state: z.string().optional(),
    shipping_postal_code: z.string().optional(),
    shipping_country: z.string().optional(),

    // Notes
    notes: z.string().optional(),
  });

// Type inference for form data
export type CreateCustomerInput = z.infer<
  ReturnType<typeof createCustomerSchema>
>;

// Backward compatibility - schema without i18n
export const customerSchema = createCustomerSchema((key: string) => key);
