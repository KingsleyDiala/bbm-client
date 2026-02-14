'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import cn from '@/utils/class-names';
import { Input } from 'rizzui';
import {
  PiMagnifyingGlass,
  PiCaretDown,
  PiRocket,
  PiUsers,
  PiChalkboardTeacher,
  PiCalendar,
  PiReceipt,
  PiCurrencyCircleDollar,
  PiFileText,
  PiExam,
  PiCar,
  PiGear,
  PiUser,
} from 'react-icons/pi';

interface FAQ {
  q: string;
  a: string;
}

interface CategoryConfig {
  key: string;
  icon: React.ReactNode;
  color: string;
}

const categoryIcons: CategoryConfig[] = [
  {
    key: 'gettingStarted',
    icon: <PiRocket className="h-5 w-5" />,
    color: 'text-blue-600',
  },
  {
    key: 'students',
    icon: <PiUsers className="h-5 w-5" />,
    color: 'text-green-600',
  },
  {
    key: 'instructors',
    icon: <PiChalkboardTeacher className="h-5 w-5" />,
    color: 'text-purple-600',
  },
  {
    key: 'scheduling',
    icon: <PiCalendar className="h-5 w-5" />,
    color: 'text-orange-600',
  },
  {
    key: 'invoicing',
    icon: <PiReceipt className="h-5 w-5" />,
    color: 'text-red-600',
  },
  {
    key: 'finsuite',
    icon: <PiCurrencyCircleDollar className="h-5 w-5" />,
    color: 'text-emerald-600',
  },
  {
    key: 'documents',
    icon: <PiFileText className="h-5 w-5" />,
    color: 'text-sky-600',
  },
  {
    key: 'exams',
    icon: <PiExam className="h-5 w-5" />,
    color: 'text-amber-600',
  },
  {
    key: 'vehicles',
    icon: <PiCar className="h-5 w-5" />,
    color: 'text-teal-600',
  },
  {
    key: 'settings',
    icon: <PiGear className="h-5 w-5" />,
    color: 'text-gray-600',
  },
  {
    key: 'account',
    icon: <PiUser className="h-5 w-5" />,
    color: 'text-indigo-600',
  },
];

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
    <div className="border-b border-gray-200 last:border-b-0">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between py-4 text-left transition-colors hover:text-primary"
      >
        <span className="pr-4 font-medium text-gray-900">{question}</span>
        <PiCaretDown
          className={cn(
            'h-5 w-5 flex-shrink-0 text-gray-500 transition-transform duration-200',
            isOpen && 'rotate-180'
          )}
        />
      </button>
      <div
        className={cn(
          'overflow-hidden transition-all duration-200',
          isOpen ? 'max-h-96 pb-4' : 'max-h-0'
        )}
      >
        <p className="text-sm leading-relaxed text-gray-600">{answer}</p>
      </div>
    </div>
  );
}

interface CategorySectionProps {
  categoryKey: string;
  categoryName: string;
  faqs: FAQ[];
  icon: React.ReactNode;
  iconColor: string;
  openItems: Set<string>;
  onToggleItem: (itemKey: string) => void;
}

function CategorySection({
  categoryKey,
  categoryName,
  faqs,
  icon,
  iconColor,
  openItems,
  onToggleItem,
}: CategorySectionProps) {
  if (faqs.length === 0) return null;

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-0">
      <div className="flex items-center gap-3 border-b border-gray-200 p-4">
        <div className={cn('flex-shrink-0', iconColor)}>{icon}</div>
        <h3 className="font-semibold text-gray-900">{categoryName}</h3>
        <span className="ml-auto rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
          {faqs.length}
        </span>
      </div>
      <div className="px-4">
        {faqs.map((faq, index) => {
          const itemKey = `${categoryKey}-${index}`;
          return (
            <AccordionItem
              key={itemKey}
              question={faq.q}
              answer={faq.a}
              isOpen={openItems.has(itemKey)}
              onToggle={() => onToggleItem(itemKey)}
            />
          );
        })}
      </div>
    </div>
  );
}

export default function HelpCenterFaqs() {
  const t = useTranslations('helpCenter');
  const [searchQuery, setSearchQuery] = useState('');
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());

  const pageHeader = {
    title: t('faqs.title'),
    breadcrumb: [
      { href: '/', name: 'Dashboard' },
      { href: routes.helpCenter.index, name: t('breadcrumbs.helpCenter') },
      { name: t('breadcrumbs.faqs') },
    ],
  };

  // Get all FAQs from translations
  const allCategories = useMemo(() => {
    return categoryIcons.map((config) => {
      let faqs: FAQ[] = [];
      try {
        const rawFaqs = t.raw(`questions.${config.key}`);
        // Ensure we have an array, not a string (fallback key)
        if (Array.isArray(rawFaqs)) {
          faqs = rawFaqs as FAQ[];
        }
      } catch {
        // Translation not found, use empty array
        faqs = [];
      }
      return {
        ...config,
        name: t(`faqs.categories.${config.key}`),
        faqs,
      };
    });
  }, [t]);

  // Filter FAQs based on search query
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return allCategories;

    const query = searchQuery.toLowerCase();
    return allCategories.map((category) => ({
      ...category,
      faqs: category.faqs.filter(
        (faq) =>
          faq.q.toLowerCase().includes(query) ||
          faq.a.toLowerCase().includes(query)
      ),
    }));
  }, [allCategories, searchQuery]);

  const hasResults = filteredCategories.some((cat) => cat.faqs.length > 0);

  const handleToggleItem = (itemKey: string) => {
    setOpenItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(itemKey)) {
        newSet.delete(itemKey);
      } else {
        newSet.add(itemKey);
      }
      return newSet;
    });
  };

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />

      <div className="mt-6">
        {/* Search */}
        <div className="mb-8">
          <p className="mb-4 text-gray-600">{t('faqs.subtitle')}</p>
          <Input
            prefix={<PiMagnifyingGlass className="h-5 w-5 text-gray-400" />}
            placeholder={t('searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-md"
          />
        </div>

        {/* FAQ Categories */}
        {hasResults ? (
          <div className="grid gap-6">
            {filteredCategories.map((category) => (
              <CategorySection
                key={category.key}
                categoryKey={category.key}
                categoryName={category.name}
                faqs={category.faqs}
                icon={category.icon}
                iconColor={category.color}
                openItems={openItems}
                onToggleItem={handleToggleItem}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center">
            <p className="text-gray-600">{t('faqs.noResults')}</p>
          </div>
        )}
      </div>
    </>
  );
}
