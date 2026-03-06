'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PiCaretLeftBold,
  PiCaretRightBold,
  PiListBold,
  PiSquaresFourBold,
} from 'react-icons/pi';
import { Title, Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@heroui/react';
import cn from '@/utils/class-names';
import { TPermissionGroup } from '@/data/api/helper/roles';
import { LOCAL_STORAGE_KEYS } from '@/config/local-storage';

type ViewMode = 'tabs' | 'list';

interface PermissionSelectorProps {
  permissionGroups: TPermissionGroup[];
  selectedPermissions: string[];
  onChange: (permissionIds: string[]) => void;
  readOnly?: boolean;
  error?: string;
}

// Hook to persist view mode in localStorage
function useViewMode(): [ViewMode, (mode: ViewMode) => void] {
  const [viewMode, setViewModeState] = useState<ViewMode>('tabs');

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(
      LOCAL_STORAGE_KEYS.PERMISSION_SELECTOR_VIEW_MODE
    );
    if (stored === 'tabs' || stored === 'list') {
      setViewModeState(stored);
    }
  }, []);

  const setViewMode = useCallback((mode: ViewMode) => {
    setViewModeState(mode);
    localStorage.setItem(
      LOCAL_STORAGE_KEYS.PERMISSION_SELECTOR_VIEW_MODE,
      mode
    );
  }, []);

  return [viewMode, setViewMode];
}

// Permission card component for reuse in both views
// Using regular div instead of motion.div to prevent scroll reset on selection
function PermissionCard({
  permission,
  isSelected,
  readOnly,
  onToggle,
  t,
}: {
  permission: { id: string; name: string; description?: string | null };
  isSelected: boolean;
  readOnly: boolean;
  onToggle: () => void;
  t: ReturnType<typeof useTranslations<'roles'>>;
}) {
  return (
    <div
      role="checkbox"
      aria-checked={isSelected}
      tabIndex={readOnly ? -1 : 0}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle();
        }
      }}
      className={cn(
        'group flex items-start gap-3 rounded-lg border-2 bg-gray-0 p-3 transition-all duration-150 ease-out',
        isSelected
          ? 'border-primary bg-primary/5 shadow-sm'
          : 'border-gray-200 hover:border-primary/50 hover:shadow-sm',
        !readOnly && 'cursor-pointer',
        readOnly && 'cursor-default'
      )}
    >
      {/* Custom Radio-style Checkbox */}
      <div
        className={cn(
          'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-150',
          isSelected
            ? 'border-primary bg-primary'
            : 'border-gray-300 bg-gray-0',
          !readOnly && !isSelected && 'group-hover:border-primary/50'
        )}
      >
        <div
          className={cn(
            'h-2 w-2 rounded-full bg-gray-0 transition-transform duration-150',
            isSelected ? 'scale-100' : 'scale-0'
          )}
        />
      </div>
      <div className="flex-1 overflow-hidden">
        <Text className="text-sm font-medium text-gray-900">
          {t(`permissionNames.${permission.name}` as any, {
            defaultValue: permission.name
              .replace(/_/g, ' ')
              .toLowerCase()
              .replace(/\b\w/g, (l) => l.toUpperCase()),
          })}
        </Text>
        <Text className="mt-0.5 line-clamp-2 text-xs text-gray-500">
          {t(`permissionDescriptions.${permission.name}` as any, {
            defaultValue:
              permission.description || permission.name.replace(/_/g, ' '),
          })}
        </Text>
      </div>
    </div>
  );
}

