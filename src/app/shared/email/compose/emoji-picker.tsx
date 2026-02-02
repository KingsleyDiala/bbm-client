'use client';

import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { PiSmiley, PiMagnifyingGlass, PiX } from 'react-icons/pi';
import cn from '@/utils/class-names';
import { Popover } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';

interface EmojiPickerProps {
  /** Callback when emoji is selected */
  onSelect: (emoji: string) => void;
  /** Disabled state */
  disabled?: boolean;
  /** CSS class name */
  className?: string;
  /** Button size */
  size?: 'sm' | 'md' | 'lg';
  /** Show as icon only */
  iconOnly?: boolean;
}

interface EmojiCategory {
  id: string;
  name: string;
  icon: string;
  emojis: string[];
}

/**
 * Common emoji categories with popular emojis
 */
const EMOJI_CATEGORIES: EmojiCategory[] = [
  {
    id: 'smileys',
    name: 'Smileys',
    icon: '😀',
    emojis: [
      '😀',
      '😃',
      '😄',
      '😁',
      '😅',
      '😂',
      '🤣',
      '😊',
      '😇',
      '🙂',
      '🙃',
      '😉',
      '😌',
      '😍',
      '🥰',
      '😘',
      '😗',
      '😙',
      '😚',
      '😋',
      '😛',
      '😜',
      '🤪',
      '😝',
      '🤑',
      '🤗',
      '🤭',
      '🤫',
      '🤔',
      '🤐',
      '🤨',
      '😐',
      '😑',
      '😶',
      '😏',
      '😒',
      '🙄',
      '😬',
      '🤥',
      '😌',
      '😔',
      '😪',
      '🤤',
      '😴',
      '😷',
      '🤒',
      '🤕',
      '🤢',
      '🤮',
      '🤧',
      '🥵',
      '🥶',
      '🥴',
      '😵',
      '🤯',
      '🤠',
      '🥳',
      '😎',
      '🤓',
      '🧐',
    ],
  },
  {
    id: 'gestures',
    name: 'Gesten',
    icon: '👍',
    emojis: [
      '👍',
      '👎',
      '👌',
      '🤌',
      '🤏',
      '✌️',
      '🤞',
      '🤟',
      '🤘',
      '🤙',
      '👈',
      '👉',
      '👆',
      '👇',
      '☝️',
      '👋',
      '🤚',
      '🖐️',
      '✋',
      '🖖',
      '👏',
      '🙌',
      '🤲',
      '🤝',
      '🙏',
      '✍️',
      '💪',
      '🦾',
      '🦿',
      '🦵',
      '🦶',
      '👂',
      '🦻',
      '👃',
      '👀',
      '👁️',
    ],
  },
  {
    id: 'hearts',
    name: 'Herzen',
    icon: '❤️',
    emojis: [
      '❤️',
      '🧡',
      '💛',
      '💚',
      '💙',
      '💜',
      '🖤',
      '🤍',
      '🤎',
      '💔',
      '❣️',
      '💕',
      '💞',
      '💓',
      '💗',
      '💖',
      '💘',
      '💝',
      '💟',
      '♥️',
      '💌',
      '💋',
      '👄',
      '💄',
    ],
  },
  {
    id: 'objects',
    name: 'Objekte',
    icon: '📧',
    emojis: [
      '📧',
      '📨',
      '📩',
      '📤',
      '📥',
      '📦',
      '📫',
      '📪',
      '📬',
      '📭',
      '📮',
      '📝',
      '💼',
      '📁',
      '📂',
      '📅',
      '📆',
      '📇',
      '📈',
      '📉',
      '📊',
      '📋',
      '📌',
      '📍',
      '📎',
      '🖇️',
      '📏',
      '📐',
      '✂️',
      '🖊️',
      '🖋️',
      '✒️',
      '📝',
      '✏️',
      '🔍',
      '🔎',
      '🔒',
      '🔓',
      '🔑',
      '🔐',
      '💡',
      '🔔',
      '🔕',
      '📣',
      '📢',
      '⏰',
      '⏱️',
      '⏲️',
    ],
  },
  {
    id: 'symbols',
    name: 'Symbole',
    icon: '✅',
    emojis: [
      '✅',
      '❌',
      '❓',
      '❔',
      '❗',
      '❕',
      '⭕',
      '🔴',
      '🟠',
      '🟡',
      '🟢',
      '🔵',
      '🟣',
      '⚫',
      '⚪',
      '🟤',
      '▪️',
      '▫️',
      '◾',
      '◽',
      '◼️',
      '◻️',
      '⬛',
      '⬜',
      '🔶',
      '🔷',
      '🔸',
      '🔹',
      '🔺',
      '🔻',
      '💠',
      '🔘',
      '🔳',
      '🔲',
      '⏩',
      '⏪',
      '🔀',
      '🔁',
      '🔂',
      '⏯️',
      '⏭️',
      '⏮️',
      '⏸️',
      '⏹️',
      '⏺️',
      '🔃',
      '🔄',
      '🎵',
    ],
  },
  {
    id: 'nature',
    name: 'Natur',
    icon: '🌿',
    emojis: [
      '🌿',
      '🍀',
      '🌱',
      '🌲',
      '🌳',
      '🌴',
      '🌵',
      '🌾',
      '🌻',
      '🌼',
      '🌸',
      '💐',
      '🌹',
      '🥀',
      '🌺',
      '🌷',
      '🌈',
      '⭐',
      '🌟',
      '💫',
      '✨',
      '☀️',
      '🌤️',
      '⛅',
      '🌥️',
      '☁️',
      '🌦️',
      '🌧️',
      '⛈️',
      '🌩️',
      '🌨️',
      '❄️',
      '🔥',
      '💧',
      '🌊',
      '💨',
    ],
  },
  {
    id: 'food',
    name: 'Essen',
    icon: '☕',
    emojis: [
      '☕',
      '🍵',
      '🧃',
      '🥤',
      '🍶',
      '🍺',
      '🍻',
      '🥂',
      '🍷',
      '🥃',
      '🍸',
      '🍹',
      '🧊',
      '🍦',
      '🍧',
      '🧁',
      '🍰',
      '🎂',
      '🍮',
      '🍭',
      '🍬',
      '🍫',
      '🍿',
      '🧇',
      '🥐',
      '🥖',
      '🥨',
      '🧀',
      '🥚',
      '🍳',
      '🥓',
      '🥩',
      '🍗',
      '🍖',
      '🌭',
      '🍔',
    ],
  },
  {
    id: 'celebration',
    name: 'Feier',
    icon: '🎉',
    emojis: [
      '🎉',
      '🎊',
      '🎈',
      '🎁',
      '🎀',
      '🎂',
      '🎄',
      '🎃',
      '🎗️',
      '🎟️',
      '🎫',
      '🏆',
      '🥇',
      '🥈',
      '🥉',
      '🏅',
      '🎖️',
      '📯',
      '🎺',
      '🎸',
      '🎷',
      '🥁',
      '🎹',
      '🎵',
      '🎶',
      '🎤',
      '🎧',
      '🎬',
      '🎭',
      '🎨',
      '🎪',
      '🤹',
      '🎰',
      '🃏',
      '♠️',
      '♣️',
    ],
  },
];

