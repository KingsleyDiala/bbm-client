'use client';

import { Fragment, useEffect, useRef, useState, useMemo } from 'react';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Title } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import { Empty, SearchNotFoundIcon } from '@/components/ui/empty';
import {
  PiFileTextDuotone,
  PiMagnifyingGlassBold,
  PiXBold,
} from 'react-icons/pi';
import cn from '@/utils/class-names';
import { useSearchLinks } from '@/hooks/use-search-links';
import { useNavigationTranslation } from '@/hooks/use-translation';

export default function SearchList({ onClose }: { onClose?: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [searchText, setSearchText] = useState('');
  const { t } = useNavigationTranslation();

  // Get search links with i18n and permission filtering
  const searchLinks = useSearchLinks();

  // Filter links based on search text
  const filteredLinks = useMemo(() => {
    if (!searchText || searchText.length === 0) {
      return searchLinks;
    }

    const normalizedSearch = searchText.toLowerCase().trim();

    // First filter items that match
    const matchingItems = searchLinks.filter((item) => {
      // Check display name
      if (item.name.toLowerCase().includes(normalizedSearch)) {
        return true;
      }

      // Check aliases
      if (item.aliases?.some((alias) => alias.toLowerCase().includes(normalizedSearch))) {
        return true;
      }

      return false;
    });

    // Now we need to handle section labels
    // Only include section labels if they have matching items after them
    const result: typeof searchLinks = [];
    let currentLabel: (typeof searchLinks)[0] | null = null;
    let hasItemsAfterLabel = false;

    for (const item of matchingItems) {
      // Section labels don't have href
      if (!item.href) {
        // If we had a previous label with items, add it
        if (currentLabel && hasItemsAfterLabel) {
          result.push(currentLabel);
        }
        currentLabel = item;
        hasItemsAfterLabel = false;
      } else {
        // This is a regular item
        if (currentLabel && !hasItemsAfterLabel) {
          result.push(currentLabel);
          hasItemsAfterLabel = true;
        }
        result.push(item);
      }
    }

    return result;
  }, [searchLinks, searchText]);

  useEffect(() => {
    if (inputRef?.current) {
      inputRef.current.focus();
    }
    return () => {
      // Cleanup ref on unmount
    };
  }, []);

  return (
    <>
      <div className="flex items-center px-5 py-4">
        <Input
          variant="flat"
          value={searchText}
          ref={inputRef}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder={t('search.placeholder')}
          className="flex-1"
          prefix={
            <PiMagnifyingGlassBold className="h-[18px] w-[18px] text-gray-600" />
          }
          suffix={
            searchText && (
              <Button
                size="sm"
                variant="text"
                className="h-auto w-auto px-0"
                onClick={(e) => {
                  e.preventDefault();
                  setSearchText('');
                }}
              >
                {t('search.clear')}
              </Button>
            )
          }
        />
        <ActionIcon
          variant="text"
          size="sm"
          className="ms-3 text-gray-500 hover:text-gray-700"
          onClick={onClose}
        >
          <PiXBold className="h-5 w-5" />
        </ActionIcon>
      </div>

      <div className="custom-scrollbar max-h-[60vh] overflow-y-auto border-t border-gray-300 px-2 py-4">
        <>
          {filteredLinks.length === 0 ? (
            <Empty
              className="scale-75"
              image={<SearchNotFoundIcon />}
              text={t('search.noResults')}
              textClassName="text-xl"
            />
          ) : (
            <Title
              as="h6"
              className="mb-5 px-3 font-semibold dark:text-gray-700"
            >
              {t('search.quickLinks')}
            </Title>
          )}
        </>

        {filteredLinks.map((item, index) => {
          return (
            <Fragment key={item.name + '-' + index}>
              {item?.href ? (
                <Link
                  href={item.href}
                  onClick={onClose}
                  className="relative my-0.5 flex items-center rounded-lg px-3 py-2 text-sm hover:bg-gray-100 focus:outline-none focus-visible:bg-gray-100 hover:bg-gray-0/50 hover:backdrop-blur-lg"
                >
                  <span className="inline-flex items-center justify-center rounded-md border border-gray-300 p-2 text-gray-500">
                    <PiFileTextDuotone className="h-5 w-5" />
                  </span>

                  <span className="ms-3 grid gap-0.5">
                    <span className="font-medium capitalize text-gray-900 dark:text-gray-700">
                      {item.name}
                    </span>
                    <span className="text-gray-500">
                      {item.href}
                    </span>
                  </span>
                </Link>
              ) : (
                <Title
                  as="h6"
                  className={cn(
                    'mb-1 px-3 text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-500',
                    index !== 0 && 'mt-6 4xl:mt-7'
                  )}
                >
                  {item.name}
                </Title>
              )}
            </Fragment>
          );
        })}
      </div>
    </>
  );
}
