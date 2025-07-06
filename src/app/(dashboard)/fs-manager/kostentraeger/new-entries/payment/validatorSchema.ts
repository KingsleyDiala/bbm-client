import { z } from 'zod';
import { messages } from '@/config/messages';

const SelectFieldsSchema = z.object({
  date: z.date({
    message: messages.dateIsRequired,
  }),
  payment_method_id: z
    .string({
      invalid_type_error: messages.paymentMethodIsRequired,
      required_error: messages.paymentMethodIsRequired,
    })
    .min(1, { message: messages.paymentMethodIsRequired }),
  benefactor_id: z
    .string({
      invalid_type_error: messages.benefactorIsRequired,
      required_error: messages.benefactorIsRequired,
    })
    .min(1, { message: messages.studentIsRequired }),
  amount: z
    .number({
      message: 'Betrag muss eine Dezimalzahl sein',
      invalid_type_error: 'Betrag muss eine Dezimalzahl sein',
    })
    .refine(
      (value) =>
        Number.isFinite(value) && /^\d+(\.\d{1,2})?$/.test(value.toFixed(2)),
      { message: messages.invalidDecimal }
    ),
  email_invoice: z.boolean(),
  description: z.string().min(1, { message: messages.subjectIsRequired }),
});
export default SelectFieldsSchema;

// Generate form types from Zod validation schema
export type AddCreditInput = z.infer<typeof SelectFieldsSchema>;
