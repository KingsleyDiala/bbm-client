'use client';

import React, { useState, useEffect } from 'react';
import { useLanguageSwitcher } from '@/hooks/use-translation';
import { defaultLanguage, languages } from '@/lib/i18n-constants';
import cn from '@/utils/class-names';
import { Dropdown, DropdownItem } from './ui/dropdown ';
import { ActionIcon } from './ui/action-icon';

const languageLabels: Record<string, string> = {
  de: 'Deutsch',
  en: 'English',
};

const languageIcons: Record<string, React.ReactNode> = {
  de: (
    <img
      src="https://cdn-icons-png.flaticon.com/512/197/197571.png"
      alt="German"
      className="h-5 w-5"
    />
  ),
  en: (
    <img
      src="https://cdn-icons-png.flaticon.com/512/197/197374.png"
      alt="English"
      className="h-5 w-5"
    />
  ),
};

interface LanguageSwitcherProps {
  className?: string;
  initialLocale?: string; // Allow parent to pass server-detected locale
}

export default function LanguageSwitcher({
  className,
  initialLocale,
}: LanguageSwitcherProps) {
  const { currentLocale, changeLanguage } = useLanguageSwitcher();
  const [isHydrated, setIsHydrated] = useState(false);

  // Ensure hydration safety - use server-provided locale during SSR
  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Use server-provided initial locale during SSR, actual locale after hydration
  const displayLocale = isHydrated
    ? currentLocale
    : initialLocale || defaultLanguage;

  // Ensure currentLanguage is always a valid key
  const fallbackLanguage = defaultLanguage;
  const isValidLanguage = (
    lang: string | undefined
  ): lang is keyof typeof languageLabels =>
    !!lang && Object.prototype.hasOwnProperty.call(languageLabels, lang);

  const currentLanguage = isValidLanguage(displayLocale)
    ? displayLocale
    : fallbackLanguage;

  const handleLanguageChange = async (language: string) => {
    if (language === 'de' || language === 'en') {
      await changeLanguage(language);
    }
  };

  return (
    <Dropdown
      className={className}
      trigger={
        <ActionIcon
          aria-label="Language"
          variant="text"
          className="relative h-[34px] w-[34px] shadow backdrop-blur-md dark:bg-gray-100 md:h-9 md:w-9"
        >
          {isValidLanguage(currentLanguage)
            ? languageIcons[currentLanguage]
            : languageIcons[fallbackLanguage]}
        </ActionIcon>
      }
      dropdownClassName="right-0 min-w-[200px] space-y-1 p-2"
    >
      {languages.map((language) => (
        <DropdownItem key={language} activeClassName="bg-gray-100 rounded-lg">
          {({ active }) => (
            <div
              role="menuitem"
              onClick={() => handleLanguageChange(language)}
              className={cn(
                'flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm text-gray-700 transition-colors',
                active && 'bg-gray-100',
                currentLanguage === language && 'bg-primary/10 text-primary'
              )}
            >
              <span className="flex-shrink-0">{languageIcons[language]}</span>
              <span>{languageLabels[language]}</span>
            </div>
          )}
        </DropdownItem>
      ))}
    </Dropdown>
  );
}
