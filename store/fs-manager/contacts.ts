import { create } from 'zustand';
import type {
  TContact,
  TContactListItem,
  TContactTag,
  TContactFilters,
} from '@/data/api/helper/fahrschule/contact';

export interface ContactStateType {
  // List state
  contacts: TContactListItem[];
  tags: TContactTag[];
  isLoading: boolean;
  error: string | null;

  // Selection state
  selectedContactId: string | null;
  selectedContact: TContact | null;

  // Filters
  filters: TContactFilters;
  searchQuery: string;
  activeLetter: string | null;

  // UI State
  isDetailOpen: boolean;
  isFormOpen: boolean;
  isTagManagementOpen: boolean;
  formMode: 'create' | 'edit';

  // Actions
  setContacts: (contacts: TContactListItem[]) => void;
  setTags: (tags: TContactTag[]) => void;
  setIsLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;

  setSelectedContactId: (id: string | null) => void;
  setSelectedContact: (contact: TContact | null) => void;
  clearSelection: () => void;

  setFilters: (filters: Partial<TContactFilters>) => void;
  resetFilters: () => void;
  setSearchQuery: (query: string) => void;
  setActiveLetter: (letter: string | null) => void;

  setIsDetailOpen: (open: boolean) => void;
  setIsFormOpen: (open: boolean) => void;
  setIsTagManagementOpen: (open: boolean) => void;
  setFormMode: (mode: 'create' | 'edit') => void;

  // Computed getters
  getContact: (id: string) => TContactListItem | undefined;
  getTag: (id: string) => TContactTag | undefined;

  // List operations
  addContact: (contact: TContactListItem) => void;
  updateContact: (contact: TContactListItem) => void;
  removeContact: (id: string) => void;
  removeContacts: (ids: string[]) => void;

  addTag: (tag: TContactTag) => void;
  updateTag: (tag: TContactTag) => void;
  removeTag: (id: string) => void;
}

const defaultFilters: TContactFilters = {
  search: undefined,
  is_favorite: undefined,
  tag_ids: undefined,
  branch_id: undefined,
  has_entity_link: undefined,
  entity_type: undefined,
  letter: undefined,
  include_archived: false,
};

const useContactStore = create<ContactStateType>((set, get) => ({
  // Initial state
  contacts: [],
  tags: [],
  isLoading: false,
  error: null,

  selectedContactId: null,
  selectedContact: null,

  filters: defaultFilters,
  searchQuery: '',
  activeLetter: null,

  isDetailOpen: false,
  isFormOpen: false,
  isTagManagementOpen: false,
  formMode: 'create',

  // Setters
  setContacts: (contacts) => set({ contacts }),
  setTags: (tags) => set({ tags }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),

  setSelectedContactId: (id) =>
    set({ selectedContactId: id, isDetailOpen: !!id }),
  setSelectedContact: (contact) => set({ selectedContact: contact }),
  clearSelection: () =>
    set({
      selectedContactId: null,
      selectedContact: null,
      isDetailOpen: false,
    }),

  setFilters: (newFilters) =>
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    })),
  resetFilters: () =>
    set({ filters: defaultFilters, searchQuery: '', activeLetter: null }),
  setSearchQuery: (query) =>
    set((state) => ({
      searchQuery: query,
      filters: { ...state.filters, search: query || undefined },
    })),
  setActiveLetter: (letter) =>
    set((state) => ({
      activeLetter: letter,
      filters: { ...state.filters, letter: letter || undefined },
    })),

  setIsDetailOpen: (open) =>
    set({
      isDetailOpen: open,
      ...(open ? {} : { selectedContactId: null, selectedContact: null }),
    }),
  setIsFormOpen: (open) => set({ isFormOpen: open }),
  setIsTagManagementOpen: (open) => set({ isTagManagementOpen: open }),
  setFormMode: (mode) => set({ formMode: mode }),

  // Getters
  getContact: (id) => get().contacts.find((c) => c.id === id),
  getTag: (id) => get().tags.find((t) => t.id === id),

  // List operations
  addContact: (contact) =>
    set((state) => ({
      contacts: [contact, ...state.contacts],
    })),
  updateContact: (contact) =>
    set((state) => ({
      contacts: state.contacts.map((c) => (c.id === contact.id ? contact : c)),
      selectedContact:
        state.selectedContact?.id === contact.id
          ? { ...state.selectedContact, ...contact }
          : state.selectedContact,
    })),
  removeContact: (id) =>
    set((state) => ({
      contacts: state.contacts.filter((c) => c.id !== id),
      selectedContactId:
        state.selectedContactId === id ? null : state.selectedContactId,
      selectedContact:
        state.selectedContact?.id === id ? null : state.selectedContact,
      isDetailOpen: state.selectedContactId === id ? false : state.isDetailOpen,
    })),
  removeContacts: (ids) =>
    set((state) => ({
      contacts: state.contacts.filter((c) => !ids.includes(c.id)),
      selectedContactId:
        state.selectedContactId && ids.includes(state.selectedContactId)
          ? null
          : state.selectedContactId,
      selectedContact:
        state.selectedContact && ids.includes(state.selectedContact.id)
          ? null
          : state.selectedContact,
      isDetailOpen:
        state.selectedContactId && ids.includes(state.selectedContactId)
          ? false
          : state.isDetailOpen,
    })),

  addTag: (tag) =>
    set((state) => ({
      tags: [...state.tags, tag],
    })),
  updateTag: (tag) =>
    set((state) => ({
      tags: state.tags.map((t) => (t.id === tag.id ? tag : t)),
    })),
  removeTag: (id) =>
    set((state) => ({
      tags: state.tags.filter((t) => t.id !== id),
    })),
}));

export default useContactStore;
