'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { QRCodeSVG } from 'qrcode.react';
import { Badge } from '@/components/ui/badge';
import { Title, Text } from '@/components/ui/text';
import Table from '@/components/ui/table';
import { siteConfig } from '@/config/site.config';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
  }).format(value);
};

const invoiceItems = [
  {
    id: '1',
    product: {
      title: 'ChawkBazar Laravel Flutter Mobile App',
      description:
        'Along With Wordpress Themes & Plugins, We always try to use latest trending techs like React, Next Js, Gatsby Js, GraphQl, Shopify etc to make our products special.',
    },
    quantity: 2,
    unitPrice: 100,
    total: 200,
  },
  {
    id: '2',
    product: {
      title: 'Borobazar React Next Grocery Template',
      description:
        'Our rich tech choice will help you to build high performance applications. We are also known to provide great customer supports to our customers.',
    },
    quantity: 2,
    unitPrice: 100,
    total: 200,
  },
  {
    id: '3',
    product: {
      title: 'Superprops React Modern Landing Page Template',
      description:
        'Our rich tech choice will help you to build high performance applications. We are also known to provide great customer supports to our customers.',
    },
    quantity: 3,
    unitPrice: 100,
    total: 300,
  },
];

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
    render: (product: any) => (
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
    render: (value: number) => <Text className="font-medium">{formatCurrency(value)}</Text>,
  },
  {
    title: t('total'),
    dataIndex: 'total',
    key: 'total',
    width: 200,
    render: (value: number) => <Text className="font-medium">{formatCurrency(value)}</Text>,
  },
];

function InvoiceDetailsListTable({ t }: { t: (key: string) => string }) {
  const columns = getColumns(t);
  return (
    <Table
      data={invoiceItems}
      columns={columns}
      variant="minimal"
      rowKey={(record) => record.id}
      scroll={{ x: 660 }}
      className="mb-11"
    />
  );
}

export default function InvoiceDetails() {
  const t = useTranslations('standalone-invoice');

  return (
    <div className="w-full rounded-xl border border-gray-200 p-5 text-sm sm:p-6 lg:p-8 2xl:p-10">
      <div className="mb-12 flex flex-col-reverse items-start justify-between md:mb-16 md:flex-row">
        <Image
          src={siteConfig.logo}
          alt={siteConfig.title}
          priority
        />
        <div className="mb-4 md:mb-0">
          <Badge
            variant="flat"
            color="success"
            rounded="md"
            className="mb-3 md:mb-2"
          >
            {t('details.paid')}
          </Badge>
          <Title as="h6">INV - #246098</Title>
          <Text className="mt-0.5 text-gray-500">{t('invoiceNumber')}</Text>
        </div>
      </div>

      <div className="mb-12 grid gap-4 xs:grid-cols-2 sm:grid-cols-3 sm:grid-rows-1">
        <div className="">
          <Title as="h6" className="mb-3.5 font-semibold">
            {t('details.from')}
          </Title>
          <Text className="mb-1.5 text-sm font-semibold uppercase">
            REDQ, INC
          </Text>
          <Text className="mb-1.5">Jerome Bell</Text>
          <Text className="mb-1.5">
            4140 Parker Rd. Allentown, <br /> New Mexico 31134
          </Text>
          <Text className="mb-4 sm:mb-6 md:mb-8">(302) 555-0107</Text>
          <div>
            <Text className="mb-2 text-sm font-semibold">{t('details.creationDate')}</Text>
            <Text>Mar 22, 2013</Text>
          </div>
        </div>

        <div className="mt-4 xs:mt-0">
          <Title as="h6" className="mb-3.5 font-semibold">
            {t('details.billTo')}
          </Title>
          <Text className="mb-1.5 text-sm font-semibold uppercase">
            TRANSPORT LLC
          </Text>
          <Text className="mb-1.5">Albert Flores</Text>
          <Text className="mb-1.5">
            2715 Ash Dr. San Jose, <br />
            South Dakota 83475
          </Text>
          <Text className="mb-4 sm:mb-6 md:mb-8">(671) 555-0110</Text>
          <div>
            <Text className="mb-2 text-sm font-semibold">{t('dueDate')}</Text>
            <Text>Mar 22, 2013</Text>
          </div>
        </div>

        <div className="mt-4 flex sm:mt-6 md:mt-0 md:justify-end">
          <QRCodeSVG
            value="https://reactjs.org/"
            className="h-28 w-28 lg:h-32 lg:w-32"
          />
        </div>
      </div>

      <InvoiceDetailsListTable t={t} />

      <div className="flex flex-col-reverse items-start justify-between border-t border-gray-200 pb-4 pt-8 xs:flex-row">
        <div className="mt-6 max-w-md pe-4 xs:mt-0">
          <Title
            as="h6"
            className="mb-1 text-xs font-semibold uppercase xs:mb-2 xs:text-sm"
          >
            {t('details.notesTitle')}
          </Title>
          <Text className="leading-[1.7]">
            {t('details.notesText')}
          </Text>
        </div>
        <div className=" w-full max-w-sm">
          <Text className="flex items-center justify-between border-b border-gray-200 pb-3.5 lg:pb-5">
            {t('subtotal')}:{' '}
            <Text as="span" className="font-semibold">
              {formatCurrency(700)}
            </Text>
          </Text>
          <Text className="flex items-center justify-between border-b border-gray-200 py-3.5 lg:py-5">
            {t('shipping')}:{' '}
            <Text as="span" className="font-semibold">
              {formatCurrency(142)}
            </Text>
          </Text>
          <Text className="flex items-center justify-between border-b border-gray-200 py-3.5 lg:py-5">
            {t('discount')}:{' '}
            <Text as="span" className="font-semibold">
              {formatCurrency(250)}
            </Text>
          </Text>
          <Text className="flex items-center justify-between border-b border-gray-200 py-3.5 lg:py-5">
            {t('taxes')}:
            <Text as="span" className="font-semibold">
              15%
            </Text>
          </Text>
          <Text className="flex items-center justify-between pt-4 text-base font-semibold text-gray-900 lg:pt-5">
            {t('total')}: <Text as="span">{formatCurrency(659.5)}</Text>
          </Text>
        </div>
      </div>
    </div>
  );
}
