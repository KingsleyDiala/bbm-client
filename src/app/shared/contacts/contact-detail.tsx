'use client';

import { useTranslations } from 'next-intl';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import {
  PiPencil,
  PiTrash,
  PiStar,
  PiStarFill,
  PiEnvelope,
  PiPhone,
  PiMapPin,
  PiBuildings,
  PiBriefcase,
  PiCalendar,
  PiNote,
  PiX,
  PiLink,
  PiUser,
  PiUsersFour,
  PiReceipt,
} from 'react-icons/pi';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Loader } from '@/components/ui/loader';
import {
  useContact,
  useDeleteContact,
  useToggleFavorite,
  useContactLinkedCustomers,
} from '@/hooks/api/use-contacts';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import type {
  TContactEmail,
  TContactPhone,
  TLinkedCustomer,
} from '@/data/api/helper/fahrschule/contact';

interface ContactDetailProps {
  contactId: string;
  onEdit: () => void;
  onClose: () => void;
}

export default function ContactDetail({
  contactId,
  onEdit,
  onClose,
}: ContactDetailProps) {
  const t = useTranslations('contacts');
  const commonT = useTranslations('common');

  // Permissions
  const { canUpdate, canDelete } = useEntityPermissions('contacts');

  // Queries & Mutations
  const { data: contact, isLoading, isError } = useContact(contactId);
  const { data: linkedCustomers, isLoading: isLoadingCustomers } =
    useContactLinkedCustomers(contactId);
  const deleteMutation = useDeleteContact();
  const toggleFavoriteMutation = useToggleFavorite();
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

  // Handle toggle favorite
  const handleToggleFavorite = () => {
    if (contact) {
      toggleFavoriteMutation.mutate(contact.id);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  // Error state
  if (isError || !contact) {
    return (
      <div className="flex h-full items-center justify-center text-red-500">
        <p>{commonT('errors.loadFailed')}</p>
      </div>
    );
  }

  const fullName = `${contact.first_name} ${contact.last_name}`;
  const initials = `${contact.first_name.charAt(0)}${contact.last_name.charAt(
    0
  )}`.toUpperCase();
  const hasAddress =
    contact.street || contact.city || contact.postal_code || contact.country;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="relative flex-shrink-0 border-b border-gray-200 bg-gray-0 p-6">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        >
          <PiX className="h-5 w-5" />
        </button>

        <div className="flex items-start gap-4">
          {/* Avatar */}
          <Avatar
            src={contact.avatar_url || undefined}
            name={fullName}
            initials={initials}
            size="xl"
            className="flex-shrink-0 ring-4 ring-gray-100"
            color="primary"
          />

          <div className="min-w-0 flex-1">
            {/* Name and favorite */}
            <div className="flex items-center gap-2">
              <h2 className="truncate text-xl font-semibold text-gray-900">
                {fullName}
              </h2>
              <button
                onClick={handleToggleFavorite}
                disabled={toggleFavoriteMutation.isPending}
                className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-amber-400"
              >
                {contact.is_favorite ? (
                  <PiStarFill className="h-5 w-5 text-amber-400" />
                ) : (
                  <PiStar className="h-5 w-5" />
                )}
              </button>
            </div>

            {/* Company & Position */}
            {(contact.company || contact.position) && (
              <p className="mt-1 text-sm text-gray-600">
                {contact.position}
                {contact.position && contact.company && ' · '}
                {contact.company}
              </p>
            )}

            {/* Tags */}
            {contact.tags && contact.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {contact.tags.map((tagAssignment) => (
                  <span
                    key={tagAssignment.id}
                    className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium text-gray-0"
                    style={{ backgroundColor: tagAssignment.tag.color }}
                  >
                    {tagAssignment.tag.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 flex flex-wrap gap-2">
          {canUpdate && (
            <Button variant="outline" size="sm" onClick={onEdit}>
              <PiPencil className="me-1.5 h-4 w-4" />
              {commonT('actions.edit')}
            </Button>
          )}
          {canDelete && (
            <Button
              variant="outline"
              color="danger"
              size="sm"
              onClick={handleDelete}
              isLoading={deleteMutation.isPending}
            >
              <PiTrash className="me-1.5 h-4 w-4" />
              {commonT('actions.delete')}
            </Button>
          )}
        </div>
      </div>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-6">
          {/* Emails */}
          {contact.emails && contact.emails.length > 0 && (
            <InfoSection icon={PiEnvelope} title={t('fields.email')}>
              {contact.emails.map((email) => (
                <EmailItem key={email.id} email={email} t={t} />
              ))}
            </InfoSection>
          )}

          {/* Phones */}
          {contact.phones && contact.phones.length > 0 && (
            <InfoSection icon={PiPhone} title={t('fields.phone')}>
              {contact.phones.map((phone) => (
                <PhoneItem key={phone.id} phone={phone} t={t} />
              ))}
            </InfoSection>
          )}

          {/* Address */}
          {hasAddress && (
            <InfoSection icon={PiMapPin} title={t('fields.address')}>
              <div className="text-sm text-gray-600">
                {contact.street && <p>{contact.street}</p>}
                {(contact.postal_code || contact.city) && (
                  <p>
                    {contact.postal_code} {contact.city}
                  </p>
                )}
                {contact.country && <p>{contact.country}</p>}
              </div>
            </InfoSection>
          )}

          {/* Company Info */}
          {contact.company && (
            <InfoSection icon={PiBuildings} title={t('fields.company')}>
              <p className="text-sm text-gray-600">{contact.company}</p>
            </InfoSection>
          )}

          {/* Position */}
          {contact.position && (
            <InfoSection icon={PiBriefcase} title={t('fields.position')}>
              <p className="text-sm text-gray-600">{contact.position}</p>
            </InfoSection>
          )}

          {/* Birthday */}
          {contact.birthday && (
            <InfoSection icon={PiCalendar} title={t('fields.birthday')}>
              <p className="text-sm text-gray-600">
                {format(parseISO(contact.birthday), 'dd. MMMM yyyy', {
                  locale: de,
                })}
              </p>
            </InfoSection>
          )}

          {/* Notes */}
          {contact.notes && (
            <InfoSection icon={PiNote} title={t('fields.notes')}>
              <p className="whitespace-pre-wrap text-sm text-gray-600">
                {contact.notes}
              </p>
            </InfoSection>
          )}

          {/* Entity Links */}
          {contact.entity_links && contact.entity_links.length > 0 && (
            <InfoSection icon={PiLink} title={t('fields.linkedEntities')}>
              <div className="space-y-2">
                {contact.entity_links.map((link) => (
                  <div
                    key={link.id}
                    className="flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2 text-sm"
                  >
                    <PiUser className="h-4 w-4 text-gray-500" />
                    <span className="font-medium">
                      {t(`entityTypes.${link.entity_type.toLowerCase()}`)}
                    </span>
                    {link.relationship && (
                      <span className="text-gray-500">
                        · {link.relationship}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </InfoSection>
          )}

          {/* Guardian Links */}
          {contact.guardian_of && contact.guardian_of.length > 0 && (
            <InfoSection icon={PiUsersFour} title={t('fields.guardianOf')}>
              <div className="space-y-2">
                {contact.guardian_of.map((link) => (
                  <div
                    key={link.id}
                    className="flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2 text-sm"
                  >
                    <span className="font-medium">
                      {t(
                        `relationshipTypes.${link.relationship_type.toLowerCase()}`
                      )}
                    </span>
                    {link.is_primary && (
                      <span className="rounded bg-primary-lighter px-1.5 py-0.5 text-xs text-primary">
                        {t('labels.primary')}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </InfoSection>
          )}

          {/* Linked Customers (Invoices) */}
          <LinkedCustomersSection
            customers={linkedCustomers}
            isLoading={isLoadingCustomers}
            t={t}
          />
        </div>
      </div>
    </div>
  );
}

// Info Section Component
interface InfoSectionProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}

function InfoSection({ icon: Icon, title, children }: InfoSectionProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
      <div className="mb-2 flex items-center gap-2 text-gray-500">
        <Icon className="h-4 w-4" />
        <span className="text-xs font-medium uppercase">{title}</span>
      </div>
      {children}
    </div>
  );
}

// Email Item Component
interface EmailItemProps {
  email: TContactEmail;
  t: (key: string) => string;
}

function EmailItem({ email, t }: EmailItemProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      <a
        href={`mailto:${email.email}`}
        className="text-sm text-primary hover:underline"
      >
        {email.email}
      </a>
      <div className="flex items-center gap-1.5">
        {email.is_primary && (
          <span className="rounded bg-primary-lighter px-1.5 py-0.5 text-xs text-primary">
            {t('labels.primary')}
          </span>
        )}
        <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">
          {t(`emailLabels.${email.label.toLowerCase()}`)}
        </span>
      </div>
    </div>
  );
}

// Phone Item Component
interface PhoneItemProps {
  phone: TContactPhone;
  t: (key: string) => string;
}

function PhoneItem({ phone, t }: PhoneItemProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      <a
        href={`tel:${phone.phone}`}
        className="text-sm text-primary hover:underline"
      >
        {phone.phone}
      </a>
      <div className="flex items-center gap-1.5">
        {phone.is_primary && (
          <span className="rounded bg-primary-lighter px-1.5 py-0.5 text-xs text-primary">
            {t('labels.primary')}
          </span>
        )}
        <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">
          {t(`phoneLabels.${phone.label.toLowerCase()}`)}
        </span>
      </div>
    </div>
  );
}

// Linked Customers Section Component
interface LinkedCustomersSectionProps {
  customers: TLinkedCustomer[] | undefined;
  isLoading: boolean;
  t: (key: string) => string;
}

function LinkedCustomersSection({
  customers,
  isLoading,
  t,
}: LinkedCustomersSectionProps) {
  if (isLoading) {
    return (
      <InfoSection icon={PiReceipt} title={t('detail.linkedCustomers')}>
        <div className="flex items-center justify-center py-2">
          <Loader size="sm" />
        </div>
      </InfoSection>
    );
  }

  if (!customers || customers.length === 0) {
    return null;
  }

  return (
    <InfoSection icon={PiReceipt} title={t('detail.linkedCustomers')}>
      <div className="space-y-2">
        {customers.map((customer) => (
          <div
            key={customer.id}
            className="flex items-center justify-between gap-2 rounded-lg bg-gray-100 px-3 py-2 text-sm"
          >
            <div className="flex min-w-0 items-center gap-2">
              <PiUser className="h-4 w-4 flex-shrink-0 text-gray-500" />
              <div className="min-w-0">
                <span className="block truncate font-medium text-gray-900">
                  {customer.name}
                </span>
                {customer.email && (
                  <span className="block truncate text-xs text-gray-500">
                    {customer.email}
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-shrink-0 items-center gap-2">
              <span className="rounded bg-gray-200 px-1.5 py-0.5 text-xs text-gray-600">
                {t(`entityTypes.${customer.customer_type.toLowerCase()}`)}
              </span>
              {customer.business && (
                <span className="rounded bg-primary-lighter px-1.5 py-0.5 text-xs text-primary">
                  {customer.business.name}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </InfoSection>
  );
}
