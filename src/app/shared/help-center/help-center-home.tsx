'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { routes } from '@/config/routes';
import cn from '@/utils/class-names';
import { PiArrowRight, PiCaretDown } from 'react-icons/pi';

interface FAQ {
  q: string;
  a: string;
}

interface HelpCardProps {
  title: string;
  description: string;
  linkText: string;
  href: string;
}

function HelpCard({ title, description, linkText, href }: HelpCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        'group flex flex-col items-center rounded-lg bg-gray-0 p-8 text-center shadow-sm',
        'transition-all duration-200 hover:shadow-lg'
      )}
    >
      <h3 className="mb-2 text-xl font-bold text-gray-900">{title}</h3>
      <p className="mb-6 text-sm text-gray-500">{description}</p>
      <div className="flex items-center text-sm font-medium text-primary">
        {linkText}
        <PiArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
      </div>
    </Link>
  );
}

interface AccordionItemProps {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}

function AccordionItem({
  question,
  answer,
  isOpen,
  onToggle,
}: AccordionItemProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-0">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between p-5 text-left"
      >
        <span className="font-medium text-gray-900">{question}</span>
        <PiCaretDown
          className={cn(
            'h-5 w-5 flex-shrink-0 text-gray-400 transition-transform duration-200',
            isOpen && 'rotate-180'
          )}
        />
      </button>
      <div
        className={cn(
          'overflow-hidden transition-all duration-200',
          isOpen ? 'max-h-96' : 'max-h-0'
        )}
      >
        <p className="px-5 pb-5 text-sm leading-relaxed text-gray-600">
          {answer}
        </p>
      </div>
    </div>
  );
}

export default function HelpCenterHome() {
  const t = useTranslations('helpCenter');
  const [openItems, setOpenItems] = useState<Set<number>>(new Set());

  // Get popular FAQs from multiple categories
  const popularFaqs = useMemo(() => {
    const allFaqs: FAQ[] = [];
    const categories = [
      'gettingStarted',
      'students',
      'scheduling',
      'invoicing',
      'account',
    ];

    for (const category of categories) {
      try {
        const rawFaqs = t.raw(`questions.${category}`);
        if (Array.isArray(rawFaqs)) {
          // Take first 1-2 from each category for variety
          allFaqs.push(...(rawFaqs.slice(0, 2) as FAQ[]));
        }
      } catch {
        // Category not found, continue
      }
    }

    // Return up to 8 FAQs
    return allFaqs.slice(0, 8);
  }, [t]);

  const helpCards: HelpCardProps[] = [
    {
      title: t('home.faqCard.title'),
      description: t('home.faqCard.description'),
      linkText: t('home.faqCard.linkText'),
      href: routes.helpCenter.faqs,
    },
    {
      title: t('home.guidesCard.title'),
      description: t('home.guidesCard.description'),
      linkText: t('home.guidesCard.linkText'),
      href: routes.helpCenter.guides,
    },
    {
      title: t('home.supportCard.title'),
      description: t('home.supportCard.description'),
      linkText: t('home.supportCard.linkText'),
      href: routes.helpCenter.support,
    },
  ];

  const handleToggleItem = (index: number) => {
    setOpenItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  return (
    <div className="-mx-4 -mt-4 sm:-mx-6 lg:-mx-8">
      {/* Hero Section with Dark Background */}
      <div className="relative overflow-hidden bg-gray-900 px-4 pb-32 pt-16 sm:px-6 lg:px-8">
        {/* Decorative curved lines */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <svg
            className="absolute -right-1/4 -top-1/4 h-[150%] w-[150%] opacity-10"
            viewBox="0 0 800 800"
            fill="none"
          >
            <circle
              cx="400"
              cy="400"
              r="300"
              stroke="currentColor"
              strokeWidth="1"
              className="text-gray-0"
            />
            <circle
              cx="400"
              cy="400"
              r="350"
              stroke="currentColor"
              strokeWidth="1"
              className="text-gray-0"
            />
            <circle
              cx="400"
              cy="400"
              r="400"
              stroke="currentColor"
              strokeWidth="1"
              className="text-gray-0"
            />
          </svg>
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-400">
            {t('home.label')}
          </p>
          <h1 className="mb-4 text-3xl font-bold text-gray-0 sm:text-4xl lg:text-5xl">
            {t('home.title')}
          </h1>
          <p className="mx-auto max-w-2xl text-gray-400">
            {t('home.subtitle')}
          </p>
        </div>
      </div>

      {/* Cards Section - Overlapping the hero */}
      <div className="relative z-10 -mt-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {helpCards.map((card) => (
              <HelpCard key={card.href} {...card} />
            ))}
          </div>
        </div>
      </div>

      {/* Popular FAQs Section */}
      {popularFaqs.length > 0 && (
        <div className="mx-auto max-w-3xl px-4 pb-16 pt-16 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="mb-2 text-2xl font-bold text-gray-900">
              {t('home.popularFaqs.title')}
            </h2>
            <p className="text-gray-500">{t('home.popularFaqs.subtitle')}</p>
          </div>

          <div className="space-y-4">
            {popularFaqs.map((faq, index) => (
              <AccordionItem
                key={index}
                question={faq.q}
                answer={faq.a}
                isOpen={openItems.has(index)}
                onToggle={() => handleToggleItem(index)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
