'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
// @ts-ignore - react-dom types missing
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import {
  PiMagnifyingGlass,
  PiX,
  PiEnvelope,
  PiPhone,
  PiCheck,
} from 'react-icons/pi';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { Loader } from '@/components/ui/loader';
import { useContacts } from '@/hooks/api/use-contacts';
import type { TContactListItem } from '@/data/api/helper/fahrschule/contact';
import cn from '@/utils/class-names';

interface ContactSelectorProps {
  /** Currently selected contact ID */
  selectedContactId?: string | null;
  /** Callback when a contact is selected */
  onSelect: (contact: TContactListItem | null) => void;
  /** Placeholder text for search input */
  placeholder?: string;
  /** Optional class name for the container */
  className?: string;
  /** Whether to show the clear button when a contact is selected */
  showClearButton?: boolean;
  /** Debounce delay in milliseconds */
  debounceMs?: number;
}

/**
 * Reusable contact search and select component.
 * Allows searching through contacts and selecting one to link to a customer.
 */
export default function ContactSelector({
  selectedContactId,
  onSelect,
  placeholder,
  className,
  showClearButton = true,
  debounceMs = 300,
}: ContactSelectorProps) {
  const t = useTranslations('standalone-invoice');
  const tContacts = useTranslations('contacts');

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedContact, setSelectedContact] =
    useState<TContactListItem | null>(null);
  const [dropdownPosition, setDropdownPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
  });
  const inputContainerRef = useRef<HTMLDivElement>(null);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [searchQuery, debounceMs]);

  // Fetch contacts with search
  const { data: contactsData, isLoading } = useContacts({
    search: debouncedQuery || undefined,
    limit: 10,
  });

  const contacts = useMemo(() => contactsData?.data || [], [contactsData]);

  // Find and set selected contact when selectedContactId changes
  useEffect(() => {
    if (selectedContactId && contacts.length > 0) {
      const found = contacts.find((c) => c.id === selectedContactId);
      if (found) {
        setSelectedContact(found);
      }
    } else if (!selectedContactId) {
      setSelectedContact(null);
    }
  }, [selectedContactId, contacts]);

  // Handle contact selection
  const handleSelect = useCallback(
    (contact: TContactListItem) => {
      setSelectedContact(contact);
      setSearchQuery('');
      setIsDropdownOpen(false);
      onSelect(contact);
    },
    [onSelect]
  );

  // Handle clear selection
  const handleClear = useCallback(() => {
    setSelectedContact(null);
    setSearchQuery('');
    onSelect(null);
  }, [onSelect]);

  // Handle search input change
  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(e.target.value);
      setIsDropdownOpen(true);
    },
    []
  );

  // Calculate dropdown position based on input element
  const updateDropdownPosition = useCallback(() => {
    if (inputContainerRef.current) {
      const rect = inputContainerRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + 4, // 4px gap below input
        left: rect.left,
        width: rect.width,
      });
    }
  }, []);

  // Handle input focus
  const handleFocus = useCallback(() => {
    updateDropdownPosition();
    setIsDropdownOpen(true);
  }, [updateDropdownPosition]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        !target.closest('.contact-selector-container') &&
        !target.closest('.contact-selector-dropdown')
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Update dropdown position on scroll/resize when open
  useEffect(() => {
    if (!isDropdownOpen) return;

    const handlePositionUpdate = () => {
      updateDropdownPosition();
    };

    // Update position on scroll (capture phase to catch all scrollable containers)
    window.addEventListener('scroll', handlePositionUpdate, true);
    window.addEventListener('resize', handlePositionUpdate);

    return () => {
      window.removeEventListener('scroll', handlePositionUpdate, true);
      window.removeEventListener('resize', handlePositionUpdate);
    };
  }, [isDropdownOpen, updateDropdownPosition]);

  // Get primary email from contact
  const getPrimaryEmail = (contact: TContactListItem): string | null => {
    const primaryEmail = contact.emails?.find((e) => e.is_primary);
    return primaryEmail?.email || contact.emails?.[0]?.email || null;
  };

  // Get primary phone from contact
  const getPrimaryPhone = (contact: TContactListItem): string | null => {
    const primaryPhone = contact.phones?.find((p) => p.is_primary);
    return primaryPhone?.phone || contact.phones?.[0]?.phone || null;
  };

  // Render selected contact card
  if (selectedContact && !isDropdownOpen) {
    return (
      <div className={cn('contact-selector-container', className)}>
        <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
          <Avatar
            src={selectedContact.avatar_url || undefined}
            name={`${selectedContact.first_name} ${selectedContact.last_name}`}
            initials={`${selectedContact.first_name.charAt(
              0
            )}${selectedContact.last_name.charAt(0)}`.toUpperCase()}
            size="DEFAULT"
            color="primary"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-gray-900">
              {selectedContact.first_name} {selectedContact.last_name}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
              {getPrimaryEmail(selectedContact) && (
                <span className="flex items-center gap-1">
                  <PiEnvelope className="h-3 w-3" />
                  {getPrimaryEmail(selectedContact)}
                </span>
              )}
              {getPrimaryPhone(selectedContact) && (
                <span className="flex items-center gap-1">
                  <PiPhone className="h-3 w-3" />
                  {getPrimaryPhone(selectedContact)}
                </span>
              )}
            </div>
          </div>
          {showClearButton && (
            <button
              type="button"
              onClick={handleClear}
              className="rounded-full p-1.5 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
            >
              <PiX className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setIsDropdownOpen(true)}
          className="mt-2 text-sm text-primary hover:underline"
        >
          {t('customer.wizard.changeContact')}
        </button>
      </div>
    );
  }

  return (
    <div className={cn('contact-selector-container relative', className)}>
      {/* Search Input */}
      <div ref={inputContainerRef} className="relative">
        <Input
          color="primary"
          type="text"
          value={searchQuery}
          onChange={handleSearchChange}
          onFocus={handleFocus}
          placeholder={placeholder || t('customer.wizard.searchContacts')}
          prefix={<PiMagnifyingGlass className="h-4 w-4 text-gray-400" />}
          suffix={
            searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-gray-400 hover:text-gray-600"
              >
                <PiX className="h-4 w-4" />
              </button>
            ) : null
          }
        />
      </div>

      {/* Dropdown - rendered in portal with fixed positioning to escape overflow containers */}
      {isDropdownOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="contact-selector-dropdown fixed z-[9999] max-h-64 overflow-y-auto rounded-lg border border-gray-200 bg-gray-0 shadow-lg"
            style={{
              top: dropdownPosition.top,
              left: dropdownPosition.left,
              width: dropdownPosition.width,
            }}
          >
            {isLoading ? (
              <div className="flex items-center justify-center p-4">
                <Loader size="sm" />
              </div>
            ) : contacts.length === 0 ? (
              <div className="p-4 text-center text-sm text-gray-500">
                {searchQuery
                  ? t('customer.wizard.noContactsFound')
                  : tContacts('empty.noContacts')}
              </div>
            ) : (
              <div className="py-1">
                {contacts.map((contact) => {
                  const isSelected = selectedContact?.id === contact.id;
                  const email = getPrimaryEmail(contact);
                  const phone = getPrimaryPhone(contact);

                  return (
                    <button
                      key={contact.id}
                      type="button"
                      onClick={() => handleSelect(contact)}
                      className={cn(
                        'flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-gray-50',
                        isSelected && 'bg-primary-lighter/50'
                      )}
                    >
                      <Avatar
                        src={contact.avatar_url || undefined}
                        name={`${contact.first_name} ${contact.last_name}`}
                        initials={`${contact.first_name.charAt(
                          0
                        )}${contact.last_name.charAt(0)}`.toUpperCase()}
                        size="sm"
                        color="primary"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-gray-900">
                          {contact.first_name} {contact.last_name}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-gray-500">
                          {email && (
                            <span className="flex items-center gap-1">
                              <PiEnvelope className="h-3 w-3" />
                              <span className="truncate">{email}</span>
                            </span>
                          )}
                          {phone && (
                            <span className="flex items-center gap-1">
                              <PiPhone className="h-3 w-3" />
                              {phone}
                            </span>
                          )}
                          {contact.company && (
                            <span className="truncate text-gray-400">
                              {contact.company}
                            </span>
                          )}
                        </div>
                      </div>
                      {isSelected && (
                        <PiCheck className="h-5 w-5 flex-shrink-0 text-primary" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}

// Export type for pre-fill data
export interface ContactPrefillData {
  display_name: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company_name: string;
}

/**
 * Extract prefill data from a contact for the customer form.
 */
export function getContactPrefillData(
  contact: TContactListItem
): ContactPrefillData {
  const primaryEmail =
    contact.emails?.find((e) => e.is_primary)?.email ||
    contact.emails?.[0]?.email ||
    '';
  const primaryPhone =
    contact.phones?.find((p) => p.is_primary)?.phone ||
    contact.phones?.[0]?.phone ||
    '';

  return {
    display_name: `${contact.first_name} ${contact.last_name}`.trim(),
    first_name: contact.first_name,
    last_name: contact.last_name,
    email: primaryEmail,
    phone: primaryPhone,
    company_name: contact.company || '',
  };
}
