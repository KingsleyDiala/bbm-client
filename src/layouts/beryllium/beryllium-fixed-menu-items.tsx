import { routes } from '@/config/routes';
import { IconType } from 'react-icons/lib';
import {
  PiHouse,
  PiLightning,
  PiCar,
  PiMagnifyingGlass,
  PiUserCircle,
  PiUserGear,
  PiUser,
  PiLayoutDuotone,
  PiCalendarPlus,
} from 'react-icons/pi';
import { IoColorPaletteOutline, IoSettingsOutline } from 'react-icons/io5';
import { atom } from 'jotai';
import { MdOutlineLightMode } from 'react-icons/md';
import { GiSteeringWheel } from 'react-icons/gi';

export interface SubMenuItemType {
  name: string;
  description?: string;
  href: string;
  badge?: string;
}

export interface ItemType {
  name: string;
  icon: IconType;
  href?: string;
  description?: string;
  badge?: string;
  subMenuItems?: SubMenuItemType[];
}

export interface MenuItemsType {
  id: string;
  name: string;
  title: string;
  icon: IconType;
  menuItems: ItemType[];
}

export const berylliumMenuItems: MenuItemsType[] = [
  {
    id: '1',
    name: 'Home',
    title: 'Übersicht',
    icon: PiHouse,
    menuItems: [
      {
        name: 'Fahrschule',
        href: routes.executive.dashboard,
        icon: GiSteeringWheel,
        badge: 'Neu',
      },
    ],
  },
  {
    id: '2',
    name: 'Apps',
    title: 'Apps Kit',
    icon: PiLightning,
    menuItems: [
      {
        name: 'FS Manager',
        description: 'Fahrschule Verwaltungssoftware.',
        icon: PiCar,
        subMenuItems: [
          {
            name: 'Fahrschüler',
            href: routes.fsManager.fahrschueler.index,
          },
          {
            name: 'Fahrlehrer',
            href: routes.fsManager.fahrlehrer.index,
          },
          {
            name: 'Fahrzeuge',
            href: routes.fsManager.fahrzeuge.index,
          },
          {
            name: 'Weiterbildung',
            href: routes.fsManager.weiterbildung,
          },
          {
            name: 'Kostenträger',
            href: routes.fsManager.kostentraeger.index,
          },
          {
            name: 'Prüfungsplaner',
            href: routes.fsManager.pruefungsplaner.index,
          },
          {
            name: 'Kursplanner',
            href: routes.fsManager.kursplanner.index,
          },
          {
            name: 'Kontrolle',
            href: routes.fsManager.kontrolle,
          },
          {
            name: 'Erfassung',
            href: routes.fsManager.erfassung,
          },
          {
            name: 'DataSuite',
            href: routes.fsManager.dataSuite,
          },
          {
            name: 'FinSuite',
            href: routes.fsManager.finSuite.index,
          },
          {
            name: 'Stammdaten',
            href: routes.fsManager.stammdaten.index,
          },
        ],
      },
      // {
      //   name: 'E-Commerce',
      //   description: '"Shop Smart, Click Quick: Your One-Stop Solution!"',
      //   icon: PiShoppingCart,
      //   subMenuItems: [
      //     {
      //       name: 'Products',
      //       href: routes.eCommerce.products,
      //       badge: '',
      //     },
      //     {
      //       name: 'Product Details',
      //       href: routes.eCommerce.productDetails(DUMMY_ID),
      //       badge: '',
      //     },
      //     {
      //       name: 'Create Product',
      //       href: routes.eCommerce.createProduct,
      //     },
      //     {
      //       name: 'Edit Product',
      //       href: routes.eCommerce.ediProduct(DUMMY_ID),
      //     },
      //     {
      //       name: 'Categories',
      //       href: routes.eCommerce.categories,
      //     },
      //     {
      //       name: 'Create Category',
      //       href: routes.eCommerce.createCategory,
      //     },
      //     {
      //       name: 'Edit Category',
      //       href: routes.eCommerce.editCategory(DUMMY_ID),
      //     },
      //     {
      //       name: 'Orders',
      //       href: routes.eCommerce.orders,
      //     },
      //     {
      //       name: 'Order Details',
      //       href: routes.eCommerce.orderDetails(DUMMY_ID),
      //     },
      //     {
      //       name: 'Create Order',
      //       href: routes.eCommerce.createOrder,
      //     },
      //     {
      //       name: 'Edit Order',
      //       href: routes.eCommerce.editOrder(DUMMY_ID),
      //     },
      //     {
      //       name: 'Reviews',
      //       href: routes.eCommerce.reviews,
      //     },
      //     {
      //       name: 'Shop',
      //       href: routes.eCommerce.shop,
      //     },
      //     {
      //       name: 'Cart',
      //       href: routes.eCommerce.cart,
      //     },
      //     {
      //       name: 'Checkout & Payment',
      //       href: routes.eCommerce.checkout,
      //     },
      //   ],
      // },
      // {
      //   name: 'Support',
      //   description: '"Effortless Assistance at your Fingertips!"',
      //   icon: PiHeadset,
      //   subMenuItems: [
      //     {
      //       name: 'Inbox',
      //       href: routes.support.inbox,
      //     },
      //     {
      //       name: 'Snippets',
      //       href: routes.support.snippets,
      //     },
      //     {
      //       name: 'Templates',
      //       href: routes.support.templates,
      //     },
      //   ],
      // },
      // {
      //   name: 'Invoice',
      //   description: 'Professional-looking invoices for each customer order',
      //   icon: PiCurrencyDollar,
      //   subMenuItems: [
      //     {
      //       name: 'List',
      //       href: routes.invoice.home,
      //     },
      //     {
      //       name: 'Details',
      //       href: routes.invoice.details(DUMMY_ID),
      //     },
      //     {
      //       name: 'Create',
      //       href: routes.invoice.create,
      //     },
      //     {
      //       name: 'Edit',
      //       href: routes.invoice.edit(DUMMY_ID),
      //     },
      //   ],
      // },
      // {
      //   name: 'Logistics',
      //   description:
      //     '"Streamline Shipments: Discover Efficiency with our Logistics!"',
      //   icon: PiPackage,
      //   subMenuItems: [
      //     {
      //       name: 'Shipment List',
      //       href: routes.logistics.shipmentList,
      //     },
      //     {
      //       name: 'Shipment Details',
      //       href: routes.logistics.shipmentDetails(DUMMY_ID),
      //     },
      //     {
      //       name: 'Create Shipment',
      //       href: routes.logistics.createShipment,
      //     },
      //     {
      //       name: 'Edit Shipment',
      //       href: routes.logistics.editShipment(DUMMY_ID),
      //     },
      //     {
      //       name: 'Customer Profile',
      //       href: routes.logistics.customerProfile,
      //     },
      //     {
      //       name: 'Tracking',
      //       href: routes.logistics.tracking(DUMMY_ID),
      //     },
      //   ],
      // },
      // {
      //   name: 'File Manager',
      //   description:
      //     '"Organize, Access, and Share: Simplify your Digital World with us!"',
      //   icon: PiFileImage,
      //   subMenuItems: [
      //     {
      //       name: 'Files',
      //       href: routes.file.dashboard,
      //     },
      //     {
      //       name: 'Manage Files',
      //       href: routes.file.manager,
      //     },
      //   ],
      // },
      {
        name: 'Event Calendar',
        href: routes.eventCalendar,
        icon: PiCalendarPlus,
      },
      // {
      //   name: 'Roles & Permissions',
      //   href: routes.rolesPermissions,
      //   icon: PiFolderLock,
      // },
      // {
      //   name: 'Point of Sell',
      //   href: routes.pos.index,
      //   icon: PiCreditCard,
      //   badge: 'Update',
      // },
    ],
  },
  {
    id: '3',
    name: 'Suche',
    title: 'Suchen & Filtern',
    icon: PiMagnifyingGlass,
    menuItems: [],
  },
  {
    id: '4',
    name: 'Konto',
    title: 'Kontoeinstellungen',
    icon: PiUserCircle,
    menuItems: [
      {
        name: 'Persönliche Informationen',
        href: routes.searchAndFilter.realEstate,
        icon: PiUser,
        badge: '',
      },
      {
        name: 'Kontoeinstellungen',
        href: routes.searchAndFilter.realEstate,
        icon: PiUserGear,
        badge: '',
      },
    ],
  },
  {
    id: '5',
    name: 'Einst.',
    title: 'App-Einstellungen',
    icon: IoSettingsOutline,
    menuItems: [
      {
        name: 'Layout',
        href: routes.searchAndFilter.realEstate,
        icon: PiLayoutDuotone,
        badge: '',
      },
      {
        name: 'Farben',
        href: routes.searchAndFilter.realEstate,
        icon: IoColorPaletteOutline,
        badge: '',
      },
      {
        name: 'Erscheinungsbild',
        href: routes.searchAndFilter.realEstate,
        icon: MdOutlineLightMode,
        badge: '',
      },
    ],
  },
];
export const berylliumMenuItemAtom = atom(berylliumMenuItems[0]);
