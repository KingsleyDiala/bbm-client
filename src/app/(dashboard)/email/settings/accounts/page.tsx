'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Spinner } from '@heroui/react';
import cn from '@/utils/class-names';
import { routes } from '@/config/routes';
import { ActionIcon } from '@/components/ui/action-icon';
import { Badge } from '@/components/ui/badge';
import { Button, Text } from 'rizzui';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import {
  useEmailAccounts,
  useDeleteEmailAccount,
  useSyncEmailAccount,
  useTestEmailConnection,
  useSetDefaultEmailAccount,
} from '@/hooks/api/use-email-accounts';
import { TEmailAccount, TEmailAccountStatus } from '@/data/api/email';
import {
  PiArrowLeft,
  PiPlus,
  PiPencil,
  PiTrash,
  PiArrowsClockwise,
  PiWarningCircle,
  PiPlugs,
  PiStar,
  PiEnvelope,
} from 'react-icons/pi';

// Status badge colors
const statusColors: Record<TEmailAccountStatus, { bg: string; text: string }> =
  {
    ACTIVE: { bg: 'bg-green-100', text: 'text-green-700' },
    INACTIVE: { bg: 'bg-gray-100', text: 'text-gray-700' },
    ERROR: { bg: 'bg-red-100', text: 'text-red-700' },
    PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  };

// Status labels (German)
const statusLabels: Record<TEmailAccountStatus, string> = {
  ACTIVE: 'Aktiv',
  INACTIVE: 'Inaktiv',
  ERROR: 'Fehler',
  PENDING: 'Ausstehend',
};

interface AccountCardProps {
  account: TEmailAccount;
  onEdit: () => void;
  onDelete: () => void;
  onSync: () => void;
  onTestConnection: () => void;
  onSetDefault: () => void;
  isSyncing: boolean;
  isTesting: boolean;
}

