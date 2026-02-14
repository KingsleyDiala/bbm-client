'use client';

import { useTranslations } from 'next-intl';
import { PiWarning, PiX, PiUser } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import type { TContact } from '@/data/api/helper/fahrschule/contact';

// =============================================================================
// Types
// =============================================================================

interface DuplicateWarningModalProps {
  duplicates: TContact[];
  onCancel: () => void;
  onProceed: () => void;
  isLoading?: boolean;
}

// =============================================================================
// Main Component
// =============================================================================

export default function DuplicateWarningModal({
  duplicates,
  onCancel,
  onProceed,
  isLoading = false,
}: DuplicateWarningModalProps) {
  const t = useTranslations('contacts');
  const commonT = useTranslations('common');

  return (
    <div className="flex max-h-[80vh] flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100">
            <PiWarning className="h-5 w-5 text-amber-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {t('duplicateWarning.title')}
            </h2>
            <p className="text-sm text-gray-500">
              {t('duplicateWarning.description')}
            </p>
          </div>
        </div>
        <button
          onClick={onCancel}
          className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        >
          <PiX className="h-5 w-5" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <p className="mb-4 text-sm text-gray-600">
          {t('duplicateWarning.foundMessage', { count: duplicates.length })}
        </p>

        <div className="space-y-3">
          {duplicates.map((contact) => (
            <DuplicateContactCard key={contact.id} contact={contact} />
          ))}
        </div>

        <p className="mt-4 text-sm text-gray-500">
          {t('duplicateWarning.proceedQuestion')}
        </p>
      </div>

      {/* Footer */}
      <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
        <Button variant="outline" onClick={onCancel} disabled={isLoading}>
          {commonT('actions.cancel')}
        </Button>
        <Button color="primary" onClick={onProceed} isLoading={isLoading}>
          {t('duplicateWarning.createAnyway')}
        </Button>
      </div>
    </div>
  );
}

// =============================================================================
// Duplicate Contact Card Component
// =============================================================================

interface DuplicateContactCardProps {
  contact: TContact;
}

function DuplicateContactCard({ contact }: DuplicateContactCardProps) {
  const fullName = `${contact.first_name} ${contact.last_name}`;
  const initials = `${contact.first_name.charAt(0)}${contact.last_name.charAt(
    0
  )}`.toUpperCase();
  const primaryEmail =
    contact.emails?.find((e) => e.is_primary)?.email ||
    contact.emails?.[0]?.email;

  return (
    <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
      <Avatar
        src={contact.avatar_url || undefined}
        name={fullName}
        initials={initials}
        size="sm"
        color="primary"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-gray-900">{fullName}</p>
        {primaryEmail && (
          <p className="truncate text-xs text-gray-500">{primaryEmail}</p>
        )}
        {contact.company && (
          <p className="truncate text-xs text-gray-500">{contact.company}</p>
        )}
      </div>
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200">
        <PiUser className="h-4 w-4 text-gray-500" />
      </div>
    </div>
  );
}
