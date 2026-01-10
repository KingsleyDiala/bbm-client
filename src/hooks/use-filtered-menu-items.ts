import { useMemo } from 'react';
import useAuth from '@/hooks/use-auth';
import { isMenuItemAccessible } from '@/utils/permission-matcher';

/**
 * Menu item type that supports the various menu structures in the application
 */
export interface MenuItem {
  name: string;
  href?: string;
  icon?: React.ReactNode;
  badge?: string;
  index?: string;
  dropdownItems?: MenuItem[];
  subMenuItems?: MenuItem[];
  menuItems?: MenuItem[];
}

/**
 * Hook to filter menu items based on user permissions
 *
 * This hook filters out menu items that the user doesn't have permission to access,
 * based on the centralized route-permission configuration.
 *
 * Features:
 * - Filters items based on their href and user permissions
 * - Recursively filters dropdownItems and subMenuItems
 * - Removes section labels (items without href) if they have no accessible children
 * - Handles external links (always accessible)
 *
 * @param menuItems - Array of menu items to filter
 * @returns Filtered array of accessible menu items
 *
 * @example
 * ```tsx
 * const rawMenuItems = useTranslatedMenuItems();
 * const filteredMenuItems = useFilteredMenuItems(rawMenuItems);
 * ```
 */
export function useFilteredMenuItems<T extends MenuItem>(menuItems: T[]): T[] {
  const { permissions, account, isAuthenticated } = useAuth();

  return useMemo(() => {
    // If not authenticated, return empty array
    if (!isAuthenticated) {
      return [];
    }

    /**
     * Filter a single menu item and its children
     */
    const filterMenuItem = (item: T): T | null => {
      // If item has an href, check if it's accessible
      if (item.href && item.href !== '#') {
        if (!isMenuItemAccessible(item.href, permissions, account)) {
          return null;
        }
      }

      // Clone the item to avoid mutating the original
      const filteredItem = { ...item };

      // Filter dropdownItems if present
      if (item.dropdownItems && item.dropdownItems.length > 0) {
        const filteredDropdown = item.dropdownItems
          .map((child) => filterMenuItem(child as T))
          .filter((child): child is T => child !== null);

        // If all dropdown items are filtered out, hide the parent
        if (filteredDropdown.length === 0) {
          return null;
        }

        filteredItem.dropdownItems = filteredDropdown;
      }

      // Filter subMenuItems if present (used in some layouts)
      if (item.subMenuItems && item.subMenuItems.length > 0) {
        const filteredSubMenu = item.subMenuItems
          .map((child) => filterMenuItem(child as T))
          .filter((child): child is T => child !== null);

        // If all submenu items are filtered out, hide the parent
        if (filteredSubMenu.length === 0) {
          return null;
        }

        filteredItem.subMenuItems = filteredSubMenu;
      }

      // Filter menuItems if present (used in beryllium layout)
      if (item.menuItems && item.menuItems.length > 0) {
        const filteredMenuItems = item.menuItems
          .map((child) => filterMenuItem(child as T))
          .filter((child): child is T => child !== null);

        // If all menu items are filtered out, hide the parent
        if (filteredMenuItems.length === 0) {
          return null;
        }

        filteredItem.menuItems = filteredMenuItems;
      }

      return filteredItem as T;
    };

    /**
     * Filter menu items and handle section labels
     * Section labels (items without href) should be shown only if
     * the following items (until the next label) have at least one accessible item
     */
    const filterWithLabels = (items: T[]): T[] => {
      const result: T[] = [];
      let currentLabel: T | null = null;
      let hasAccessibleItemsAfterLabel = false;

      for (const item of items) {
        // Check if this is a section label (no href, no dropdown, no submenu)
        const isLabel =
          !item.href &&
          !item.dropdownItems &&
          !item.subMenuItems &&
          !item.menuItems &&
          !item.icon;

        if (isLabel) {
          // If we had a previous label and found accessible items, add the label
          if (currentLabel && hasAccessibleItemsAfterLabel) {
            result.push(currentLabel);
          }

          // Start tracking a new section
          currentLabel = item;
          hasAccessibleItemsAfterLabel = false;
        } else {
          // This is a regular menu item
          const filteredItem = filterMenuItem(item);

          if (filteredItem) {
            // If we have a pending label and this is the first accessible item, add the label first
            if (currentLabel && !hasAccessibleItemsAfterLabel) {
              result.push(currentLabel);
              hasAccessibleItemsAfterLabel = true;
            }

            result.push(filteredItem);
          }
        }
      }

      return result;
    };

    return filterWithLabels(menuItems);
  }, [menuItems, permissions, account, isAuthenticated]);
}

export default useFilteredMenuItems;
