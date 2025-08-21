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

  buttons: {
    createShipment: string;
    createEvent: string;
    addCategory: string;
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
    apps: string;
    fsManager: string;
    fahrschueler: string;
    fahrlehrer: string;
    shipmentList: string;
    eventCalendar: string;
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
    allShipments: string;
    eventCalendar: string;
    niederlassungen: string;
    klassen: string;
    zahlungsarten: string;
    vertragsarten: string;
    allgemein: string;
    klassenKategorien: string;
    fahrzeuge: string;
    fahrschueler: string;
    fahrlehrer: string;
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
  welcome: string;
  loading: string;
  error: string;
  success: string;
  save: string;
  cancel: string;
  delete: string;
  edit: string;
  create: string;
  update: string;
  search: string;
  filter: string;
  clear: string;
  submit: string;
  back: string;
  next: string;
  previous: string;
  close: string;
  open: string;
  yes: string;
  no: string;
  select: string;
  upload: string;
  download: string;
  print: string;
  copy: string;
  share: string;
  view: string;
  preview: string;
  loadMore: string;
  settings: string;
  profile: string;
  account: string;
  logout: string;
  language: string;
  theme: string;
  help: string;
  support: string;
  contact: string;
  about: string;
  version: string;
  confirm: string;
  confirmDelete: string;
  confirmDeleteMessage: string;
  noData: string;
  page: string;
  of: string;
  items: string;
  total: string;
  notifications: string;
  messages: string;
  refresh: string;
  darkMode: string;
  lightMode: string;
  myProfile: string;
  accountSettings: string;
  activityLog: string;
  personalInformation: string;
  security: string;
  preferences: string;
  signOut: string;
  userLoadError: string;
  all: string;
  unread: string;
  markAllAsRead: string;
  viewAll: string;
  today: string;
  yesterday: string;
  thisWeek: string;
  thisMonth: string;

  // Loading states
  loadingStates: {
    loading: string;
    loadingData: string;
    loadingContent: string;
    processing: string;
    saving: string;
    uploading: string;
    downloading: string;
    initializing: string;
    fetchingData: string;
    refreshing: string;
    searching: string;
    filtering: string;
    preparing: string;
    validating: string;
    submitting: string;
  };

  // Empty states
  emptyStates: {
    noData: string;
    noResults: string;
    noResultsFound: string;
    noItemsFound: string;
    emptyList: string;
    noContent: string;
    noFiles: string;
    noNotifications: string;
    noMessages: string;
    noStudents: string;
    noInstructors: string;
    noAppointments: string;
    noCourses: string;
    noVehicles: string;
    noPayments: string;
    noBenefactors: string;
    createFirst: string;
    getStarted: string;
    addItems: string;
    uploadFiles: string;
    tryDifferentSearch: string;
    clearFilters: string;
  };

  // Status messages
  statusMessages: {
    active: string;
    inactive: string;
    pending: string;
    completed: string;
    cancelled: string;
    scheduled: string;
    inProgress: string;
    approved: string;
    rejected: string;
    draft: string;
    published: string;
    archived: string;
    enabled: string;
    disabled: string;
    online: string;
    offline: string;
    available: string;
    unavailable: string;
    connected: string;
    disconnected: string;
    synchronized: string;
    syncing: string;
    failed: string;
    success: string;
    warning: string;
    error: string;
    info: string;
  };

  // Help texts
  helpTexts: {
    selectOption: string;
    requiredField: string;
    optionalField: string;
    chooseFile: string;
    dragDropFiles: string;
    maxFileSize: string;
    allowedFormats: string;
    searchPlaceholder: string;
    filterPlaceholder: string;
    selectDate: string;
    selectTime: string;
    enterValue: string;
    clickToEdit: string;
    doubleClickToEdit: string;
    unsavedChanges: string;
    saveChanges: string;
    discardChanges: string;
    confirmAction: string;
    cannotUndo: string;
  };

  // Information banners
  informationBanners: {
    welcome: string;
    beta: string;
    maintenance: string;
    newFeature: string;
    updateAvailable: string;
    offlineMode: string;
    connectionLost: string;
    connectionRestored: string;
    dataOutdated: string;
    refreshRecommended: string;
    lowStorage: string;
    backupReminder: string;
    sessionExpiring: string;
    sessionExpired: string;
  };

  // Dialog and Modal translations
  dialogs: {
    // Action buttons
    buttons: {
      delete: string;
      archive: string;
      restore: string;
      cancel: string;
      confirm: string;
      save: string;
      close: string;
      back: string;
      next: string;
      book: string;
    };

    // Common titles
    titles: {
      delete: string;
      archive: string;
      restore: string;
      confirm: string;
      warning: string;
      error: string;
      success: string;
      info: string;
    };

    // Common confirmation messages
    confirmations: {
      delete: string;
      deleteWithId: string;
      deletePermanent: string;
      deletePermanentWithId: string;
      archive: string;
      archiveWithId: string;
      restore: string;
      restoreWithId: string;
      continueAction: string;
      proceedWithCaution: string;
      actionCannotBeUndone: string;
    };

    // Error messages for operations
    errors: {
      deleteError: string;
      archiveError: string;
      restoreError: string;
      generalError: string;
    };
  };

  // Toast messages
  toast: {
    success: {
      deleted: string;
      archived: string;
      restored: string;
      saved: string;
      updated: string;
      created: string;
      createdSuccessfully: string;
      updatedSuccessfully: string;
      booked: string;
      bookingSuccessful: string;
      creditUpdated: string;
      copiedToClipboard: string;
      appointmentCancelled: string;
      appointmentCompleted: string;
      appointmentBooked: string;
      creditProcessed: string;
      accountCredited: string;
      fileDeleted: string;
      fileDownloading: string;
      linkCopied: string;
      addedToFeatured: string;
      removedFromFeatured: string;
    };
    errors: {
      deleteError: string;
      deleteFailed: string;
      archiveError: string;
      archiveFailed: string;
      restoreError: string;
      restoreFailed: string;
      saveError: string;
      updateFailed: string;
      createFailed: string;
      saveFailed: string;
      loadError: string;
      loadImages: string;
      loadingError: string;
      fetchError: string;
      fetchingError: string;
      fetchAvailableTimes: string;
      fetchAvailableDays: string;
      fetchAvailableAppointments: string;
      loadFormData: string;
      appointmentBooking: string;
      bookingProblem: string;
      deleteAppointment: string;
      completingAppointment: string;
      loadInstructors: string;
      loadCourse: string;
      bookingError: string;
      generalError: string;
      loadVehicles: string;
      loadAppointmentTypes: string;
      loadStudent: string;
      loadPaymentTypes: string;
      loadStatistics: string;
      deleteFile: string;
      downloadFile: string;
      addToFeatured: string;
      removeFromFeatured: string;
      saveChanges: string;
      createVehicle: string;
      loadResources: string;
      loadAppointments: string;
      requestFailed: string;
      saveDataError: string;
      fileTypeNotSupported: string;
      heicConversionFailed: string;
      imageNotDisplayed: string;
    };
  };

  // Entity names
  entities: {
    student: string;
    students: string;
    benefactor: string;
    benefactors: string;
    course: string;
    courses: string;
    instructor: string;
    instructors: string;
    appointment: string;
    appointments: string;
    exam: string;
    exams: string;
    payment: string;
    payments: string;
    credit: string;
    credits: string;
  };

  // Entity operations
  operations: {
    benefactor: {
      createSuccess: string;
      updateSuccess: string;
      createError: string;
      selectPlaceholder: string;
    };
    student: {
      archivedSuccess: string;
    };
    course: {
      restoreError: string;
    };
    file: {
      deleteFiles: string;
      uploadFiles: string;
      uploadPlaceholder: string;
    };
  };

  // Table component translations
  table: {
    selected: string;
    deleteWarning: string;
    actions: {
      edit: string;
      delete: string;
      archive: string;
      restore: string;
      view: string;
      duplicate: string;
      export: string;
    };
    status: {
      active: string;
      inactive: string;
      archived: string;
      pending: string;
      approved: string;
      rejected: string;
    };
  };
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
  signIn: string;
  signUp: string;
  signOut: string;
  login: string;
  logout: string;
  signup: string;
  password: string;
  confirmPassword: string;
  forgotPassword: string;
  resetPassword: string;
  rememberMe: string;
  fullName: string;
  username: string;
  gender: string;
  createAccount: string;
  alreadyHaveAccount: string;
  dontHaveAccount: string;
  termsAndConditions: string;
  privacyPolicy: string;
  acceptTerms: string;
  loginSuccess: string;
  loginError: string;
  registrationSuccess: string;
  registrationError: string;
  invalidCredentials: string;
  passwordTooShort: string;
  passwordsDoNotMatch: string;
  emailRequired: string;
  passwordRequired: string;
  invalidEmail: string;

  pages: {
    signIn: {
      title: string;
      subtitle: string;
      formTitle: string;
      fields: {
        email: {
          label: string;
          placeholder: string;
        };
        password: {
          label: string;
          placeholder: string;
        };
      };
      buttons: {
        signIn: string;
        redirecting: string;
      };
      links: {
        forgotPassword: string;
      };
      footer: {
        noAccount: string;
        signUpLink: string;
      };
      messages: {
        redirecting: string;
      };
      errors: {
        rateLimited: string;
        accountDeactivated: string;
        invalidCredentials: string;
        accountNotFound: string;
        authenticationFailed: string;
        loginFailed: string;
        unexpectedError: string;
      };
    };
    signUp: {
      title: string;
      subtitle: string;
      formTitle: string;
      fields: {
        firstName: {
          label: string;
          placeholder: string;
        };
        lastName: {
          label: string;
          placeholder: string;
        };
        email: {
          label: string;
          placeholder: string;
        };
        password: {
          label: string;
          placeholder: string;
        };
        confirmPassword: {
          label: string;
          placeholder: string;
        };
      };
      buttons: {
        signUp: string;
        creating: string;
      };
      footer: {
        haveAccount: string;
        signInLink: string;
      };
      terms: {
        agreement: string;
        termsLink: string;
        and: string;
        privacyLink: string;
      };
      messages: {
        success: string;
        redirecting: string;
      };
      errors: {
        emailExists: string;
        passwordsDoNotMatch: string;
        registrationFailed: string;
        unexpectedError: string;
      };
    };
    forgotPassword: {
      title: string;
      subtitle: string;
      fields: {
        email: {
          label: string;
          placeholder: string;
        };
      };
      buttons: {
        sendReset: string;
        sending: string;
      };
      links: {
        backToSignIn: string;
      };
      messages: {
        success: string;
        emailSent: string;
      };
      errors: {
        emailNotFound: string;
        sendFailed: string;
        unexpectedError: string;
      };
    };
    resetPassword: {
      title: string;
      subtitle: string;
      newPassword: string;
      confirmNewPassword: string;
      passwordMinLength: string;
      resetButton: string;
      resetting: string;
      noValidToken: string;
      passwordResetSuccess: string;
      passwordResetError: string;
      errorOccurred: string;
      invalidOrExpiredToken: string;
      invalidResetLinkTitle: string;
      requestNewResetLink: string;
      backToSignIn: string;
      successTitle: string;
      successMessage: string;
    };
    otp: {
      title: string;
      subtitle: string;
      fields: {
        code: {
          label: string;
          placeholder: string;
        };
      };
      buttons: {
        verify: string;
        verifying: string;
        resend: string;
      };
      messages: {
        codeSent: string;
        codeResent: string;
        success: string;
      };
      errors: {
        invalidCode: string;
        expiredCode: string;
        resendFailed: string;
        verificationFailed: string;
      };
    };
  };

  // Social login translations
  socialLogin: {
    google: string;
    facebook: string;
    separatorSignIn: string;
    separatorSignUp: string;
  };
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

export interface PagesTranslations {
  notFound: {
    title: string;
    backToHome: string;
  };
  comingSoon: {
    title: string;
    subtitle: string;
    subscribeTitle: string;
  };
  maintenance: {
    title: string;
    subtitle: string;
    subscribeTitle: string;
  };
  accessDenied: {
    title: string;
    subtitle: string;
    backToHome: string;
  };
  expiredToken: {
    title: string;
    subtitle: string;
    signIn: string;
  };
}

export interface TranslationResources {
  navigation: NavigationTranslations;
  common: CommonTranslations;
  auth: AuthTranslations;
  dashboard: DashboardTranslations;
  forms: FormsTranslations;
  errors: ErrorTranslations;
  pages: PagesTranslations;
}

// Helper type to create nested key paths
type NestedKeyOf<ObjectType extends object> = {
  [Key in keyof ObjectType & (string | number)]: ObjectType[Key] extends object
    ? `${Key}` | `${Key}.${NestedKeyOf<ObjectType[Key]>}`
    : `${Key}`;
}[keyof ObjectType & (string | number)];

// Type-safe translation key paths for each namespace
export type NavigationKeys = NestedKeyOf<NavigationTranslations>;
export type CommonKeys = NestedKeyOf<CommonTranslations>;
export type AuthKeys = NestedKeyOf<AuthTranslations>;
export type DashboardKeys = NestedKeyOf<DashboardTranslations>;
export type FormsKeys = NestedKeyOf<FormsTranslations>;
export type ErrorKeys = NestedKeyOf<ErrorTranslations>;
export type PagesKeys = NestedKeyOf<PagesTranslations>;

// Generic type-safe translation function
export type TypeSafeTranslationFunction<T extends keyof TranslationResources> =
  (key: NestedKeyOf<TranslationResources[T]>, options?: any) => string;
