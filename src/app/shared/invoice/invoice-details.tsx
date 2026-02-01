'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { QRCodeSVG } from 'qrcode.react';
import { Badge } from '@/components/ui/badge';
import { Title, Text } from '@/components/ui/text';
import Table from '@/components/ui/table';
import { siteConfig } from '@/config/site.config';
import { formatCurrency } from '@/utils/format-currency';

export interface InvoiceDetailsItem {
  id: string;
  product: {
    title: string;
    description?: string;
  };
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface InvoiceDetailsProps {
  /** Invoice number (e.g., "INV-246098") */
  invoiceNumber?: string;
  /** Invoice status for badge display */
  status?: 'paid' | 'pending' | 'overdue' | 'draft';
  /** Sender/business information */
  sender?: {
    name: string;
    contact?: string;
    address?: string;
    phone?: string;
  };
  /** Customer/bill-to information */
  customer?: {
    name: string;
    contact?: string;
    address?: string;
    phone?: string;
  };
  /** Invoice creation date */
  creationDate?: string;
  /** Invoice due date */
  dueDate?: string;
  /** Line items */
  items?: InvoiceDetailsItem[];
  /** Subtotal amount */
  subtotal?: number;
  /** Shipping cost */
  shipping?: number;
  /** Discount amount */
  discount?: number;
  /** Tax percentage */
  taxPercent?: number;
  /** Total amount */
  total?: number;
  /** Notes text */
  notes?: string;
  /** QR code URL */
  qrCodeUrl?: string;
}

interface ProductInfo {
  title: string;
  description?: string;
}

const getColumns = (t: (key: string) => string) => [
  {
    title: '#',
    dataIndex: 'id',
    key: 'id',
    width: 50,
  },
  {
    title: t('form.item'),
    dataIndex: 'product',
    key: 'product',
    width: 250,
    render: (product: ProductInfo) => (
      <>
        <Title as="h6" className="mb-0.5 text-sm font-medium">
          {product.title}
        </Title>
        <Text
          as="p"
          className=" max-w-[250px] overflow-hidden truncate text-sm text-gray-500"
        >
          {product.description}
        </Text>
      </>
    ),
  },

  {
    title: t('form.quantity'),
    dataIndex: 'quantity',
    key: 'quantity',
    width: 200,
  },
  {
    title: t('lineItems.unitPrice'),
    dataIndex: 'unitPrice',
    key: 'unitPrice',
    width: 200,
    render: (value: number) => (
      <Text className="font-medium">{formatCurrency(value)}</Text>
    ),
  },
  {
    title: t('total'),
    dataIndex: 'total',
    key: 'total',
    width: 200,
    render: (value: number) => (
      <Text className="font-medium">{formatCurrency(value)}</Text>
    ),
  },
];

function InvoiceDetailsListTable({
  t,
  items,
}: {
  t: (key: string) => string;
  items: InvoiceDetailsItem[];
}) {
  const columns = getColumns(t);
  return (
    <Table
      data={items}
      columns={columns}
      variant="minimal"
      rowKey={(record) => record.id}
      scroll={{ x: 660 }}
      className="mb-11"
    />
  );
}

const statusColorMap: Record<
  string,
  'success' | 'warning' | 'danger' | 'secondary'
> = {
  paid: 'success',
  pending: 'warning',
  overdue: 'danger',
  draft: 'secondary',
};

export default function InvoiceDetails({
  invoiceNumber = '-',
  status = 'draft',
  sender,
  customer,
  creationDate = '-',
  dueDate = '-',
  items = [],
  subtotal = 0,
  shipping = 0,
  discount = 0,
  taxPercent = 0,
  total = 0,
  notes,
  qrCodeUrl,
}: InvoiceDetailsProps) {
  const t = useTranslations('standalone-invoice');

  return (
    <div className="w-full rounded-xl border border-gray-200 p-5 text-sm sm:p-6 lg:p-8 2xl:p-10">
      <div className="mb-12 flex flex-col-reverse items-start justify-between md:mb-16 md:flex-row">
        <Image src={siteConfig.logo} alt={siteConfig.title} priority />
        <div className="mb-4 md:mb-0">
          <Badge
            variant="flat"
            color={statusColorMap[status] || 'secondary'}
            rounded="md"
            className="mb-3 md:mb-2"
          >
            {t(`details.${status}`)}
          </Badge>
          <Title as="h6">{invoiceNumber}</Title>
          <Text className="mt-0.5 text-gray-500">{t('invoiceNumber')}</Text>
        </div>
      </div>

      <div className="mb-12 grid gap-4 xs:grid-cols-2 sm:grid-cols-3 sm:grid-rows-1">
        <div className="">
          <Title as="h6" className="mb-3.5 font-semibold">
            {t('details.from')}
          </Title>
          {sender ? (
            <>
              <Text className="mb-1.5 text-sm font-semibold uppercase">
                {sender.name}
              </Text>
              {sender.contact && (
                <Text className="mb-1.5">{sender.contact}</Text>
              )}
              {sender.address && (
                <Text className="mb-1.5 whitespace-pre-line">
                  {sender.address}
                </Text>
              )}
              {sender.phone && (
                <Text className="mb-4 sm:mb-6 md:mb-8">{sender.phone}</Text>
              )}
            </>
          ) : (
            <Text className="mb-1.5 italic text-gray-400">-</Text>
          )}
          <div>
            <Text className="mb-2 text-sm font-semibold">
              {t('details.creationDate')}
            </Text>
            <Text>{creationDate}</Text>
          </div>
        </div>

        <div className="mt-4 xs:mt-0">
          <Title as="h6" className="mb-3.5 font-semibold">
            {t('details.billTo')}
          </Title>
          {customer ? (
            <>
              <Text className="mb-1.5 text-sm font-semibold uppercase">
                {customer.name}
              </Text>
              {customer.contact && (
                <Text className="mb-1.5">{customer.contact}</Text>
              )}
              {customer.address && (
                <Text className="mb-1.5 whitespace-pre-line">
                  {customer.address}
                </Text>
              )}
              {customer.phone && (
                <Text className="mb-4 sm:mb-6 md:mb-8">{customer.phone}</Text>
              )}
            </>
          ) : (
            <Text className="mb-1.5 italic text-gray-400">-</Text>
          )}
          <div>
            <Text className="mb-2 text-sm font-semibold">{t('dueDate')}</Text>
            <Text>{dueDate}</Text>
          </div>
        </div>

        <div className="mt-4 flex sm:mt-6 md:mt-0 md:justify-end">
          {qrCodeUrl && (
            <QRCodeSVG
              value={qrCodeUrl}
              className="h-28 w-28 lg:h-32 lg:w-32"
            />
          )}
        </div>
      </div>

      <InvoiceDetailsListTable t={t} items={items} />

      <div className="flex flex-col-reverse items-start justify-between border-t border-gray-200 pb-4 pt-8 xs:flex-row">
        <div className="mt-6 max-w-md pe-4 xs:mt-0">
          <Title
            as="h6"
            className="mb-1 text-xs font-semibold uppercase xs:mb-2 xs:text-sm"
          >
            {t('details.notesTitle')}
          </Title>
          <Text className="leading-[1.7]">
            {notes || t('details.notesText')}
          </Text>
        </div>
        <div className=" w-full max-w-sm">
          <Text className="flex items-center justify-between border-b border-gray-200 pb-3.5 lg:pb-5">
            {t('subtotal')}:{' '}
            <Text as="span" className="font-semibold">
              {formatCurrency(subtotal)}
            </Text>
          </Text>
          <Text className="flex items-center justify-between border-b border-gray-200 py-3.5 lg:py-5">
            {t('shipping')}:{' '}
            <Text as="span" className="font-semibold">
              {formatCurrency(shipping)}
            </Text>
          </Text>
          <Text className="flex items-center justify-between border-b border-gray-200 py-3.5 lg:py-5">
            {t('discount')}:{' '}
            <Text as="span" className="font-semibold">
              {formatCurrency(discount)}
            </Text>
          </Text>
          <Text className="flex items-center justify-between border-b border-gray-200 py-3.5 lg:py-5">
            {t('taxes')}:
            <Text as="span" className="font-semibold">
              {taxPercent}%
            </Text>
          </Text>
          <Text className="flex items-center justify-between pt-4 text-base font-semibold text-gray-900 lg:pt-5">
            {t('total')}: <Text as="span">{formatCurrency(total)}</Text>
          </Text>
        </div>
      </div>
    </div>
  );
}