function AccountCard({
  account,
  onEdit,
  onDelete,
  onSync,
  onTestConnection,
  onSetDefault,
  isSyncing,
  isTesting,
}: AccountCardProps) {
  const statusStyle = statusColors[account.status];

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {account.email.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-medium text-gray-900">
                {account.name || account.email}
              </h3>
              {account.is_default && (
                <Badge
                  size="sm"
                  variant="flat"
                  className="bg-primary/10 text-primary"
                >
                  Standard
                </Badge>
              )}
            </div>
            <p className="text-sm text-gray-500">{account.email}</p>
            <div className="mt-1 flex items-center gap-2">
              <Badge
                size="sm"
                variant="flat"
                className={cn(statusStyle.bg, statusStyle.text)}
              >
                {statusLabels[account.status]}
              </Badge>
              <Text className="text-xs text-gray-400">{account.provider}</Text>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {!account.is_default && (
            <ActionIcon
              variant="text"
              size="sm"
              onClick={onSetDefault}
              title="Als Standard setzen"
              className="text-gray-400 hover:text-yellow-500"
            >
              <PiStar className="h-4 w-4" />
            </ActionIcon>
          )}
          <ActionIcon
            variant="text"
            size="sm"
            onClick={onTestConnection}
            disabled={isTesting}
            title="Verbindung testen"
            className="text-gray-400 hover:text-primary"
          >
            {isTesting ? (
              <Spinner size="sm" color="primary" />
            ) : (
              <PiPlugs className="h-4 w-4" />
            )}
          </ActionIcon>
          <ActionIcon
            variant="text"
            size="sm"
            onClick={onSync}
            disabled={isSyncing}
            title="Synchronisieren"
            className="text-gray-400 hover:text-primary"
          >
            {isSyncing ? (
              <Spinner size="sm" color="primary" />
            ) : (
              <PiArrowsClockwise className="h-4 w-4" />
            )}
          </ActionIcon>
          <ActionIcon
            variant="text"
            size="sm"
            onClick={onEdit}
            title="Bearbeiten"
            className="text-gray-400 hover:text-gray-600"
          >
            <PiPencil className="h-4 w-4" />
          </ActionIcon>
          <ActionIcon
            variant="text"
            size="sm"
            onClick={onDelete}
            title="Loschen"
            className="text-gray-400 hover:text-red-600"
          >
            <PiTrash className="h-4 w-4" />
          </ActionIcon>
        </div>
      </div>

      {account.error_message && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 p-3">
          <PiWarningCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-500" />
          <Text className="text-sm text-red-700">{account.error_message}</Text>
        </div>
      )}

      {account.last_sync_at && (
        <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
          <PiArrowsClockwise className="h-3 w-3" />
          Letzte Synchronisation:{' '}
          {new Date(account.last_sync_at).toLocaleString('de-DE', {
            dateStyle: 'short',
            timeStyle: 'short',
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Email Accounts Settings Page (Admin)
 *
 * Allows administrators to:
 * - View all configured email accounts
 * - Add new IMAP/SMTP accounts
 * - Edit existing accounts
 * - Test connections
 * - Sync accounts manually
 * - Set default sending account
 */
export default function EmailAccountsSettingsPage() {
  const router = useRouter();
  const { openModal, closeModal } = useStackedModal();

  // Fetch accounts
  const { data: accounts, isLoading, error } = useEmailAccounts();

  // Mutations
  const deleteAccount = useDeleteEmailAccount();
  const syncAccount = useSyncEmailAccount();
  const testConnection = useTestEmailConnection();
  const setDefaultAccount = useSetDefaultEmailAccount();

  // Track which accounts are syncing/testing
  const [syncingIds, setSyncingIds] = useState<Set<string>>(new Set());
  const [testingIds, setTestingIds] = useState<Set<string>>(new Set());

  const handleAddAccount = useCallback(() => {
    // TODO: Open add account modal
    openModal(
      <div>
        <h2 className="mb-4 text-lg font-semibold">E-Mail-Konto hinzufugen</h2>
        <p className="text-gray-500">
          Diese Funktion wird bald verfugbar sein.
        </p>
        <div className="mt-4 flex justify-end">
          <Button onClick={closeModal}>Schliesen</Button>
        </div>
      </div>,
      { size: 'lg' }
    );
  }, [openModal, closeModal]);

  const handleEditAccount = useCallback(
    (account: TEmailAccount) => {
      // TODO: Open edit account modal
      openModal(
        <div>
          <h2 className="mb-4 text-lg font-semibold">
            E-Mail-Konto bearbeiten
          </h2>
          <p className="text-gray-500">Konto: {account.email}</p>
          <p className="mt-2 text-gray-500">
            Diese Funktion wird bald verfugbar sein.
          </p>
          <div className="mt-4 flex justify-end">
            <Button onClick={closeModal}>Schliesen</Button>
          </div>
        </div>,
        { size: 'lg' }
      );
    },
    [openModal, closeModal]
  );

  const handleDeleteAccount = useCallback(
    (account: TEmailAccount) => {
      openModal(
        <div>
          <h2 className="mb-4 text-lg font-semibold text-red-600">
            E-Mail-Konto loschen?
          </h2>
          <p className="text-gray-600">
            Mochten Sie das Konto <strong>{account.email}</strong> wirklich
            loschen? Alle synchronisierten E-Mails werden ebenfalls entfernt.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="outline" onClick={closeModal}>
              Abbrechen
            </Button>
            <Button
              color="danger"
              onClick={() => {
                deleteAccount.mutate(account.id);
                closeModal();
              }}
            >
              Loschen
            </Button>
          </div>
        </div>,
        { size: 'sm' }
      );
    },
    [openModal, closeModal, deleteAccount]
  );

  const handleSyncAccount = useCallback(
    async (accountId: string) => {
      setSyncingIds((prev) => new Set(prev).add(accountId));
      try {
        await syncAccount.mutateAsync(accountId);
      } finally {
        setSyncingIds((prev) => {
          const next = new Set(prev);
          next.delete(accountId);
          return next;
        });
      }
    },
    [syncAccount]
  );

  const handleTestConnection = useCallback(
    async (accountId: string) => {
      setTestingIds((prev) => new Set(prev).add(accountId));
      try {
        await testConnection.mutateAsync(accountId);
      } finally {
        setTestingIds((prev) => {
          const next = new Set(prev);
          next.delete(accountId);
          return next;
        });
      }
    },
    [testConnection]
  );

  const handleSetDefault = useCallback(
    (accountId: string) => {
      setDefaultAccount.mutate(accountId);
    },
    [setDefaultAccount]
  );

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-180px)] items-center justify-center">
        <Spinner color="primary" size="lg" variant="dots" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[calc(100vh-180px)] flex-col items-center justify-center gap-4">
        <PiWarningCircle className="h-12 w-12 text-red-500" />
        <p className="text-gray-500">Fehler beim Laden der E-Mail-Konten</p>
        <Button
          onClick={() => router.push(routes.email.settings)}
          variant="outline"
        >
          Zuruck
        </Button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="min-h-[calc(100vh-180px)] rounded-lg border border-gray-200 bg-gray-0"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <ActionIcon
            variant="text"
            size="sm"
            onClick={() => router.push(routes.email.settings)}
            className="text-gray-600 hover:text-gray-900"
          >
            <PiArrowLeft className="h-5 w-5" />
          </ActionIcon>
          <h1 className="text-xl font-semibold text-gray-900">E-Mail-Konten</h1>
        </div>
        <Button color="primary" onClick={handleAddAccount}>
          <PiPlus className="me-2 h-4 w-4" />
          Konto hinzufugen
        </Button>
      </div>

      {/* Account List */}
      <div className="p-6">
        {accounts && accounts.length > 0 ? (
          <div className="space-y-4">
            {accounts.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                onEdit={() => handleEditAccount(account)}
                onDelete={() => handleDeleteAccount(account)}
                onSync={() => handleSyncAccount(account.id)}
                onTestConnection={() => handleTestConnection(account.id)}
                onSetDefault={() => handleSetDefault(account.id)}
                isSyncing={syncingIds.has(account.id)}
                isTesting={testingIds.has(account.id)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16">
            <PiEnvelope className="mb-4 h-16 w-16 text-gray-300" />
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              Keine E-Mail-Konten
            </h3>
            <p className="mb-6 text-center text-gray-500">
              Fugen Sie ein E-Mail-Konto hinzu, um E-Mails zu senden und zu
              empfangen.
            </p>
            <Button color="primary" onClick={handleAddAccount}>
              <PiPlus className="me-2 h-4 w-4" />
              Erstes Konto hinzufugen
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