/**
 * Recently used emojis (stored in localStorage)
 */
function getRecentEmojis(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem('recentEmojis');
    return stored ? (JSON.parse(stored) as string[]) : [];
  } catch {
    return [];
  }
}

function saveRecentEmoji(emoji: string) {
  if (typeof window === 'undefined') return;
  try {
    const recent = getRecentEmojis();
    // Remove if exists, add to front, limit to 24
    const filtered = recent.filter((e) => e !== emoji);
    const updated = [emoji, ...filtered].slice(0, 24);
    localStorage.setItem('recentEmojis', JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Emoji picker content
 */
function EmojiPickerContent({
  onSelect,
}: {
  onSelect: (emoji: string) => void;
}) {
  const t = useTranslations('email.compose');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('smileys');
  const [recentEmojis, setRecentEmojis] = useState<string[]>([]);
  const contentRef = useRef<HTMLDivElement>(null);
  const categoryRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Load recent emojis on mount
  useEffect(() => {
    setRecentEmojis(getRecentEmojis());
  }, []);

  const handleEmojiClick = useCallback(
    (emoji: string) => {
      saveRecentEmoji(emoji);
      setRecentEmojis((prev) => {
        const filtered = prev.filter((e) => e !== emoji);
        return [emoji, ...filtered].slice(0, 24);
      });
      onSelect(emoji);
    },
    [onSelect]
  );

  const handleCategoryClick = useCallback((categoryId: string) => {
    setActiveCategory(categoryId);
    const categoryEl = categoryRefs.current[categoryId];
    if (categoryEl && contentRef.current) {
      contentRef.current.scrollTo({
        top: categoryEl.offsetTop - 8,
        behavior: 'smooth',
      });
    }
  }, []);

  // Filter emojis by search query
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) {
      return EMOJI_CATEGORIES;
    }

    const query = searchQuery.toLowerCase();
    return EMOJI_CATEGORIES.map((cat) => ({
      ...cat,
      emojis: cat.emojis.filter(() => {
        // Simple search - would need emoji names for better search
        return cat.name.toLowerCase().includes(query);
      }),
    })).filter((cat) => cat.emojis.length > 0);
  }, [searchQuery]);

  return (
    <div className="w-80">
      {/* Search */}
      <div className="relative mb-2">
        <PiMagnifyingGlass className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t('emojiPicker.searchPlaceholder')}
          className={cn(
            'w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-8 text-sm',
            'focus:border-primary focus:bg-gray-0 focus:outline-none focus:ring-1 focus:ring-primary/30'
          )}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
          >
            <PiX className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Category tabs */}
      <div className="mb-2 flex gap-1 overflow-x-auto border-b border-gray-200 pb-2">
        {EMOJI_CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => handleCategoryClick(category.id)}
            className={cn(
              'flex-shrink-0 rounded-md px-2 py-1.5 text-lg transition-colors',
              activeCategory === category.id
                ? 'bg-primary/10'
                : 'hover:bg-gray-100'
            )}
            title={category.name}
          >
            {category.icon}
          </button>
        ))}
      </div>

      {/* Emoji grid */}
      <div ref={contentRef} className="max-h-64 overflow-y-auto">
        {/* Recent emojis */}
        {recentEmojis.length > 0 && !searchQuery && (
          <div
            ref={(el) => {
              categoryRefs.current['recent'] = el;
            }}
            className="mb-3"
          >
            <div className="mb-1.5 text-xs font-medium text-gray-500">
              {t('emojiPicker.recentlyUsed')}
            </div>
            <div className="grid grid-cols-8 gap-0.5">
              {recentEmojis.map((emoji, index) => (
                <button
                  key={`recent-${index}`}
                  type="button"
                  onClick={() => handleEmojiClick(emoji)}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-xl transition-colors hover:bg-gray-100"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Categories */}
        {filteredCategories.map((cat: EmojiCategory) => (
          <div
            key={cat.id}
            ref={(el) => {
              categoryRefs.current[cat.id] = el;
            }}
            className="mb-3"
          >
            <div className="mb-1.5 text-xs font-medium text-gray-500">
              {t(`emojiPicker.categories.${cat.id}`)}
            </div>
            <div className="grid grid-cols-8 gap-0.5">
              {cat.emojis.map((emo: string, idx: number) => (
                <button
                  key={`${cat.id}-${idx}`}
                  type="button"
                  onClick={() => handleEmojiClick(emo)}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-xl transition-colors hover:bg-gray-100"
                >
                  {emo}
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* No results */}
        {filteredCategories.length === 0 && (
          <div className="py-8 text-center text-sm text-gray-500">
            {t('emojiPicker.noEmojisFound')}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * EmojiPicker - Emoji picker popup for composing emails
 */
export function EmojiPicker({
  onSelect,
  disabled = false,
  className,
  size = 'sm',
  iconOnly = false,
}: EmojiPickerProps) {
  const t = useTranslations('email.compose');
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = useCallback(
    (emoji: string) => {
      onSelect(emoji);
      // Don't close on select - allow multiple selections
    },
    [onSelect]
  );

  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  };

  // Map size for Button component
  const buttonSize = size === 'md' ? 'sm' : size;

  return (
    <div className={cn('relative', className)}>
      <Popover
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        placement="top-start"
        content={() => <EmojiPickerContent onSelect={handleSelect} />}
        className="z-50 p-4"
      >
        {iconOnly ? (
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            disabled={disabled}
            className={cn(
              'flex items-center justify-center rounded-md p-1.5 text-gray-500 transition-colors',
              'hover:bg-gray-100 hover:text-gray-700',
              disabled && 'cursor-not-allowed opacity-50'
            )}
            title={t('insertEmoji')}
          >
            <PiSmiley className={sizeClasses[size]} />
          </button>
        ) : (
          <Button
            variant="outline"
            size={buttonSize}
            onClick={() => setIsOpen(!isOpen)}
            disabled={disabled}
            className="gap-1.5"
          >
            <PiSmiley className={sizeClasses[size]} />
            <span>{t('insertEmoji')}</span>
          </Button>
        )}
      </Popover>
    </div>
  );
}

export default EmojiPicker;
