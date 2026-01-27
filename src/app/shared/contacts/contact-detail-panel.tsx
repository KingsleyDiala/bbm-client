'use client';

import { useTranslations } from 'next-intl';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import {
  PiPencil,
  PiTrash,
  PiEnvelope,
  PiPhone,
  PiMapPin,
  PiBuildings,
  PiBriefcase,
  PiCalendar,
  PiNote,
  PiX,
  PiLink,
} from 'react-icons/pi';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Loader } from '@/components/ui/loader';
import { useContact, useDeleteContact } from '@/hooks/api/use-contacts';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import type { TContactEmail, TContactPhone } from '@/data/api/helper/fahrschule/contact';

interface ContactDetailPanelProps {
  contactId: string;
  onEdit: () => void;
  onClose: () => void;
}

export default function ContactDetailPanel({
  contactId,
  onEdit,
  onClose,
}: ContactDetailPanelProps) {
  const t = useTranslations('contacts');
  const commonT = useTranslations('common');

  // Permissions
  const { canUpdate, canDelete } = useEntityPermissions('contacts');

  // Queries & Mutations
  const { data: contact, isLoading, isError } = useContact(contactId);
  const deleteMutation = useDeleteContact();
  const showConfirmation = useConfirmationModal();

  // Handle delete
  const handleDelete = () => {
    if (!contact) return;

    const fullName = `${contact.first_name} ${contact.last_name}`;

    showConfirmation({
      title: t('confirmDelete.title'),
      description: t('confirmDelete.message', { name: fullName }),
      confirmLabel: commonT('actions.delete'),
      confirmColor: 'danger',
      onConfirm: async () => {
        await deleteMutation.mutateAsync(contact.id);
        onClose();
      },
    });
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center bg-gray-0">
        <Loader size="lg" />
      </div>
    );
  }

  // Error state
  if (isError || !contact) {
    return (
      <div className="flex h-full items-center justify-center bg-gray-0 text-red-500">
        <p>{commonT('errors.loadFailed')}</p>
      </div>
    );
  }

  const fullName = `${contact.first_name} ${contact.last_name}`;
  const initials = `${contact.first_name.charAt(0)}${contact.last_name.charAt(0)}`.toUpperCase();
  const hasAddress = contact.street || contact.city || contact.postal_code || contact.country;

  return (
    <div className="flex h-full flex-col overflow-hidden bg-gray-0">
      {/* Header with background image - Fuse Style (Fixed) */}
      <div className="relative flex-shrink-0">
        {/* Background Image/Gradient - Full width, taller */}
        <div className="h-44 bg-gradient-to-br from-primary via-primary-dark to-gray-900">
          {/* Decorative overlay pattern */}
          <div className="absolute inset-0 bg-[url('/images/pattern.svg')] opacity-10" />
        </div>

        {/* Close Button - Top Right */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full bg-gray-0/10 p-2.5 text-gray-0 backdrop-blur-sm transition-colors hover:bg-gray-0/20"
        >
          <PiX className="h-6 w-6" />
        </button>

        {/* Avatar - Positioned on the left, overlapping - LARGER */}
        <div className="absolute bottom-0 left-6 translate-y-1/2">
          <Avatar
            src={contact.avatar_url || undefined}
            name={fullName}
            initials={initials}
            size="xl"
            className="!h-28 !w-28 ring-4 ring-gray-0 shadow-xl !text-2xl"
            color="primary"
          />
        </div>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto">
        {/* Action Buttons Row - Below avatar space */}
        <div className="flex justify-end gap-2 px-6 pt-4">
          {canUpdate && (
            <Button variant="outline" size="sm" onClick={onEdit}>
              <PiPencil className="me-1.5 h-4 w-4" />
              {commonT('actions.edit')}
            </Button>
          )}
        </div>

        {/* Name and Tags Section */}
        <div className="mt-10 px-6">
          <h2 className="text-2xl font-bold text-gray-900">{fullName}</h2>

          {/* Tags - Fuse Style Pills */}
          {contact.tags && contact.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {contact.tags.map((tagAssignment) => (
                <span
                  key={tagAssignment.id}
                  className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium text-gray-0"
                  style={{ backgroundColor: tagAssignment.tag.color }}
                >
                  {tagAssignment.tag.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Info Sections - Fuse Style with better spacing */}
        <div className="mt-6 space-y-0.5 px-6 pb-6">
          {/* Position */}
          {contact.position && (
            <InfoRow icon={PiBriefcase} label={contact.position} />
          )}

          {/* Company */}
          {contact.company && (
            <InfoRow icon={PiBuildings} label={contact.company} />
          )}

          {/* Emails */}
          {contact.emails && contact.emails.length > 0 && (
            <div className="space-y-0.5">
              {contact.emails.map((email) => (
                <EmailRow key={email.id} email={email} t={t} />
              ))}
            </div>
          )}

          {/* Phones */}
          {contact.phones && contact.phones.length > 0 && (
            <div className="space-y-0.5">
              {contact.phones.map((phone) => (
                <PhoneRow key={phone.id} phone={phone} t={t} />
              ))}
            </div>
          )}

          {/* Address */}
          {hasAddress && (
            <InfoRow
              icon={PiMapPin}
              label={[
                contact.street,
                [contact.postal_code, contact.city].filter(Boolean).join(' '),
                contact.country,
              ]
                .filter(Boolean)
                .join(', ')}
            />
          )}

          {/* Birthday */}
          {contact.birthday && (
            <InfoRow
              icon={PiCalendar}
              label={format(parseISO(contact.birthday), 'MMMM d, yyyy', {
                locale: de,
              })}
            />
          )}

          {/* Entity Links */}
          {contact.entity_links && contact.entity_links.length > 0 && (
            <div className="space-y-0.5">
              {contact.entity_links.map((link) => (
                <InfoRow
                  key={link.id}
                  icon={PiLink}
                  label={t(`entityTypes.${link.entity_type.toLowerCase()}`)}
                />
              ))}
            </div>
          )}

          {/* Notes - Fuse Style with better typography */}
          {contact.notes && (
            <div className="flex gap-4 py-3">
              <PiNote className="mt-0.5 h-6 w-6 flex-shrink-0 text-gray-400" />
              <div className="flex-1">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-600">
                  {contact.notes}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fixed Footer - Delete Button */}
      {canDelete && (
        <div className="flex-shrink-0 border-t border-gray-200 bg-gray-0 px-6 py-4">
          <Button
            variant="outline"
            color="danger"
            className="w-full"
            onClick={handleDelete}
            isLoading={deleteMutation.isPending}
          >
            <PiTrash className="me-1.5 h-5 w-5" />
            {commonT('actions.delete')}
          </Button>
        </div>
      )}
    </div>
  );
}

// Info Row Component - Fuse Style with better spacing
interface InfoRowProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}

function InfoRow({ icon: Icon, label }: InfoRowProps) {
  return (
    <div className="flex items-center gap-4 py-3">
      <Icon className="h-6 w-6 flex-shrink-0 text-gray-400" />
      <span className="text-sm text-gray-700">{label}</span>
    </div>
  );
}

// Email Row Component - Fuse Style
interface EmailRowProps {
  email: TContactEmail;
  t: (key: string) => string;
}

function EmailRow({ email, t }: EmailRowProps) {
  return (
    <div className="flex items-center gap-4 py-3">
      <PiEnvelope className="h-6 w-6 flex-shrink-0 text-gray-400" />
      <div className="flex items-center gap-2">
        <a
          href={`mailto:${email.email}`}
          className="text-sm text-primary hover:underline"
        >
          {email.email}
        </a>
        <span className="text-xs text-gray-400">
          • {t(`emailLabels.${email.label.toLowerCase()}`)}
        </span>
      </div>
    </div>
  );
}

// Phone Row Component - Fuse Style
interface PhoneRowProps {
  phone: TContactPhone;
  t: (key: string) => string;
}

function PhoneRow({ phone, t }: PhoneRowProps) {
  return (
    <div className="flex items-center gap-4 py-3">
      <PiPhone className="h-6 w-6 flex-shrink-0 text-gray-400" />
      <div className="flex items-center gap-2">
        <a
          href={`tel:${phone.phone}`}
          className="text-sm text-gray-700"
        >
          {phone.phone}
        </a>
        <span className="text-xs text-gray-400">
          • {t(`phoneLabels.${phone.label.toLowerCase()}`)}
        </span>
      </div>
    </div>
  );
}
