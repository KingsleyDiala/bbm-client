export const routes = {
  home: '/fahrschule',
  fahrschule: '/fahrschule',
  fsManager: {
    fahrschueler: {
      index: '/fs-manager/fahrschueler',
      create: '/fs-manager/fahrschueler/anlegen',
      details: (id: string) => `/fs-manager/fahrschueler/${id}`,
      update: (id: string) => `/fs-manager/fahrschueler/${id}/bearbeiten`,
    },
    fahrlehrer: {
      index: '/fs-manager/fahrlehrer',
      create: '/fs-manager/fahrlehrer/anlegen',
      details: (id: string) => `/fs-manager/fahrlehrer/${id}`,
      update: (id: string) => `/fs-manager/fahrlehrer/${id}/bearbeiten`,
    },
    weiterbildung: '/fs-manager/weiterbildung',
    kostentraeger: {
      index: '/fs-manager/kostentraeger',
      create: '/fs-manager/kostentraeger/anlegen',
      update: (id: string) => `/fs-manager/kostentraeger/${id}/bearbeiten`,
    },
    fahrzeuge: {
      index: '/fs-manager/fahrzeuge',
      create: '/fs-manager/fahrzeuge/anlegen',
      details: (id: string) => `/fs-manager/fahrzeuge/${id}`,
      update: (id: string) => `/fs-manager/fahrzeuge/${id}/bearbeiten`,
    },
    calendar: '/fs-manager/kalender',
    kursplanner: {
      index: '/fs-manager/kursplanner',
      create: '/fs-manager/kursplanner/anlegen',
      update: (id: string) => `/fs-manager/kursplanner/${id}/bearbeiten`,
    },
    pruefungsplaner: {
      index: '/fs-manager/pruefungsplaner',
      create: '/fs-manager/pruefungsplaner/anlegen',
      update: (id: string) => `/fs-manager/pruefungsplaner/${id}/bearbeiten`,
    },
    kontrolle: '/fs-manager/kontrolle',
    erfassung: '/fs-manager/erfassung',
    dataSuite: '/fs-manager/datasuite',
    finSuite: {
      index: '/fs-manager/finsuite',
      priceList: {
        index: '/fs-manager/finsuite/preisliste',
        create: '/fs-manager/finsuite/preisliste/anlegen',
        update: (id: string) =>
          `/fs-manager/finsuite/preisliste/${id}/bearbeiten`,
      },
      trainingHours: {
        index: '/fs-manager/finsuite/ausbildungsstunden',
        create: '/fs-manager/finsuite/ausbildungsstunden/anlegen',
        update: (id: string) =>
          `/fs-manager/finsuite/ausbildungsstunden/${id}/bearbeiten`,
      },
      documents: {
        index: '/fs-manager/finsuite/dokumente',
        create: '/fs-manager/finsuite/dokumente/anlegen',
        update: (id: string) =>
          `/fs-manager/finsuite/dokumente/${id}/bearbeiten`,
      },
      documentConfig: {
        index: '/fs-manager/finsuite/dokument-konfiguration',
        create: '/fs-manager/finsuite/dokument-konfiguration/anlegen',
        update: (id: string) =>
          `/fs-manager/finsuite/dokument-konfiguration/${id}/bearbeiten`,
      },
      overdueInvoices: '/fs-manager/finsuite/offene-rechnungen',
      invoices: '/fs-manager/finsuite/rechnungen',
      settings: '/fs-manager/finsuite/einstellungen',
      reconciliation: {
        index: '/fs-manager/finsuite/abstimmung',
        discrepancies: '/fs-manager/finsuite/abstimmung/diskrepanzen',
        runs: '/fs-manager/finsuite/abstimmung/laeufe',
      },
    },
    stammdaten: {
      index: '/fs-manager/stammdaten',
      branches: {
        index: '/fs-manager/stammdaten/filialen',
        create: '/fs-manager/stammdaten/filialen/anlegen',
        update: (id: string) =>
          `/fs-manager/stammdaten/filialen/${id}/bearbeiten`,
      },
      classes: {
        index: '/fs-manager/stammdaten/klassen',
        create: '/fs-manager/stammdaten/klassen/anlegen',
        update: (id: string) =>
          `/fs-manager/stammdaten/klassen/${id}/bearbeiten`,
      },
      paymentMethods: {
        index: '/fs-manager/stammdaten/zahlungsart',
        create: '/fs-manager/stammdaten/zahlungsart/anlegen',
        update: (id: string) =>
          `/fs-manager/stammdaten/zahlungsart/${id}/bearbeiten`,
      },
      tuv: {
        index: '/fs-manager/stammdaten/tuv',
        create: '/fs-manager/stammdaten/tuv/anlegen',
        update: (id: string) => `/fs-manager/stammdaten/tuv/${id}/bearbeiten`,
      },
      lessonTemplates: {
        index: '/fs-manager/stammdaten/lesson-templates',
      },
      creditRules: {
        index: '/fs-manager/stammdaten/anrechnungsregeln',
        create: '/fs-manager/stammdaten/anrechnungsregeln/anlegen',
        update: (id: string) =>
          `/fs-manager/stammdaten/anrechnungsregeln/${id}/bearbeiten`,
      },
      companySettings: {
        index: '/fs-manager/stammdaten/unternehmen',
      },
    },
  },
  eCommerce: {
    dashboard: '/ecommerce',
    products: '/ecommerce/products',
    createProduct: '/ecommerce/products/create',
    productDetails: (slug: string) => `/ecommerce/products/${slug}`,
    ediProduct: (slug: string) => `/ecommerce/products/${slug}/edit`,
    categories: '/ecommerce/categories',
    createCategory: '/ecommerce/categories/create',
    editCategory: (id: string) => `/ecommerce/categories/${id}/edit`,
    orders: '/ecommerce/orders',
    createOrder: '/ecommerce/orders/create',
    orderDetails: (id: string) => `/ecommerce/orders/${id}`,
    editOrder: (id: string) => `/ecommerce/orders/${id}/edit`,
    reviews: '/ecommerce/reviews',
    shop: '/ecommerce/shop',
    cart: '/ecommerce/cart',
    checkout: '/ecommerce/checkout',
    trackingId: (id: string) => `/ecommerce/tracking/${id}`,
  },
  searchAndFilter: {
    realEstate: '/search/real-estate',
    nft: '/search/nft',
    flight: '/search/flight',
  },
  support: {
    dashboard: '/support',
    inbox: '/support/inbox',
    supportCategory: (category: string) => `/support/inbox/${category}`,
    messageDetails: (id: string) => `/support/inbox/${id}`,
    snippets: '/support/snippets',
    createSnippet: '/support/snippets/create',
    viewSnippet: (id: string) => `/support/snippets/${id}`,
    editSnippet: (id: string) => `/support/snippets/${id}/edit`,
    templates: '/support/templates',
    createTemplate: '/support/templates/create',
    viewTemplate: (id: string) => `/support/templates/${id}`,
    editTemplate: (id: string) => `/support/templates/${id}/edit`,
  },
  logistics: {
    dashboard: '/logistics',
    shipmentList: '/logistics/shipments',
    customerProfile: '/logistics/customer-profile',
    createShipment: '/logistics/shipments/create',
    editShipment: (id: string) => `/logistics/shipments/${id}/edit`,
    shipmentDetails: (id: string) => `/logistics/shipments/${id}`,
    tracking: (id: string) => `/logistics/tracking/${id}`,
  },
  executive: {
    dashboard: '/executive',
  },
  analytics: '/analytics',
  file: {
    dashboard: '/file',
    manager: '/file-manager',
    upload: '/file-manager/upload',
    create: '/file-manager/create',
  },
  pos: {
    index: '/point-of-sale',
  },
  eventCalendar: '/event-calendar',
  rolesPermissions: '/roles-permissions',
  invoice: {
    home: '/invoice',
    create: '/invoice/create',
    details: (id: string) => `/invoice/${id}`,
    edit: (id: string) => `/invoice/${id}/edit`,
  },
  widgets: {
    cards: '/widgets/cards',
    icons: '/widgets/icons',
    charts: '/widgets/charts',
    maps: '/widgets/maps',
    banners: '/widgets/banners',
  },
  tables: {
    basic: '/tables/basic',
    collapsible: '/tables/collapsible',
    enhanced: '/tables/enhanced',
    pagination: '/tables/pagination',
    search: '/tables/search',
    stickyHeader: '/tables/sticky-header',
  },
  multiStep: '/multi-step',
  forms: {
    profileSettings: '/forms/profile-settings',
    notificationPreference: '/forms/profile-settings/notification',
    personalInformation: '/forms/profile-settings/profile',
    newsletter: '/forms/newsletter',
  },
  account: {
    profileSettings: '/account/profile-settings',
    notificationPreference: '/account/profile-settings/notification',
    personalInformation: '/account/profile-settings/personal-information',
    password: '/account/profile-settings/password',
    users: '/account/profile-settings/users',
    rolePermission: '/roles-permissions',
  },
  einstellungen: {
    index: '/einstellungen',
    dataRetention: '/einstellungen/data-retention',
  },
  settings: {
    layout: '/settings/layout',
    colors: '/settings/colors',
    appearance: '/settings/appearance',
  },
  profile: '/profile',
  welcome: '/welcome',
  comingSoon: '/coming-soon',
  accessDenied: '/access-denied',
  notFound: '/not-found',
  maintenance: '/maintenance',
  blank: '/blank',
  auth: {
    signUp: '/auth/signup',
    // sign in
    signIn: '/auth/sign-in',
    // forgot password
    forgotPassword: '/auth/forgot-password',
    // OTP
    otp: '/auth/otp',
  },
  signIn: '/auth/sign-in',
};
