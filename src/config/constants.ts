export const CART_KEY = 'isomorphic-cart';
export const POS_CART_KEY = 'isomorphic-pos-cart';
export const DUMMY_ID = 'FC6723757651DB74';
export const CHECKOUT = 'isomorphic-checkout';
export const CURRENCY_CODE = 'EUR';
export const LOCALE = 'de';
export const CURRENCY_OPTIONS = {
  formation: 'de-DE',
  fractions: 2,
};
export const CALENDAR_SELECTED_INSTRUCTOR =
  'fs-manager_calendar_selected_instructor';

export const CALENDAR_SELECTED_VEHICLE = 'fs-manager_calendar_selected_vehicle';
export const FS_APPOINTMENT_CALENDAR_MODE =
  'fs-manager_appointment_calendar_mode';

export const ROW_PER_PAGE_OPTIONS = [
  {
    value: 5,
    name: '5',
  },
  {
    value: 10,
    name: '10',
  },
  {
    value: 15,
    name: '15',
  },
  {
    value: 20,
    name: '20',
  },
];

// Language options — ISO 639-1 codes (use with translation keys)
export const LANGUAGE_CODES = ['DE', 'EN', 'TR', 'AR', 'RU', 'EL', 'FR', 'BG', 'PL', 'RO', 'SR', 'HR', 'ES', 'IT', 'FA', 'KU', 'PT', 'UK'] as const;

export const ROLES = {
  Administrator: 'Administrator',
  Manager: 'Manager',
  Sales: 'Sales',
  Support: 'Support',
  Developer: 'Developer',
  HRD: 'HR Department',
  RestrictedUser: 'Restricted User',
  Customer: 'Customer',
} as const;
