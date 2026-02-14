import { z } from 'zod';
import { messages } from '@/config/messages';

export const invoiceFormSchema = z.object({
  // Customer selection (replaces manual toName/toAddress/toPhone)
  customerId: z.string().min(1, { message: messages.customerIsRequired }),

  // Sender info (business info - could be pre-filled)
  fromName: z.string().min(1, { message: messages.nameIsRequired }),
  fromAddress: z.string().min(1, { message: messages.addressIsRequired }),
  fromPhone: z.string().optional(),

  // Invoice metadata
  invoiceNumber: z.string().optional(), // Auto-generated, not required from user
  createDate: z.date({
    required_error: messages.createDateIsRequired,
  }),
  dueDate: z.date({
    required_error: messages.dueDateIsRequired,
  }),
  status: z.string({
    required_error: messages.statusIsRequired,
  }),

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

  // Financials - allow 0 values (optional fees)
  shipping: z.coerce.number().min(0).default(0),
  discount: z.coerce.number().min(0).default(0),
  taxes: z.coerce.number().min(0).max(100).default(19), // Default 19% VAT in Germany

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
});

// generate form types from zod validation schema
export type InvoiceFormInput = z.infer<typeof invoiceFormSchema>;

// Helper type for line items
export type InvoiceLineItem = InvoiceFormInput['items'][number];
