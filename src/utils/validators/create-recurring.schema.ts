import { z } from 'zod';
import { messages } from '@/config/messages';
import { RecurrenceFrequency } from '@/data/api/helper/standalone/recurring-data';

export const recurringScheduleFormSchema = z
  .object({
    // Schedule info
    name: z.string().min(1, { message: 'Schedule name is required' }),
    description: z
      .string()
      .max(500, { message: 'Description cannot exceed 500 characters' })
      .optional(),

    // Customer selection
    customerId: z.string().min(1, { message: messages.customerIsRequired }),

    // Sender info (business info - could be pre-filled)
    fromName: z.string().min(1, { message: messages.nameIsRequired }),
    fromAddress: z.string().min(1, { message: messages.addressIsRequired }),
    fromPhone: z.string().optional(),

    // Recurrence settings
    frequency: z.nativeEnum(RecurrenceFrequency, {
      required_error: 'Frequency is required',
    }),
    interval: z.coerce
      .number()
      .min(1, { message: 'Interval must be at least 1' })
      .default(1),
    startDate: z.date({
      required_error: 'Start date is required',
    }),
    endDate: z.date().optional(),
    maxRuns: z.coerce.number().min(1).optional(),

    // Invoice settings
    invoicePrefix: z.string().max(10).optional(),
    daysBeforeDue: z.coerce
      .number()
      .min(0, { message: 'Days before due must be at least 0' })
      .default(14),
    autoSend: z.boolean().default(false),

    // Pricing fields
    shipping: z.coerce.number().min(0).default(0),
    discount: z.coerce.number().min(0).default(0),
    taxes: z.coerce.number().min(0).max(100).default(19),

    // Notes - character limits to ensure proper PDF pagination
    notes: z
      .string()
      .max(500, { message: 'Notes cannot exceed 500 characters' })
      .optional(),
    internalNotes: z
      .string()
      .max(500, { message: 'Internal notes cannot exceed 500 characters' })
      .optional(),
    paymentTerms: z
      .string()
      .max(300, { message: 'Payment terms cannot exceed 300 characters' })
      .optional(),

    // Line items with product support
    items: z
      .array(
        z.object({
          productId: z.string().optional(), // Optional - links to product catalog
          item: z.string().min(1, { message: messages.itemNameIsRequired }),
          description: z
            .string()
            .max(500, { message: 'Description cannot exceed 500 characters' })
            .optional(),
          quantity: z.coerce
            .number()
            .min(1, { message: messages.itemQtyIsRequired }),
          price: z.coerce
            .number()
            .min(0.01, { message: messages.itemPriceIsRequired }),
          taxRate: z.coerce.number().min(0).max(100).default(19),
          discountPercent: z.coerce.number().min(0).max(100).default(0),
        })
      )
      .min(1, { message: messages.atLeastOneItemRequired }),
  })
  .refine(
    (data) => {
      // If endDate is provided, it must be after startDate
      if (data.endDate && data.startDate) {
        return data.endDate > data.startDate;
      }
      return true;
    },
    {
      message: 'End date must be after start date',
      path: ['endDate'],
    }
  )
  .refine(
    (data) => {
      // Either endDate or maxRuns must be provided (or both)
      return data.endDate || data.maxRuns;
    },
    {
      message: 'Either end date or maximum runs must be specified',
      path: ['endDate'],
    }
  );

// generate form types from zod validation schema
export type RecurringScheduleFormInput = z.infer<
  typeof recurringScheduleFormSchema
>;

// Helper type for line items
export type RecurringScheduleLineItem =
  RecurringScheduleFormInput['items'][number];
