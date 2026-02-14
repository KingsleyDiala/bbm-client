'use client';

import { ActionIcon } from '@/components/ui/action-icon';
import { PiTextIndent } from 'react-icons/pi';
import {
  useBerylliumSidebars,
  getActiveMainMenuIndex,
} from '@/layouts/beryllium/beryllium-utils';
import {
  useBerylliumMenuItems,
  MenuItemsType,
  berylliumMenuItemAtom,
} from '@/layouts/beryllium/beryllium-fixed-menu-items';
import { useAtom, useSetAtom } from 'jotai';
import cn from '@/utils/class-names';
import { usePathname } from 'next/navigation';
import { SetStateAction, useEffect, useMemo, useState } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import { useWindowSize } from '@/hooks/use-window-size';
import { Modal } from '@/components/ui/modal';
import SearchList from '@/components/search/search-list';
import useAuth from '@/hooks/use-auth';
import { isMenuItemAccessible } from '@/utils/permission-matcher';

function MenuItem({
  menu,
  setOpen,
}: {
  menu: MenuItemsType;
  setOpen: React.Dispatch<SetStateAction<boolean>>;
}) {
  const { expandedLeft, setExpandedLeft } = useBerylliumSidebars();
  const [menuItems, setMenuItems] = useAtom(berylliumMenuItemAtom);
  const Icon = menu.icon;

  const isActive = menuItems === menu;

  function handleClick() {
    setMenuItems(menu);
    if (!expandedLeft) {
      setExpandedLeft(true);
    }
  }

  return (
    <li
      onClick={() => (menu.id === '3' ? setOpen(true) : handleClick())}
      className="group flex cursor-pointer flex-col items-center gap-1.5 pb-1.5 "
    >
      <span
        className={cn(
          'rounded-3xl bg-gray-0/0 px-4 py-2 text-white transition-colors duration-200 group-hover:bg-gray-0 group-hover:text-gray-900 dark:group-hover:bg-gray-100',
          isActive && 'bg-gray-0 text-gray-900 dark:bg-gray-100 '
        )}
      >
        <Icon className="h-auto w-6" />
      </span>
      <span className="text-white">{menu.name}</span>
    </li>
  );
}

function MenuItems({
  filteredMenuItems,
}: {
  filteredMenuItems: MenuItemsType[];
}) {
  const [open, setOpen] = useState<boolean>(false);
  return (
    <menu className="flex w-full justify-center">
      <SimpleBar className="h-[calc(100vh_-_105px)] w-full pb-5">
        <ul className="flex flex-col gap-6">
          {filteredMenuItems.map((menu) => (
            <MenuItem setOpen={setOpen} key={menu.id} menu={menu} />
          ))}
        </ul>
      </SimpleBar>
      {filteredMenuItems.find((m) => m.id === '3') && (
        <Modal
          isOpen={open}
          onClose={() => setOpen(false)}
          overlayClassName="dark:bg-opacity-20 dark:bg-gray-50 dark:backdrop-blur-sm"
          containerClassName="dark:bg-gray-100/90 overflow-hidden"
        >
          <SearchList onClose={() => setOpen(false)} />
        </Modal>
      )}
    </menu>
  );
}

export default function BerylliumLeftSidebarFixed() {
  const pathname = usePathname();
  const { width } = useWindowSize();
  const setMenuItems = useSetAtom(berylliumMenuItemAtom);
  const { expandedLeft, setExpandedLeft } = useBerylliumSidebars();
  const { permissions, account } = useAuth();
  const berylliumMenuItems = useBerylliumMenuItems();

  // Filter main menu categories based on permissions
  const filteredMenuItems = useMemo(() => {
    return berylliumMenuItems.filter((menu) => {
      // If it has a direct href, check accessibility
      if (menu.href) {
        return isMenuItemAccessible(menu.href, permissions, account);
      }

      // For menus with menuItems, check if any are accessible
      if (menu.menuItems && menu.menuItems.length > 0) {
        const hasAccessibleItems = menu.menuItems.some((item) => {
          // Check item's direct href
          if (item.href) {
            return isMenuItemAccessible(item.href, permissions, account);
          }
          // Check subMenuItems
          if (item.subMenuItems && item.subMenuItems.length > 0) {
            return item.subMenuItems.some((subItem) =>
              isMenuItemAccessible(subItem.href, permissions, account)
            );
          }
          return true; // Items without href are accessible
        });
        return hasAccessibleItems;
      }

      // Special items like Search (id: '3') are always accessible
      return true;
    });
  }, [permissions, account]);

  useEffect(() => {
    const activeMenuIndex = getActiveMainMenuIndex(pathname, filteredMenuItems);
    if (filteredMenuItems[activeMenuIndex]) {
      setMenuItems(filteredMenuItems[activeMenuIndex]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, filteredMenuItems]);

  useEffect(() => {
    if (width < 1536) {
      setExpandedLeft(false);
    } else {
      setExpandedLeft(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, pathname]);

  return (
    <aside className="fixed start-0 top-0 z-50 hidden h-screen w-[88px] flex-col items-center gap-10 bg-gray-900 py-3.5 dark:bg-gray-0 xl:flex">
      <ActionIcon
        aria-label="open sidebar"
        variant="text"
        className="rounded-full bg-transparent text-white transition-colors hover:bg-gray-300  hover:enabled:text-gray-900"
        size="xl"
        onClick={() => setExpandedLeft(!expandedLeft)}
      >
        <PiTextIndent className="h-auto w-9" />
      </ActionIcon>
      <MenuItems filteredMenuItems={filteredMenuItems} />
    </aside>
  );
}
