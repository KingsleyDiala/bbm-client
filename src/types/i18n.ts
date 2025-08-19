export interface NavigationTranslations {
  dashboard: string;
  home: string;
  navigation: string;
  menuLabel: string;
  sidebar: string;
  header: string;
  footer: string;
  breadcrumb: string;
  tabsLabel: string;
  dropdown: string;
  modal: string;
  notifications: string;
  messages: string;
  userMenu: string;
  mainNavigation: string;
  subNavigation: string;

  sectionLabels: {
    overview: string;
    appsKit: string;
    searchFilter: string;
    account: string;
    settings: string;
    masterData: string;
    reports: string;
    analytics: string;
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

  breadcrumbs: {
    home: string;
    dashboard: string;
    account: string;
    settings: string;
    profile: string;
    profileSettings: string;
    personalInformation: string;
    password: string;
    notification: string;
    billing: string;
    team: string;
    integration: string;
    users: string;
  };

  pageHeaders: {
    dashboard: string;
    analytics: string;
    fileManager: string;
    welcome: string;
    comingSoon: string;
    maintenance: string;
    accessDenied: string;
    pageNotFound: string;
    serverError: string;
    expiredToken: string;
    createNew: string;
    editItem: string;
    viewDetails: string;
    addNew: string;
  };

  tabs: {
    overview: string;
    details: string;
    settings: string;
    history: string;
    activity: string;
    permissions: string;
    configuration: string;
    general: string;
    advanced: string;
    security: string;
  };

  modals: {
    createNew: string;
    editItem: string;
    confirmDelete: string;
    settings: string;
    filters: string;
    export: string;
    import: string;
    upload: string;
    preview: string;
  };

  drawers: {
    navigation: string;
    settings: string;
    filters: string;
    notifications: string;
    messages: string;
    help: string;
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

  // Validation messages
  validation: {
    required: string;
    invalidEmail: string;
    minLength: string;
    maxLength: string;
    invalidFormat: string;
    passwordMismatch: string;
    invalidPhone: string;
    invalidDate: string;
    futureDate: string;
    pastDate: string;
    minValue: string;
    maxValue: string;
    invalidUrl: string;
    invalidPostalCode: string;
  };

  // Placeholders
  placeholders: {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    address: string;
    streetAddress: string;
    postalCode: string;
    city: string;
    search: string;
    searchByName: string;
    searchByEmail: string;
    selectOption: string;
    selectDate: string;
    enterValue: string;
    enterDescription: string;
    enterNotes: string;
  };

  // Pluralization
  plurals: {
    item_one: string;
    item_other: string;
    file_one: string;
    file_other: string;
    user_one: string;
    user_other: string;
    record_one: string;
    record_other: string;
    result_one: string;
    result_other: string;
    day_one: string;
    day_other: string;
    hour_one: string;
    hour_other: string;
    minute_one: string;
    minute_other: string;
    second_one: string;
    second_other: string;
  };
}

export interface ErrorTranslations {
  api: {
    400: string;
    401: string;
    403: string;
    404: string;
    405: string;
    408: string;
    409: string;
    422: string;
    429: string;
    500: string;
    502: string;
    503: string;
    504: string;
    unknown: string;
  };

  validation: {
    required: string;
    invalid: string;
    tooShort: string;
    tooLong: string;
    notMatching: string;
    alreadyExists: string;
    notFound: string;
    expired: string;
    weakPassword: string;
    invalidCharacters: string;
  };

  network: {
    offline: string;
    timeout: string;
    connectionFailed: string;
    serverUnavailable: string;
    requestFailed: string;
  };

  file: {
    uploadFailed: string;
    downloadFailed: string;
    fileTooLarge: string;
    invalidFileType: string;
    fileNotFound: string;
    accessDenied: string;
  };

  auth: {
    invalidCredentials: string;
    accountLocked: string;
    sessionExpired: string;
    tokenInvalid: string;
    permissionDenied: string;
    accountNotVerified: string;
    passwordExpired: string;
  };

  database: {
    connectionFailed: string;
    queryFailed: string;
    constraintViolation: string;
    recordNotFound: string;
    duplicateEntry: string;
  };

  business: {
    insufficientFunds: string;
    quotaExceeded: string;
    operationNotAllowed: string;
    resourceBusy: string;
    dependencyExists: string;
  };

  generic: {
    somethingWentWrong: string;
    tryAgainLater: string;
    contactSupport: string;
    unexpectedError: string;
    operationFailed: string;
  };
}

export interface TranslationResources {
  navigation: NavigationTranslations;
  common: CommonTranslations;
  auth: AuthTranslations;
  dashboard: DashboardTranslations;
  forms: FormsTranslations;
  errors: ErrorTranslations;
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
