'use client';

import React from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useTranslation } from 'react-i18next';
import { defaultLanguage, languages } from '@/lib/i18n';
import cn from '@/utils/class-names';
import DropdownMenuComponent from './ui/dropdown-menu';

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
}

export default function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { i18n } = useTranslation();
  const [selectedLanguage, setSelectedLanguage] = useLocalStorage<string>(
    'i18nextLng',
    i18n.language
  );
  // Ensure currentLanguage is always a valid key
  const fallbackLanguage = defaultLanguage;
  const isValidLanguage = (
    lang: string | undefined
  ): lang is keyof typeof languageLabels =>
    !!lang && Object.prototype.hasOwnProperty.call(languageLabels, lang);
  const currentLanguage = isValidLanguage(selectedLanguage)
    ? selectedLanguage
    : isValidLanguage(i18n.language)
    ? i18n.language
    : fallbackLanguage;

  const handleLanguageChange = (language: string) => {
    setSelectedLanguage(language);
    i18n.changeLanguage(language);
    // useLocalStorage automatically persists
  };

  return (
    <DropdownMenuComponent
      className={cn('min-w-[160px]', className)}
      button={
        <div
          aria-label="Language"
          className={cn(
            'relative flex h-[34px] w-[34px] items-center justify-center shadow backdrop-blur-md dark:bg-gray-50 md:h-9 md:w-9'
          )}
        >
          <span className="">
            {isValidLanguage(currentLanguage)
              ? languageIcons[currentLanguage]
              : languageIcons[fallbackLanguage]}
          </span>
        </div>
      }
      selectedKeys={[
        isValidLanguage(currentLanguage)
          ? languageLabels[currentLanguage]
          : languageLabels[fallbackLanguage],
      ]}
      selectionMode="single"
      section={[
        {
          dropdownItems: languages.map((language) => ({
            title: languageLabels[language],
            startContent: (
              <span className="pointer-events-none flex-shrink-0 ">
                {languageIcons[language]}
              </span>
            ),
            onClick: () => {
              handleLanguageChange(language);
            },
          })),
        },
      ]}
    />
  );
}
