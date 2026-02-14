'use client';

import { useState, useCallback, useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import {
  PiUserCircleMinus,
  PiUserCirclePlus,
  PiAddressBook,
  PiCheck,
} from 'react-icons/pi';
import { RadioGroup } from '@/components/ui/radio-group';
import { AdvancedRadio } from '@/components/ui/advanced-radio';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import ContactSelector, {
  getContactPrefillData,
} from '../components/contact-selector';
import type { CreateCustomerInput } from '@/utils/validators/create-customer.schema';
import type { TContactListItem } from '@/data/api/helper/fahrschule/contact';
import cn from '@/utils/class-names';

export type ContactLinkMode = 'none' | 'existing' | 'new';

interface ContactLinkStepProps {
  /** Currently selected link mode */
  linkMode: ContactLinkMode;
  /** Callback when link mode changes */
  onLinkModeChange: (mode: ContactLinkMode) => void;
  /** Currently selected contact (for existing mode) */
  selectedContact: TContactListItem | null;
  /** Callback when a contact is selected */
  onContactSelect: (contact: TContactListItem | null) => void;
  /** Callback when new contact data changes (for new mode) */
  onNewContactChange?: (data: NewContactData | null) => void;
}

export interface NewContactData {
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  company?: string;
}

/**
 * First step in the customer wizard that allows users to optionally link
 * the customer to a contact.
 */
export default function ContactLinkStep({
  linkMode,
  onLinkModeChange,
  selectedContact,
  onContactSelect,
  onNewContactChange,
}: ContactLinkStepProps) {
  const t = useTranslations('standalone-invoice');
  const tContacts = useTranslations('contacts');
  const { setValue, watch } = useFormContext<CreateCustomerInput>();

  // New contact form state
  const [newContactData, setNewContactData] = useState<NewContactData>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    company: '',
  });

  // Watch customer_type to determine company handling
  const customerType = watch('customer_type');

  // Handle link mode change
  const handleModeChange = useCallback(
    (mode: ContactLinkMode) => {
      onLinkModeChange(mode);

      // Clear selection when switching modes
      if (mode !== 'existing') {
        onContactSelect(null);
      }
      if (mode !== 'new' && onNewContactChange) {
        onNewContactChange(null);
        setNewContactData({
          first_name: '',
          last_name: '',
          email: '',
          phone: '',
          company: '',
        });
      }
    },
    [onLinkModeChange, onContactSelect, onNewContactChange]
  );

  // Handle contact selection - prefill form
  const handleContactSelect = useCallback(
    (contact: TContactListItem | null) => {
      onContactSelect(contact);

      if (contact) {
        // Prefill the customer form with contact data
        const prefillData = getContactPrefillData(contact);
        setValue('display_name', prefillData.display_name);
        setValue('first_name', prefillData.first_name);
        setValue('last_name', prefillData.last_name);
        setValue('email', prefillData.email);
        setValue('phone', prefillData.phone);
        if (prefillData.company_name && customerType === 'COMPANY') {
          setValue('company_name', prefillData.company_name);
        }
      }
    },
    [onContactSelect, setValue, customerType]
  );

  // Handle new contact field change
  const handleNewContactFieldChange = useCallback(
    (field: keyof NewContactData, value: string) => {
      const updated = { ...newContactData, [field]: value };
      setNewContactData(updated);
      if (onNewContactChange) {
        onNewContactChange(updated);
      }

      // Also prefill customer form fields
      if (field === 'first_name' || field === 'last_name') {
        setValue(field, value);
        // Update display_name
        const displayName =
          field === 'first_name'
            ? `${value} ${newContactData.last_name}`.trim()
            : `${newContactData.first_name} ${value}`.trim();
        setValue('display_name', displayName);
      }
      if (field === 'email') {
        setValue('email', value);
      }
      if (field === 'phone') {
        setValue('phone', value);
      }
      if (field === 'company' && customerType === 'COMPANY') {
        setValue('company_name', value);
      }
    },
    [newContactData, onNewContactChange, setValue, customerType]
  );

  // Sync new contact data to parent when it changes
  useEffect(() => {
    if (linkMode === 'new' && onNewContactChange) {
      onNewContactChange(newContactData);
    }
  }, [linkMode, newContactData, onNewContactChange]);

  return (
    <div className="space-y-6">
      {/* Link Mode Selection */}
      <div>
        <label className="mb-3 block text-sm font-medium text-gray-900">
          {t('customer.wizard.contactLink')}
        </label>
        <Text className="mb-4 text-sm text-gray-500">
          {t('customer.wizard.contactLinkDescription')}
        </Text>

        <RadioGroup
          color="primary"
          value={linkMode}
          setValue={(value) => handleModeChange(value as ContactLinkMode)}
          className="space-y-3"
        >
          {/* No Contact Link */}
          <AdvancedRadio
            name="contact_link_mode"
            value="none"
            className={cn(
              'flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-all',
              linkMode === 'none'
                ? 'border-primary bg-primary/5 ring-1 ring-primary'
                : 'border-gray-200 hover:border-gray-300'
            )}
            inputClassName="sr-only"
          >
            <div
              className={cn(
                'mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2',
                linkMode === 'none'
                  ? 'border-primary bg-primary'
                  : 'border-gray-300'
              )}
            >
              {linkMode === 'none' && (
                <PiCheck className="h-3 w-3 text-gray-0" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <PiUserCircleMinus className="h-5 w-5 text-gray-500" />
                <span className="font-medium text-gray-900">
                  {t('customer.wizard.linkModes.none')}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-500">
                {t('customer.wizard.linkModes.noneDescription')}
              </p>
            </div>
          </AdvancedRadio>

          {/* Link to Existing Contact */}
          <AdvancedRadio
            name="contact_link_mode"
            value="existing"
            className={cn(
              'flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-all',
              linkMode === 'existing'
                ? 'border-primary bg-primary/5 ring-1 ring-primary'
                : 'border-gray-200 hover:border-gray-300'
            )}
            inputClassName="sr-only"
          >
            <div
              className={cn(
                'mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2',
                linkMode === 'existing'
                  ? 'border-primary bg-primary'
                  : 'border-gray-300'
              )}
            >
              {linkMode === 'existing' && (
                <PiCheck className="h-3 w-3 text-gray-0" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <PiAddressBook className="h-5 w-5 text-gray-500" />
                <span className="font-medium text-gray-900">
                  {t('customer.wizard.linkModes.existing')}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-500">
                {t('customer.wizard.linkModes.existingDescription')}
              </p>
            </div>
          </AdvancedRadio>

          {/* Create New Contact */}
          <AdvancedRadio
            name="contact_link_mode"
            value="new"
            className={cn(
              'flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-all',
              linkMode === 'new'
                ? 'border-primary bg-primary/5 ring-1 ring-primary'
                : 'border-gray-200 hover:border-gray-300'
            )}
            inputClassName="sr-only"
          >
            <div
              className={cn(
                'mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2',
                linkMode === 'new'
                  ? 'border-primary bg-primary'
                  : 'border-gray-300'
              )}
            >
              {linkMode === 'new' && (
                <PiCheck className="h-3 w-3 text-gray-0" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <PiUserCirclePlus className="h-5 w-5 text-gray-500" />
                <span className="font-medium text-gray-900">
                  {t('customer.wizard.linkModes.new')}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-500">
                {t('customer.wizard.linkModes.newDescription')}
              </p>
            </div>
          </AdvancedRadio>
        </RadioGroup>
      </div>

      {/* Existing Contact Selector */}
      {linkMode === 'existing' && (
        <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <label className="mb-2 block text-sm font-medium text-gray-900">
            {t('customer.wizard.selectContact')}
          </label>
          <ContactSelector
            selectedContactId={selectedContact?.id}
            onSelect={handleContactSelect}
            showClearButton={true}
          />
          {selectedContact && (
            <div className="mt-3 flex items-center gap-2 text-sm text-green-600">
              <PiCheck className="h-4 w-4" />
              <span>{t('customer.wizard.selectedContact')}</span>
            </div>
          )}
        </div>
      )}

      {/* New Contact Form */}
      {linkMode === 'new' && (
        <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <label className="mb-3 block text-sm font-medium text-gray-900">
            {tContacts('form.createTitle')}
          </label>
          <div className="space-y-4">
            {/* Name fields */}
            <div className="grid grid-cols-2 gap-4">
              <Input
                color="primary"
                type="text"
                label={
                  <span>
                    {tContacts('fields.firstName')}{' '}
                    <span className="text-red-500">*</span>
                  </span>
                }
                placeholder={tContacts('placeholders.firstName')}
                value={newContactData.first_name}
                onChange={(e) =>
                  handleNewContactFieldChange('first_name', e.target.value)
                }
              />
              <Input
                color="primary"
                type="text"
                label={
                  <span>
                    {tContacts('fields.lastName')}{' '}
                    <span className="text-red-500">*</span>
                  </span>
                }
                placeholder={tContacts('placeholders.lastName')}
                value={newContactData.last_name}
                onChange={(e) =>
                  handleNewContactFieldChange('last_name', e.target.value)
                }
              />
            </div>

            {/* Contact info */}
            <div className="grid grid-cols-2 gap-4">
              <Input
                color="primary"
                type="email"
                label={tContacts('fields.email')}
                placeholder={tContacts('placeholders.email')}
                value={newContactData.email}
                onChange={(e) =>
                  handleNewContactFieldChange('email', e.target.value)
                }
              />
              <Input
                color="primary"
                type="tel"
                label={tContacts('fields.phone')}
                placeholder={tContacts('placeholders.phone')}
                value={newContactData.phone}
                onChange={(e) =>
                  handleNewContactFieldChange('phone', e.target.value)
                }
              />
            </div>

            {/* Company */}
            <Input
              color="primary"
              type="text"
              label={tContacts('fields.company')}
              placeholder={tContacts('placeholders.company')}
              value={newContactData.company}
              onChange={(e) =>
                handleNewContactFieldChange('company', e.target.value)
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
