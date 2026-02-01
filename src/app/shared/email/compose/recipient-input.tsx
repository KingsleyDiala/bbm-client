'use client';

import { useState, useCallback, useRef, KeyboardEvent, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { PiX, PiUserCircle } from 'react-icons/pi';
import cn from '@/utils/class-names';

/**
 * Email recipient with optional name
 */
export interface EmailRecipient {
  email: string;
  name?: string;
}

/**
 * Suggested contact for autocomplete
 */
export interface SuggestedContact {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
}

interface RecipientInputProps {
  /** Current recipients */
  value: EmailRecipient[];
  /** Callback when recipients change */
  onChange: (recipients: EmailRecipient[]) => void;
  /** Label for the input */
  label?: string;
  /** Placeholder text */
  placeholder?: string;
  /** Suggested contacts for autocomplete (placeholder for future API integration) */
  suggestions?: SuggestedContact[];
  /** Loading state for suggestions */
  isLoadingSuggestions?: boolean;
  /** Error message */
  error?: string;
  /** CSS class name */
  className?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Auto focus */
  autoFocus?: boolean;
}

/**
 * Validate email format
 */
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Parse email input (handles "Name <email>" format)
 */
function parseEmailInput(input: string): EmailRecipient | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Check for "Name <email>" format
  const namedEmailMatch = trimmed.match(/^(.+?)\s*<([^>]+)>$/);
  if (namedEmailMatch) {
    const [, name, email] = namedEmailMatch;
    if (isValidEmail(email)) {
      return { email: email.trim(), name: name.trim() };
    }
    return null;
  }

  // Plain email
  if (isValidEmail(trimmed)) {
    return { email: trimmed };
  }

  return null;
}

/**
 * RecipientChip - Individual recipient tag
 */
function RecipientChip({
  recipient,
  onRemove,
  disabled,
}: {
  recipient: EmailRecipient;
  onRemove: () => void;
  disabled?: boolean;
}) {
  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0 }}
      transition={{ duration: 0.15 }}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-primary/10 py-1 pl-2.5 pr-1.5',
        'text-sm text-primary-dark',
        disabled && 'opacity-50'
      )}
    >
      <span className="max-w-[180px] truncate">
        {recipient.name || recipient.email}
      </span>
      {!disabled && (
        <button
          type="button"
          onClick={onRemove}
          className="flex h-4 w-4 items-center justify-center rounded-full bg-primary/20 transition-colors hover:bg-primary/30"
          aria-label={`Remove ${recipient.name || recipient.email}`}
        >
          <PiX className="h-3 w-3" />
        </button>
      )}
    </motion.div>
  );
}

/**
 * SuggestionItem - Individual autocomplete suggestion
 */
function SuggestionItem({
  contact,
  isHighlighted,
  onSelect,
}: {
  contact: SuggestedContact;
  isHighlighted: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'flex w-full items-center gap-3 px-3 py-2 text-left transition-colors',
        isHighlighted ? 'bg-primary/10' : 'hover:bg-gray-100'
      )}
    >
      {contact.avatarUrl ? (
        <img
          src={contact.avatarUrl}
          alt=""
          className="h-8 w-8 rounded-full object-cover"
        />
      ) : (
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200">
          <PiUserCircle className="h-5 w-5 text-gray-500" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        {contact.name && (
          <div className="truncate text-sm font-medium text-gray-900">
            {contact.name}
          </div>
        )}
        <div className="truncate text-sm text-gray-500">{contact.email}</div>
      </div>
    </button>
  );
}

/**
 * RecipientInput - Email recipient input with chip style tags
 */