export default function PermissionSelector({
  permissionGroups,
  selectedPermissions,
  onChange,
  readOnly = false,
  error,
}: PermissionSelectorProps) {
  const t = useTranslations('roles');
  const [viewMode, setViewMode] = useViewMode();
  const [activeCategory, setActiveCategory] = useState(0);
  const [direction, setDirection] = useState(0);
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Check scroll state
  const checkScrollState = useCallback(() => {
    const container = tabsContainerRef.current;
    if (container) {
      setCanScrollLeft(container.scrollLeft > 0);
      setCanScrollRight(
        container.scrollLeft < container.scrollWidth - container.clientWidth - 1
      );
    }
  }, []);

  useEffect(() => {
    checkScrollState();
    const container = tabsContainerRef.current;
    if (container) {
      container.addEventListener('scroll', checkScrollState);
      window.addEventListener('resize', checkScrollState);
    }
    return () => {
      if (container) {
        container.removeEventListener('scroll', checkScrollState);
      }
      window.removeEventListener('resize', checkScrollState);
    };
  }, [checkScrollState]);

  const scrollTabs = (scrollDirection: 'left' | 'right') => {
    const container = tabsContainerRef.current;
    if (container) {
      const scrollAmount = 200;
      container.scrollBy({
        left: scrollDirection === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  // Save and restore scroll position across re-renders caused by AnimatePresence
  const savedScrollLeft = useRef(0);

  // Persist scroll position before state change triggers re-render
  const handleCategoryChange = (index: number) => {
    const container = tabsContainerRef.current;
    if (container) {
      savedScrollLeft.current = container.scrollLeft;
    }
    setDirection(index > activeCategory ? 1 : -1);
    setActiveCategory(index);
  };

  // Restore scroll position after re-render
  useEffect(() => {
    const container = tabsContainerRef.current;
    if (container && savedScrollLeft.current > 0) {
      container.scrollLeft = savedScrollLeft.current;
    }
  }, [activeCategory]);

  const handleTogglePermission = (permissionId: string) => {
    if (readOnly) return;
    const currentValue = selectedPermissions || [];
    if (currentValue.includes(permissionId)) {
      onChange(currentValue.filter((id) => id !== permissionId));
    } else {
      onChange([...currentValue, permissionId]);
    }
  };

  const handleSelectAllInCategory = (categoryIndex?: number) => {
    if (readOnly) return;
    const index = categoryIndex ?? activeCategory;
    const categoryPermissionIds = permissionGroups[index].permissions.map(
      (p) => p.id
    );
    const newSelected = new Set([...selectedPermissions]);
    categoryPermissionIds.forEach((id) => newSelected.add(id));
    onChange(Array.from(newSelected));
  };

  const handleDeselectAllInCategory = (categoryIndex?: number) => {
    if (readOnly) return;
    const index = categoryIndex ?? activeCategory;
    const categoryPermissionIds = new Set(
      permissionGroups[index].permissions.map((p) => p.id)
    );
    onChange(
      selectedPermissions.filter((id) => !categoryPermissionIds.has(id))
    );
  };

  const currentGroup = permissionGroups[activeCategory];
  const selectedInCategory = currentGroup?.permissions.filter((p) =>
    selectedPermissions.includes(p.id)
  ).length;

  // Animation variants - fast and snappy
  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 200 : -200,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -200 : 200,
      opacity: 0,
    }),
  };

  // List View Component
  const ListView = () => (
    <div className="space-y-6 p-4">
      {permissionGroups.map((group, groupIndex) => {
        const selectedCount = group.permissions.filter((p) =>
          selectedPermissions.includes(p.id)
        ).length;

        return (
          <div key={group.category} className="space-y-3">
            {/* Category Header */}
            <div className="flex items-center justify-between rounded-lg bg-gray-100 px-3 py-2">
              <div className="flex items-center gap-2">
                <Title as="h6" className="text-sm font-semibold text-gray-800">
                  {t(`categories.${group.category}` as any, {
                    defaultValue: group.category.replace(/_/g, ' '),
                  })}
                </Title>
                <Badge variant="flat" color="primary" size="sm">
                  {selectedCount}/{group.permissions.length}
                </Badge>
              </div>
              {!readOnly && (
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="text"
                    size="sm"
                    onClick={() => handleSelectAllInCategory(groupIndex)}
                    className="text-xs"
                  >
                    {t('form.selectAllCategory')}
                  </Button>
                  <Button
                    type="button"
                    variant="text"
                    size="sm"
                    onClick={() => handleDeselectAllInCategory(groupIndex)}
                    className="text-xs"
                  >
                    {t('form.deselectAllCategory')}
                  </Button>
                </div>
              )}
            </div>

            {/* Permissions Grid */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {group.permissions.map((permission) => (
                <PermissionCard
                  key={permission.id}
                  permission={permission}
                  isSelected={selectedPermissions.includes(permission.id)}
                  readOnly={readOnly}
                  onToggle={() => handleTogglePermission(permission.id)}
                  t={t}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );

  // Tabs View Component
  const TabsView = () => (
    <>
      {/* Category Navigation Tabs */}
      <div className="relative border-b border-gray-200 bg-gray-0">
        {/* Left scroll button */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scrollTabs('left')}
            className="absolute left-0 top-0 z-10 flex h-full w-10 items-center justify-center bg-gradient-to-r from-gray-0 via-gray-0 to-transparent"
          >
            <PiCaretLeftBold className="h-4 w-4 text-gray-600" />
          </button>
        )}

        {/* Tabs container */}
        <div
          ref={tabsContainerRef}
          className="flex gap-1 overflow-x-auto px-2 py-2 scrollbar-hide"
        >
          {permissionGroups.map((group, index) => {
            const selectedCount = group.permissions.filter((p) =>
              selectedPermissions.includes(p.id)
            ).length;
            const isActive = activeCategory === index;

            return (
              <button
                key={group.category}
                type="button"
                onClick={() => handleCategoryChange(index)}
                className={cn(
                  'relative flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-primary text-gray-0 shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                )}
              >
                <span className="whitespace-nowrap">
                  {t(`categories.${group.category}` as any, {
                    defaultValue: group.category.replace(/_/g, ' '),
                  })}
                </span>
                <Badge
                  variant="flat"
                  color={isActive ? 'secondary' : 'primary'}
                  size="sm"
                  className={cn(
                    'font-medium',
                    isActive && 'bg-gray-0/20 text-gray-0'
                  )}
                >
                  {selectedCount}/{group.permissions.length}
                </Badge>
              </button>
            );
          })}
        </div>

        {/* Right scroll button */}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => scrollTabs('right')}
            className="absolute right-0 top-0 z-10 flex h-full w-10 items-center justify-center bg-gradient-to-l from-gray-0 via-gray-0 to-transparent"
          >
            <PiCaretRightBold className="h-4 w-4 text-gray-600" />
          </button>
        )}
      </div>

      {/* Category Actions Bar */}
      <div className="flex items-center justify-between border-b border-gray-200 bg-gray-0 px-4 py-2">
        <div className="flex items-center gap-2">
          <Title as="h6" className="text-sm font-medium text-gray-700">
            {t(`categories.${currentGroup?.category}` as any, {
              defaultValue: currentGroup?.category.replace(/_/g, ' '),
            })}
          </Title>
          <Text className="text-xs text-gray-500">
            ({selectedInCategory}/{currentGroup?.permissions.length}{' '}
            {t('form.selected')})
          </Text>
        </div>
        {!readOnly && (
          <div className="flex gap-2">
            <Button
              type="button"
              variant="text"
              size="sm"
              onClick={() => handleSelectAllInCategory()}
              className="text-xs"
            >
              {t('form.selectAllCategory')}
            </Button>
            <Button
              type="button"
              variant="text"
              size="sm"
              onClick={() => handleDeselectAllInCategory()}
              className="text-xs"
            >
              {t('form.deselectAllCategory')}
            </Button>
          </div>
        )}
      </div>

      {/* Animated Permission Content */}
      <div className="relative min-h-[400px] overflow-hidden">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={activeCategory}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: 'spring', stiffness: 500, damping: 35 },
              opacity: { duration: 0.1 },
            }}
            className="p-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {currentGroup?.permissions.map((permission) => (
                <PermissionCard
                  key={permission.id}
                  permission={permission}
                  isSelected={selectedPermissions.includes(permission.id)}
                  readOnly={readOnly}
                  onToggle={() => handleTogglePermission(permission.id)}
                  t={t}
                />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Category Navigation Footer */}
      <div className="flex items-center justify-between border-t border-gray-200 bg-gray-0 px-4 py-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => handleCategoryChange(Math.max(0, activeCategory - 1))}
          disabled={activeCategory === 0}
          className="flex items-center gap-1"
        >
          <PiCaretLeftBold className="h-4 w-4" />
          {t('form.previousCategory')}
        </Button>

        {/* Progress indicator */}
        <div className="flex items-center gap-1">
          {permissionGroups.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleCategoryChange(index)}
              className={cn(
                'h-2 rounded-full transition-all duration-150',
                activeCategory === index
                  ? 'w-6 bg-primary'
                  : 'w-2 bg-gray-300 hover:bg-gray-400'
              )}
            />
          ))}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            handleCategoryChange(
              Math.min(permissionGroups.length - 1, activeCategory + 1)
            )
          }
          disabled={activeCategory === permissionGroups.length - 1}
          className="flex items-center gap-1"
        >
          {t('form.nextCategory')}
          <PiCaretRightBold className="h-4 w-4" />
        </Button>
      </div>
    </>
  );

  return (
    <div className="flex flex-col rounded-xl border border-gray-200 bg-gray-50/50">
      {/* View Toggle Header */}
      <div className="flex items-center justify-between border-b border-gray-200 bg-gray-0 px-4 py-2">
        <Text className="text-sm font-medium text-gray-600">
          {t('form.viewMode')}
        </Text>
        <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1">
          <Tooltip content={t('form.tabsView')} placement="top">
            <ActionIcon
              variant={viewMode === 'tabs' ? 'solid' : 'text'}
              color={viewMode === 'tabs' ? 'primary' : 'DEFAULT'}
              onClick={() => setViewMode('tabs')}
              className={cn(
                'transition-all duration-150',
                viewMode === 'tabs' && 'shadow-sm'
              )}
            >
              <PiSquaresFourBold className="h-5 w-5" />
            </ActionIcon>
          </Tooltip>
          <Tooltip content={t('form.listView')} placement="top">
            <ActionIcon
              variant={viewMode === 'list' ? 'solid' : 'text'}
              color={viewMode === 'list' ? 'primary' : 'DEFAULT'}
              onClick={() => setViewMode('list')}
              className={cn(
                'transition-all duration-150',
                viewMode === 'list' && 'shadow-sm'
              )}
            >
              <PiListBold className="h-5 w-5" />
            </ActionIcon>
          </Tooltip>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="border-b border-red-200 bg-red-50 px-4 py-2">
          <Text className="text-sm text-red-600">{error}</Text>
        </div>
      )}

      {/* Conditional View Rendering */}
      {viewMode === 'tabs' ? <TabsView /> : <ListView />}
    </div>
  );
}
