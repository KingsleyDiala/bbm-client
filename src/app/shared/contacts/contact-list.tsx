'use client';

import { memo, useMemo } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { PiStarFill } from 'react-icons/pi';
import cn from '@/utils/class-names';
import type { TContactListItem } from '@/data/api/helper/fahrschule/contact';

interface ContactListProps {
  contacts: TContactListItem[];
  groupedContacts: Record<string, TContactListItem[]>;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export default function ContactList({
  groupedContacts,
  selectedId,
  onSelect,
}: ContactListProps) {
  // Sort letters alphabetically
  const sortedLetters = useMemo(() => {
    return Object.keys(groupedContacts).sort();
  }, [groupedContacts]);

  return (
    <div>
      {sortedLetters.map((letter) => (
        <div key={letter}>
          {/* Letter Header - Fuse Style */}
          <div className="sticky top-0 z-10 bg-gray-100 px-6 py-2">
            <span className="text-sm font-semibold text-gray-500">
              {letter}
            </span>
          </div>

          {/* Contacts in this letter group */}
          <div>
            {groupedContacts[letter].map((contact) => (
              <ContactListItem
                key={contact.id}
                contact={contact}
                isSelected={selectedId === contact.id}
                onSelect={onSelect}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// Contact List Item Component - Fuse Style
interface ContactListItemProps {
  contact: TContactListItem;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

const ContactListItem = memo(function ContactListItem({
  contact,
  isSelected,
  onSelect,
}: ContactListItemProps) {
  const fullName = `${contact.first_name} ${contact.last_name}`;
  const initials = `${contact.first_name.charAt(0)}${contact.last_name.charAt(
    0
  )}`.toUpperCase();

  // Show position, or company if no position, or email as fallback
  const subtitle =
    contact.position || contact.company || contact.emails?.[0]?.email || null;

  return (
    <button
      onClick={() => onSelect(contact.id)}
      className={cn(
        'flex w-full items-center gap-4 px-6 py-3 text-left transition-colors hover:bg-gray-50',
        isSelected && 'bg-primary-lighter/20'
      )}
    >
      {/* Avatar */}
      <Avatar
        src={contact.avatar_url || undefined}
        name={fullName}
        initials={initials}
        size="lg"
        className="flex-shrink-0"
        color="primary"
      />

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h4 className="truncate text-base font-medium text-gray-900">
            {fullName}
          </h4>
          {contact.is_favorite && (
            <PiStarFill className="h-3.5 w-3.5 flex-shrink-0 text-amber-400" />
          )}
        </div>
        {subtitle && (
          <p className="mt-0.5 truncate text-sm text-gray-500">{subtitle}</p>
        )}
      </div>
    </button>
  );
});
