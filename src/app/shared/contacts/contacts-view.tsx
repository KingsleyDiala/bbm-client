'use client';

import { useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import {
  PiPlusBold,
  PiMagnifyingGlass,
  PiX,
  PiTag,
  PiArrowLineUpBold,
} from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Empty } from '@/components/ui/empty';
import { Loader } from '@/components/ui/loader';
import { useContacts, useContactTags } from '@/hooks/api/use-contacts';
import useContactStore from 'store/fs-manager/contacts';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import cn from '@/utils/class-names';
import type { TContactListParams } from '@/data/api/helper/fahrschule/contact';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import { exportContactsToCSV } from '@/utils/export-contacts';

// Components
import ContactList from './contact-list';
import ContactDetailPanel from './contact-detail-panel';
import ContactForm from './contact-form';
import TagManagementModal from './tag-management-modal';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';

export default function ContactsView() {
  const t = useTranslations('contacts');
  const commonT = useTranslations('common');

  // Store
  const {
    contacts,
    selectedContactId,
    searchQuery,
    filters,
    isFormOpen,
    formMode,
    setSearchQuery,
    setSelectedContactId,
    setIsFormOpen,
    setFormMode,
    clearSelection,
  } = useContactStore();

  // Permissions
  const { canCreate, canUpdate } = useEntityPermissions('contacts');

  // Modal
  const { openModal } = useStackedModal();

  // Build query params
  const queryParams = useMemo<TContactListParams>(() => {
    const params: TContactListParams = {
      limit: 100,
      sortBy: 'first_name',
      sortOrder: 'asc',
    };

    if (filters.is_favorite !== undefined) {
      params.is_favorite = filters.is_favorite;
    }

    if (filters.tag_ids?.length) {
      params.tag_ids = filters.tag_ids;
    }

    if (filters.branch_id) {
      params.branch_id = filters.branch_id;
    }

    return params;
  }, [filters]);

  // Queries
  const { isLoading, isError, error } = useContacts(queryParams);
  const { data: tags } = useContactTags();

  // Filter contacts by search query (client-side)
  const filteredContacts = useMemo(() => {
    if (!searchQuery.trim()) return contacts;

    const query = searchQuery.toLowerCase();
    return contacts.filter((contact) => {
      const fullName =
        `${contact.first_name} ${contact.last_name}`.toLowerCase();
      const email = contact.emails?.[0]?.email?.toLowerCase() || '';
      const phone = contact.phones?.[0]?.phone || '';
      const company = contact.company?.toLowerCase() || '';
      const position = contact.position?.toLowerCase() || '';

      return (
        fullName.includes(query) ||
        email.includes(query) ||
        phone.includes(query) ||
        company.includes(query) ||
        position.includes(query)
      );
    });
  }, [contacts, searchQuery]);

  // Group contacts by first letter
  const groupedContacts = useMemo(() => {
    const groups: Record<string, typeof filteredContacts> = {};

    filteredContacts.forEach((contact) => {
      const firstLetter = contact.first_name.charAt(0).toUpperCase();
      if (!groups[firstLetter]) {
        groups[firstLetter] = [];
      }
      groups[firstLetter].push(contact);
    });

    return groups;
  }, [filteredContacts]);

  // Handle create contact
  const handleCreateContact = useCallback(() => {
    clearSelection();
    setFormMode('create');
    setIsFormOpen(true);
  }, [clearSelection, setFormMode, setIsFormOpen]);

  // Handle edit contact
  const handleEditContact = useCallback(() => {
    setFormMode('edit');
    setIsFormOpen(true);
  }, [setFormMode, setIsFormOpen]);

  // Handle close form
  const handleCloseForm = useCallback(() => {
    setIsFormOpen(false);
    setFormMode('create');
  }, [setIsFormOpen, setFormMode]);

  // Handle close detail panel
  const handleCloseDetail = useCallback(() => {
    clearSelection();
    setIsFormOpen(false);
  }, [clearSelection, setIsFormOpen]);

  // Handle open tag management
  const handleOpenTagManagement = useCallback(() => {
    openModal(<TagManagementModal />, { size: 'md' });
  }, [openModal]);

  // Confirmation modal
  const showConfirmation = useConfirmationModal();

  // Handle export
  const handleExport = useCallback(() => {
    showConfirmation({
      title: t('export.title'),
      description: t('export.description', { count: filteredContacts.length }),
      confirmLabel: t('export.confirmButton'),
      confirmColor: 'primary',
      onConfirm: () => {
        exportContactsToCSV(filteredContacts, 'kontakte');
      },
    });
  }, [showConfirmation, t, filteredContacts]);

  // Check if panel is open (either detail or form)
  const isPanelOpen = selectedContactId || isFormOpen;

  return (
    <div className="flex h-[calc(100vh-100px)] flex-col overflow-hidden">
      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Contact List Section - Always flex-1 to fill remaining space */}
        <div
          className={cn(
            'flex flex-1 flex-col overflow-hidden transition-all duration-300',
            isPanelOpen && 'border-r border-gray-200'
          )}
        >
          {/* Header */}
          <div className="flex-shrink-0 border-b border-gray-200 bg-gray-0 pb-5">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {t('title')}
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  {t('count', { count: filteredContacts.length })}
                </p>
              </div>
            </div>

            {/* Search and Add Button Row */}
            <div className="mt-4 flex items-center gap-3">
              <div className="flex-1">
                <Input
                  color="primary"
                  type="search"
                  placeholder={t('search.placeholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  prefix={
                    <PiMagnifyingGlass className="h-4 w-4 text-gray-400" />
                  }
                  suffix={
                    searchQuery ? (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <PiX className="h-4 w-4" />
                      </button>
                    ) : null
                  }
                  className="w-full"
                  inputClassName="bg-gray-50 border-gray-200 focus:bg-gray-0"
                />
              </div>
              {canUpdate && (
                <Button variant="outline" onClick={handleOpenTagManagement}>
                  <PiTag className="me-1.5 h-4 w-4" />
                  {t('tags.title')}
                </Button>
              )}
              <Button variant="outline" onClick={handleExport}>
                <PiArrowLineUpBold className="me-1.5 h-[17px] w-[17px]" />
                {t('export.button')}
              </Button>
              {canCreate && (
                <Button color="primary" onClick={handleCreateContact}>
                  <PiPlusBold className="me-1.5 h-4 w-4" />
                  {commonT('actions.add')}
                </Button>
              )}
            </div>
          </div>

          {/* Contact List */}
          <div className="flex-1 overflow-y-auto bg-gray-0">
            {isLoading ? (
              <div className="flex h-full items-center justify-center">
                <Loader size="lg" />
              </div>
            ) : isError ? (
              <div className="flex h-full items-center justify-center p-4">
                <div className="text-center text-red-500">
                  <p className="font-medium">{commonT('errors.loadFailed')}</p>
                  <p className="text-sm">{error?.message}</p>
                </div>
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="flex h-full items-center justify-center p-4">
                <Empty
                  text={
                    searchQuery
                      ? t('empty.noSearchResults')
                      : t('empty.noContacts')
                  }
                />
              </div>
            ) : (
              <ContactList
                contacts={filteredContacts}
                groupedContacts={groupedContacts}
                selectedId={selectedContactId}
                onSelect={setSelectedContactId}
              />
            )}
          </div>
        </div>

        {/* Right Panel - Detail or Form (Fixed width) */}
        <div
          className={cn(
            'h-full overflow-hidden bg-gray-50 transition-all duration-300',
            isPanelOpen
              ? 'w-[700px] flex-shrink-0 opacity-100'
              : 'w-0 opacity-0'
          )}
        >
          {isFormOpen ? (
            <ContactForm
              mode={formMode}
              contactId={selectedContactId}
              tags={tags || []}
              onClose={handleCloseForm}
            />
          ) : selectedContactId ? (
            <ContactDetailPanel
              contactId={selectedContactId}
              onEdit={handleEditContact}
              onClose={handleCloseDetail}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