export function RecipientInput({
  value,
  onChange,
  label,
  placeholder,
  suggestions = [],
  isLoadingSuggestions = false,
  error,
  className,
  disabled = false,
  autoFocus = false,
}: RecipientInputProps) {
  const t = useTranslations('email.compose');
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter suggestions based on input and exclude already added
  const filteredSuggestions = suggestions.filter((contact) => {
    const isAlreadyAdded = value.some(
      (r) => r.email.toLowerCase() === contact.email.toLowerCase()
    );
    if (isAlreadyAdded) return false;

    if (!inputValue.trim()) return true;

    const searchLower = inputValue.toLowerCase();
    return (
      contact.email.toLowerCase().includes(searchLower) ||
      (contact.name && contact.name.toLowerCase().includes(searchLower))
    );
  });

  const addRecipient = useCallback(
    (recipient: EmailRecipient) => {
      // Check for duplicates
      const isDuplicate = value.some(
        (r) => r.email.toLowerCase() === recipient.email.toLowerCase()
      );
      if (!isDuplicate) {
        onChange([...value, recipient]);
      }
      setInputValue('');
      setShowSuggestions(false);
      setHighlightedIndex(-1);
    },
    [value, onChange]
  );

  const removeRecipient = useCallback(
    (index: number) => {
      const newRecipients = [...value];
      newRecipients.splice(index, 1);
      onChange(newRecipients);
    },
    [value, onChange]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      setInputValue(newValue);
      setShowSuggestions(newValue.length > 0 || suggestions.length > 0);
      setHighlightedIndex(-1);
    },
    [suggestions.length]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      // Handle comma/semicolon/enter to add recipient
      if (
        (e.key === ',' || e.key === ';' || e.key === 'Enter') &&
        inputValue.trim()
      ) {
        e.preventDefault();

        // If suggestion is highlighted, select it
        if (highlightedIndex >= 0 && filteredSuggestions[highlightedIndex]) {
          const contact = filteredSuggestions[highlightedIndex];
          addRecipient({ email: contact.email, name: contact.name });
          return;
        }

        // Try to parse manual input
        const recipient = parseEmailInput(inputValue);
        if (recipient) {
          addRecipient(recipient);
        }
        return;
      }

      // Handle backspace to remove last recipient
      if (e.key === 'Backspace' && !inputValue && value.length > 0) {
        removeRecipient(value.length - 1);
        return;
      }

      // Handle arrow navigation in suggestions
      if (showSuggestions && filteredSuggestions.length > 0) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setHighlightedIndex((prev) =>
            prev < filteredSuggestions.length - 1 ? prev + 1 : prev
          );
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        } else if (e.key === 'Escape') {
          setShowSuggestions(false);
          setHighlightedIndex(-1);
        }
      }
    },
    [
      inputValue,
      value,
      highlightedIndex,
      filteredSuggestions,
      showSuggestions,
      addRecipient,
      removeRecipient,
    ]
  );

  const handleBlur = useCallback(() => {
    // Add recipient on blur if valid
    if (inputValue.trim()) {
      const recipient = parseEmailInput(inputValue);
      if (recipient) {
        addRecipient(recipient);
      }
    }
    // Delay hiding suggestions to allow click events
    setTimeout(() => {
      setShowSuggestions(false);
    }, 200);
  }, [inputValue, addRecipient]);

  const handleFocus = useCallback(() => {
    if (suggestions.length > 0 || inputValue.length > 0) {
      setShowSuggestions(true);
    }
  }, [suggestions.length, inputValue.length]);

  const handleContainerClick = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  // Close suggestions on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}

      <div
        onClick={handleContainerClick}
        className={cn(
          'flex min-h-[42px] flex-wrap items-center gap-1.5 rounded-lg border bg-gray-0 px-3 py-2',
          'transition-colors duration-150',
          disabled
            ? 'cursor-not-allowed border-gray-200 bg-gray-100'
            : 'cursor-text border-gray-300 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30 hover:border-gray-400',
          error &&
            'border-red-400 focus-within:border-red focus-within:ring-red/30'
        )}
      >
        <AnimatePresence mode="popLayout">
          {value.map((recipient, index) => (
            <RecipientChip
              key={recipient.email}
              recipient={recipient}
              onRemove={() => removeRecipient(index)}
              disabled={disabled}
            />
          ))}
        </AnimatePresence>

        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          onFocus={handleFocus}
          placeholder={value.length === 0 ? placeholder || t('to') : ''}
          disabled={disabled}
          autoFocus={autoFocus}
          className={cn(
            'min-w-[120px] flex-1 border-0 bg-transparent p-0 text-sm text-gray-900 outline-none',
            'placeholder:text-gray-400',
            disabled && 'cursor-not-allowed'
          )}
        />
      </div>

      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}

      {/* Suggestions dropdown */}
      <AnimatePresence>
        {showSuggestions && filteredSuggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className={cn(
              'absolute left-0 right-0 z-50 mt-1 max-h-60 overflow-auto rounded-lg border border-gray-200 bg-gray-0 shadow-lg'
            )}
          >
            {isLoadingSuggestions ? (
              <div className="px-3 py-4 text-center text-sm text-gray-500">
                Laden...
              </div>
            ) : (
              filteredSuggestions.map((contact, index) => (
                <SuggestionItem
                  key={contact.id}
                  contact={contact}
                  isHighlighted={index === highlightedIndex}
                  onSelect={() =>
                    addRecipient({ email: contact.email, name: contact.name })
                  }
                />
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default RecipientInput;
