'use client';

import z from 'zod';
import { Title, Text } from '@/components/ui/text';
import cn from '@/utils/class-names';

// form zod validation schema
export const invoiceFormSchema = z.object({
  fromName: z.string().min(1, { message: 'This field is required' }),
  fromAddress: z.string().min(1, { message: 'This field is required' }),
  fromPhone: z.string().min(1, { message: 'Invalid phone number' }).optional(),
  toName: z.string().min(1, { message: 'This field is required' }),
  toAddress: z.string().min(1, { message: 'This field is required' }),
  toPhone: z.string().min(1, { message: 'Invalid phone number' }).optional(),
  invoiceNumber: z.string({
    required_error: 'This field is required',
  }),
  createDate: z
    .date()
    .refine((value) => value !== null, 'Please select a date'),
  dueDate: z.date().refine((value) => value !== null, 'Please select a date'),
  status: z.string({
    required_error: 'This field is required',
  }),
  shipping: z
    .number()
    .min(0, { message: 'This field is required' })
    .or(z.string().min(1, { message: 'This field is required' })),
  discount: z
    .number()
    .min(0, { message: 'This field is required' })
    .or(z.string().min(1, { message: 'This field is required' })),
  taxes: z
    .number()
    .min(0, { message: 'This field is required' })
    .or(z.string().min(1, { message: 'This field is required' })),
  items: z.array(
    z.object({
      item: z.string().min(1, { message: 'This field is required' }).nonempty(),
      description: z
        .string()
        .min(1, { message: 'This field is required' })
        .nonempty(),
      quantity: z.number().min(1, { message: 'This field is required' }),
      price: z
        .number()
        .min(1, { message: 'This field is required' })
        .or(z.string().min(1, { message: 'This field is required' })),
    })
  ),
});

// generate form types from zod validation schema
export type InvoiceFormTypes = z.infer<typeof invoiceFormSchema>;

// Status options matching API enum: DRAFT, SENT, VIEWED, PAID, OVERDUE, VOID
// During creation: Only DRAFT is valid (other states are reached through actions)
// During editing: All statuses available for display/filtering
export const getStatusOptions = (
  t: (key: string) => string,
  context: 'create' | 'edit' | 'all' = 'all'
) => {
  // For creation, only DRAFT makes sense
  // SENT, PAID, OVERDUE, VOID are states reached through actions, not manual selection
  if (context === 'create') {
    return [
      {
        value: 'DRAFT',
        name: t('statuses.DRAFT'),
        label: t('statuses.DRAFT'),
      },
    ];
  }

  // For editing or listing (all), show all statuses
  return [
    {
      value: 'DRAFT',
      name: t('statuses.DRAFT'),
      label: t('statuses.DRAFT'),
    },
    {
      value: 'SENT',
      name: t('statuses.SENT'),
      label: t('statuses.SENT'),
    },
    {
      value: 'PAID',
      name: t('statuses.PAID'),
      label: t('statuses.PAID'),
    },
    {
      value: 'OVERDUE',
      name: t('statuses.OVERDUE'),
      label: t('statuses.OVERDUE'),
    },
    {
      value: 'VOID',
      name: t('statuses.VOID'),
      label: t('statuses.VOID'),
    },
  ];
};

// Legacy export for backward compatibility (using API enum values)
export const statusOptions = [
  { value: 'DRAFT', name: 'Draft', label: 'Draft' },
  { value: 'SENT', name: 'Sent', label: 'Sent' },
  { value: 'PAID', name: 'Paid', label: 'Paid' },
  { value: 'OVERDUE', name: 'Overdue', label: 'Overdue' },
  { value: 'VOID', name: 'Void', label: 'Void' },
];

export function FormBlockWrapper({
  title,
  description,
  children,
  className,
}: React.PropsWithChildren<{
  title: string;
  description?: string;
  className?: string;
}>) {
  return (
    <section className={cn('@5xl:grid @5xl:grid-cols-6', className)}>
      <header className="col-span-2 mb-6 @5xl:mb-0">
        <Title as="h5" className="font-semibold">
          {title}
        </Title>
        {description ? (
          <Text className="mt-1 text-sm text-gray-500">{description}</Text>
        ) : null}
      </header>
      <div className="col-span-4 grid grid-cols-1 gap-3 @[901px]:grid-cols-2 @lg:gap-4 @2xl:gap-5">
        {children}
      </div>
    </section>
  );
}
