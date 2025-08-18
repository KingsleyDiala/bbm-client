export interface NavigationTranslations {
  dashboard: string;
  home: string;
  navigation: string;
  menuLabel: string;
  sidebar: string;
  header: string;
  footer: string;
  breadcrumb: string;
  tabs: string;
  dropdown: string;
  modal: string;
  notifications: string;
  messages: string;
  userMenu: string;
  mainNavigation: string;
  subNavigation: string;

  sections: {
    overview: string;
    appsKit: string;
    searchFilter: string;
    account: string;
    settings: string;
  };

  menu: {
    fahrschule: string;
    fsManager: string;
    fileManager: string;
    search: string;
    accountSettings: string;
    rolesPermissions: string;
    layout: string;
    colors: string;
    appearance: string;
  };

  fsManager: {
    fahrschueler: string;
    fahrlehrer: string;
    fahrzeuge: string;
    kalender: string;
    kostentraeger: string;
    pruefungsplaner: string;
    kursplanner: string;
    finSuite: string;
    stammdaten: string;
  };

  actions: {
    refresh: string;
    save: string;
    cancel: string;
    edit: string;
    delete: string;
    create: string;
    view: string;
    export: string;
    import: string;
  };
}

export interface CommonTranslations {
  loading: string;
  error: string;
  success: string;
  warning: string;
  info: string;
  confirm: string;
  yes: string;
  no: string;
  ok: string;
  close: string;
}

// Shared interface for common form fields used across different contexts
export interface CommonFormFields {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  address: string;
  submit: string;
  reset: string;
  required: string;
  optional: string;
}

export interface AuthTranslations
  extends Pick<CommonFormFields, 'email' | 'submit'> {
  login: string;
  logout: string;
  signup: string;
  password: string;
  confirmPassword: string;
  forgotPassword: string;
  resetPassword: string;
  rememberMe: string;
}

export interface DashboardTranslations {
  welcome: string;
  overview: string;
  statistics: string;
  reports: string;
  analytics: string;
}

export interface FormsTranslations extends CommonFormFields {
  // Additional form-specific fields can be added here
  dateOfBirth?: string;
  streetAddress?: string;
  postalCode?: string;
  city?: string;
  country?: string;
}

export interface TranslationResources {
  navigation: NavigationTranslations;
  common: CommonTranslations;
  auth: AuthTranslations;
  dashboard: DashboardTranslations;
  forms: FormsTranslations;
}

// Type-safe translation key paths
export type TranslationKeys = {
  [K in keyof TranslationResources]: {
    [P in keyof TranslationResources[K]]: TranslationResources[K][P] extends object
      ? {
          [Q in keyof TranslationResources[K][P]]: `${K & string}.${P &
            string}.${Q & string}`;
        }[keyof TranslationResources[K][P]]
      : `${K & string}.${P & string}`;
  }[keyof TranslationResources[K]];
}[keyof TranslationResources];
