'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import toast from 'react-hot-toast';
import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import { Button } from '@/components/ui/button';
import { Text, Title } from '@/components/ui/text';
import { ActionIcon } from '@/components/ui/action-icon';
import {
  useBankAccountPresets,
  useSetDefaultBankAccountPreset,
} from '@/hooks/api/use-bank-account-presets';
import { BankAccountPreset } from '@/data/api/helper/standalone/bank-account-preset-data';
import { PiArrowLeftBold, PiPlusBold, PiStarBold, PiStarFill, PiBankBold } from 'react-icons/pi';
import Link from 'next/link';
import { LuPencil } from 'react-icons/lu';
import DeleteIcon from '@/components/icons/delete';
import { Tooltip } from '@/components/ui/tooltip';
import Spinner from '@/components/ui/spinner';
import cn from '@/utils/class-names';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack';
import CreateBankAccountModal from '@/app/shared/invoice/bank-accounts/create-bank-account-modal';
import DeleteBankAccountModal from '@/app/shared/invoice/bank-accounts/delete-bank-account-modal';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

export default function BankAccountsPage() {
  const t = useTranslations('standalone-invoice');
  const commonT = useTranslations('common');
  const { openModal } = useStackedModal();
  const { showError } = useFeedbackModal();

  const { data: presets = [], isLoading } = useBankAccountPresets();
  const setDefaultPreset = useSetDefaultBankAccountPreset();
  const [settingDefaultId, setSettingDefaultId] = useState<string | null>(null);

  const pageHeader = {
    title: t('bankAccounts.title'),
    breadcrumb: [
      { href: routes.eCommerce.dashboard, name: t('breadcrumb.home') },
      { href: routes.invoice.home, name: t('title') },
      { href: `${routes.invoice.home}/settings`, name: t('settings.title') },
      { name: t('bankAccounts.title') },
    ],
  };

  const handleOpenCreateModal = () => {
    openModal(<CreateBankAccountModal />, {
      size: 'xl',
    });
  };

  const handleOpenEditModal = (preset: BankAccountPreset) => {
    openModal(
      <CreateBankAccountModal preset={preset} />,
      { size: 'xl' }
    );
  };

  const handleOpenDeleteModal = (preset: BankAccountPreset) => {
    openModal(
      <DeleteBankAccountModal
        presetId={preset.id}
        presetName={preset.name}
      />,
      { size: 'sm' }
    );
  };

  const handleSetDefault = async (presetId: string) => {
    setSettingDefaultId(presetId);
    try {
      await setDefaultPreset.mutateAsync({ presetId });
      toast.success(t('bankAccounts.setDefaultSuccess'));
    } catch {
      showError(t('bankAccounts.error'), { title: commonT('error') });
    } finally {
      setSettingDefaultId(null);
    }
  };

  // Format IBAN with spaces for readability
  const formatIban = (iban: string) => {
    return iban.replace(/(.{4})/g, '$1 ').trim();
  };

  return (
    <>
      <Link
        href={routes.invoice.settings}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 transition-colors hover:text-gray-900"
      >
        <PiArrowLeftBold className="h-4 w-4" />
        {t('settings.title')}
      </Link>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <Button color="primary" onClick={handleOpenCreateModal}>
          <PiPlusBold className="me-2 h-4 w-4" />
          {t('bankAccounts.addAccount')}
        </Button>
      </PageHeader>

      <div className="space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner />
          </div>
        ) : presets.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-gray-0 p-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
              <PiBankBold className="h-8 w-8 text-gray-400" />
            </div>
            <Title as="h3" className="mb-2 text-lg font-semibold text-gray-900">
              {t('bankAccounts.empty')}
            </Title>
            <Text className="mb-4 text-gray-500">
              {t('bankAccounts.emptyDescription')}
            </Text>
            <Button color="primary" onClick={handleOpenCreateModal}>
              <PiPlusBold className="me-2 h-4 w-4" />
              {t('bankAccounts.addAccount')}
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {presets.map((preset) => (
              <div
                key={preset.id}
                className={cn(
                  'rounded-lg border bg-gray-0 p-5',
                  preset.is_default ? 'border-primary' : 'border-gray-200'
                )}
              >
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <PiBankBold className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <Title
                        as="h4"
                        className="text-base font-semibold text-gray-900"
                      >
                        {preset.name}
                      </Title>
                      {preset.is_default && (
                        <span className="inline-flex items-center gap-1 text-xs text-primary">
                          <PiStarFill className="h-3 w-3" />
                          {t('bankAccounts.isDefault')}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {!preset.is_default && (
                      <Tooltip
                        content={() => t('bankAccounts.setDefault')}
                        placement="top"
                      >
                        <ActionIcon
                          size="sm"
                          variant="outline"
                          className="hover:!border-primary hover:text-primary"
                          onClick={() => handleSetDefault(preset.id)}
                          disabled={settingDefaultId === preset.id}
                        >
                          {settingDefaultId === preset.id ? (
                            <Spinner color="primary" size="sm" />
                          ) : (
                            <PiStarBold className="h-4 w-4 opacity-60" />
                          )}
                        </ActionIcon>
                      </Tooltip>
                    )}
                    <Tooltip content={() => t('actions.edit')} placement="top">
                      <ActionIcon
                        size="sm"
                        variant="outline"
                        className="hover:!border-primary hover:text-primary"
                        onClick={() => handleOpenEditModal(preset)}
                      >
                        <LuPencil className="h-4 w-4 opacity-60" />
                      </ActionIcon>
                    </Tooltip>
                    <Tooltip
                      content={() => t('actions.delete')}
                      placement="top"
                    >
                      <ActionIcon
                        size="sm"
                        variant="outline"
                        className="hover:!border-red-500 hover:text-red-500"
                        onClick={() => handleOpenDeleteModal(preset)}
                      >
                        <DeleteIcon className="h-4 w-4 opacity-60" />
                      </ActionIcon>
                    </Tooltip>
                  </div>
                </div>
                <div className="space-y-1 text-sm text-gray-600">
                  <Text className="font-medium text-gray-900">
                    {preset.bank_name}
                  </Text>
                  <Text className="font-mono text-xs">
                    {formatIban(preset.iban)}
                  </Text>
                  {preset.bic && (
                    <Text className="font-mono text-xs">BIC: {preset.bic}</Text>
                  )}
                  <Text>{preset.account_holder}</Text>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
