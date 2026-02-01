'use client';

import React from 'react';
import { HeaderCell } from '@/components/ui/table';
import { Badge, Text } from 'rizzui';
import { PiEyeBold } from 'react-icons/pi';
import { ActionIcon, Tooltip } from 'rizzui';
import {
  TrainingInvoiceWithRelations,
  InvoiceStatus,
  InvoiceType,
  INVOICE_STATUS_COLORS,
  isInvoiceVoided,
} from '@/data/api/helper/fahrschule/invoice-data';
import { convertToDecimalPlaces } from '@/utils/convertToDecimalPlaces';

interface ColumnsProps {
  sortConfig: { key: string; direction: string };
  onHeaderCellClick: (key: string) => { onClick: () => void };
  onViewInvoice: (invoice: TrainingInvoiceWithRelations) => void;
  tInvoice: (key: string) => string;
  tCommon: (key: string) => string;
}

export function getColumns({
  sortConfig,
  onHeaderCellClick,
  onViewInvoice,
  tInvoice,
  tCommon,
}: ColumnsProps) {
  return [
    {
      title: (
        <HeaderCell
          title={tInvoice('table.columns.invoiceNumber')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' &&
            sortConfig?.key === 'invoice_number_formatted'
          }
        />
      ),
      dataIndex: 'invoice_number_formatted',
      key: 'invoice_number_formatted',
      width: 140,
      onHeaderCell: () => onHeaderCellClick('invoice_number_formatted'),
      render: (value: string) => (
        <Text className="font-medium text-gray-900">{value}</Text>
      ),
    },
    {
      title: (
        <HeaderCell
          title={tInvoice('table.columns.type')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' &&
            sortConfig?.key === 'invoice_type'
          }
        />
      ),
      dataIndex: 'invoice_type',
      key: 'invoice_type',
      width: 120,
      onHeaderCell: () => onHeaderCellClick('invoice_type'),
      render: (value: InvoiceType) => (
        <Badge variant="flat" className="text-xs">
          {tInvoice(`type.${value}`)}
        </Badge>
      ),
    },
    {
      title: (
        <HeaderCell
          title={tInvoice('table.columns.customer')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'student'
          }
        />
      ),
      dataIndex: 'student',
      key: 'student',
      width: 150,
      onHeaderCell: () => onHeaderCellClick('student'),
      render: (_: any, record: TrainingInvoiceWithRelations) => {
        // Student uses first_name + last_name, Benefactor uses name field
        const displayName = record.student
          ? `${record.student.first_name} ${record.student.last_name}`
          : record.benefactor
          ? record.benefactor.name
          : '-';

        return <Text className="text-gray-700">{displayName}</Text>;
      },
    },
    {
      title: (
        <HeaderCell
          title={tInvoice('table.columns.issueDate')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'issue_date'
          }
        />
      ),
      dataIndex: 'issue_date',
      key: 'issue_date',
      width: 110,
      onHeaderCell: () => onHeaderCellClick('issue_date'),
      render: (value: string) => (
        <Text className="text-gray-700">
          {new Date(value).toLocaleDateString('de-DE')}
        </Text>
      ),
    },
    {
      title: (
        <HeaderCell
          title={tInvoice('table.columns.amount')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' &&
            sortConfig?.key === 'total_amount'
          }
        />
      ),
      dataIndex: 'total_amount',
      key: 'total_amount',
      width: 100,
      onHeaderCell: () => onHeaderCellClick('total_amount'),
      render: (value: number) => (
        <Text className="font-medium text-gray-900">
          {convertToDecimalPlaces(value)} €
        </Text>
      ),
    },
    {
      title: (
        <HeaderCell
          title={tInvoice('table.columns.paid')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'amount_paid'
          }
        />
      ),
      dataIndex: 'amount_paid',
      key: 'amount_paid',
      width: 130,
      onHeaderCell: () => onHeaderCellClick('amount_paid'),
      render: (_: number, record: TrainingInvoiceWithRelations) => {
        const amountPaid = Number(record.amount_paid || 0);
        const balanceDue = Number(record.balance_due || 0);
        const totalAmount = Number(record.total_amount || 0);
        const isPaid = record.status === InvoiceStatus.PAID;

        // For paid invoices, show full amount in green
        if (isPaid) {
          return (
            <Text className="font-medium text-green-600">
              {convertToDecimalPlaces(totalAmount)} €
            </Text>
          );
        }

        // For voided invoices, show dash (no open amount)
        if (isInvoiceVoided(record.status)) {
          return <Text className="text-gray-400">—</Text>;
        }

        // For unpaid invoices with no payment
        if (amountPaid === 0) {
          return (
            <div className="flex flex-col">
              <Text className="text-gray-400">0,00 €</Text>
              <Text className="text-xs text-gray-500">
                {tInvoice('table.openAmount')}:{' '}
                {convertToDecimalPlaces(balanceDue)} €
              </Text>
            </div>
          );
        }

        // For partially paid invoices
        return (
          <div className="flex flex-col">
            <Text className="font-medium text-green-600">
              {convertToDecimalPlaces(amountPaid)} €
            </Text>
            <Text className="text-xs text-orange-600">
              {tInvoice('table.openAmount')}:{' '}
              {convertToDecimalPlaces(balanceDue)} €
            </Text>
          </div>
        );
      },
    },
    {
      title: (
        <HeaderCell
          title={tInvoice('table.columns.status')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'status'
          }
        />
      ),
      dataIndex: 'status',
      key: 'status',
      width: 100,
      onHeaderCell: () => onHeaderCellClick('status'),
      render: (value: InvoiceStatus) => (
        <Badge color={INVOICE_STATUS_COLORS[value] || 'gray'} variant="flat">
          {tInvoice(`status.${value}`)}
        </Badge>
      ),
    },
    {
      title: <HeaderCell title={tInvoice('table.columns.actions')} />,
      dataIndex: 'action',
      key: 'action',
      width: 80,
      render: (_: any, record: TrainingInvoiceWithRelations) => (
        <div className="flex items-center justify-end gap-3 pe-3">
          <Tooltip
            size="sm"
            content={() => tCommon('operations.view')}
            placement="top"
            color="invert"
          >
            <ActionIcon
              size="sm"
              variant="outline"
              className="cursor-pointer hover:!border-primary hover:text-primary"
              onClick={() => onViewInvoice(record)}
            >
              <PiEyeBold className="h-4 w-4 opacity-60" />
            </ActionIcon>
          </Tooltip>
        </div>
      ),
    },
  ];
}
