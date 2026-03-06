'use client';

import { useMemo } from 'react';
import { routes } from '@/config/routes';
import useAuth from '@/hooks/use-auth';
import {
  useNavigationTranslation,
  useCommonTranslation,
} from '@/hooks/use-translation';
import { isMenuItemAccessible } from '@/utils/permission-matcher';

/**
 * Search link item type
 */
export interface SearchLinkItem {
  /** Display name (translated) */
  name: string;
  /** Navigation href (optional - if missing, this is a section label) */
  href?: string;
  /** Search aliases for multilingual search support */
  aliases?: string[];
}

/**
 * Configuration for a search link
 * Used internally to build the links array
 */
interface SearchLinkConfig {
  /** Translation key in navigation namespace */
  translationKey: string;
  /** Route path or undefined for section labels */
  href?: string;
  /** Additional search aliases (both languages) */
  aliases?: string[];
}

/**
 * Hook to generate search links with i18n support and permission filtering
 *
 * Features:
 * - Translates display names using navigation translations
 * - Filters links based on user permissions
 * - Provides search aliases for multilingual search (German/English)
 * - Groups links by category with section labels
 *
 * @returns Array of search link items with translated names
 *
 * @example
 * ```tsx
 * const searchLinks = useSearchLinks();
 * const filtered = searchLinks.filter(item =>
 *   item.name.toLowerCase().includes(searchText) ||
 *   item.aliases?.some(alias => alias.toLowerCase().includes(searchText))
 * );
 * ```
 */
export function useSearchLinks(): SearchLinkItem[] {
  const { t } = useNavigationTranslation();
  const { t: tCommon } = useCommonTranslation();
  const { permissions, account, isAuthenticated } = useAuth();

  return useMemo(() => {
    // If not authenticated, return empty array
    if (!isAuthenticated) {
      return [];
    }

    /**
     * Link configuration with translation keys and routes
     * Section labels have no href
     */
    const linkConfigs: SearchLinkConfig[] = [
      // === HOME SECTION ===
      {
        translationKey: 'sectionLabels.overview',
        aliases: ['home', 'startseite', 'übersicht', 'overview'],
      },
      {
        translationKey: 'menu.drivingSchool',
        href: routes.drivingSchool,
        aliases: ['fahrschule', 'driving school', 'dashboard', 'home'],
      },

      // === FS MANAGER SECTION ===
      {
        translationKey: 'sectionLabels.appsKit',
        aliases: ['apps', 'applications', 'anwendungen'],
      },
      // Students
      {
        translationKey: 'fsManager.students',
        href: routes.fsManager.students.index,
        aliases: ['fahrschüler', 'students', 'schüler', 'pupils'],
      },
      {
        translationKey: 'search.createStudent',
        href: routes.fsManager.students.create,
        aliases: [
          'fahrschüler anlegen',
          'create student',
          'neuer fahrschüler',
          'new student',
        ],
      },
      // Instructors
      {
        translationKey: 'fsManager.instructors',
        href: routes.fsManager.instructors.index,
        aliases: ['fahrlehrer', 'instructors', 'lehrer', 'teachers'],
      },
      {
        translationKey: 'search.createInstructor',
        href: routes.fsManager.instructors.create,
        aliases: [
          'fahrlehrer anlegen',
          'create instructor',
          'neuer fahrlehrer',
          'new instructor',
        ],
      },
      // Vehicles
      {
        translationKey: 'fsManager.vehicles',
        href: routes.fsManager.vehicles.index,
        aliases: ['fahrzeuge', 'vehicles', 'autos', 'cars'],
      },
      {
        translationKey: 'search.createVehicle',
        href: routes.fsManager.vehicles.create,
        aliases: [
          'fahrzeug anlegen',
          'create vehicle',
          'neues fahrzeug',
          'new vehicle',
        ],
      },
      // Calendar
      {
        translationKey: 'fsManager.calendar',
        href: routes.fsManager.calendar,
        aliases: [
          'kalender',
          'calendar',
          'termine',
          'appointments',
          'schedule',
        ],
      },
      // Cost Carriers
      {
        translationKey: 'fsManager.costCarriers',
        href: routes.fsManager.costCarriers.index,
        aliases: ['kostenträger', 'cost carriers', 'benefactors', 'sponsors'],
      },
      {
        translationKey: 'search.createCostCarrier',
        href: routes.fsManager.costCarriers.create,
        aliases: [
          'kostenträger anlegen',
          'create cost carrier',
          'neuer kostenträger',
          'new cost carrier',
        ],
      },
      // Exam Planner
      {
        translationKey: 'fsManager.examPlanner',
        href: routes.fsManager.examPlanner.index,
        aliases: [
          'prüfungsplaner',
          'exam planner',
          'prüfungen',
          'exams',
          'tests',
        ],
      },
      // Course Planner
      {
        translationKey: 'fsManager.coursePlanner',
        href: routes.fsManager.coursePlanner.index,
        aliases: [
          'kursplanner',
          'course planner',
          'kurse',
          'courses',
          'theory',
        ],
      },
      // Contacts (Standalone App)
      {
        translationKey: 'contacts',
        href: routes.contacts.index,
        aliases: [
          'kontakte',
          'contacts',
          'adressbuch',
          'address book',
          'personen',
          'people',
        ],
      },
      // Requests
      {
        translationKey: 'search.leaveRequests',
        href: routes.fsManager.requests.leaveRequests,
        aliases: [
          'urlaubsanträge',
          'leave requests',
          'urlaub',
          'leave',
          'abwesenheit',
          'absence',
        ],
      },
      {
        translationKey: 'search.deletionRequests',
        href: routes.fsManager.requests.deletionRequests,
        aliases: [
          'löschungsanfragen',
          'deletion requests',
          'löschanfragen',
          'delete requests',
        ],
      },

      // === FINSUITE SECTION ===
      {
        translationKey: 'fsManager.finSuite',
        href: routes.fsManager.finSuite.index,
        aliases: [
          'finsuite',
          'finanzen',
          'finance',
          'accounting',
          'buchhaltung',
        ],
      },
      {
        translationKey: 'search.priceList',
        href: routes.fsManager.finSuite.priceList.index,
        aliases: ['preisliste', 'price list', 'prices', 'preise', 'tarife'],
      },
      {
        translationKey: 'search.trainingHours',
        href: routes.fsManager.finSuite.trainingHours.index,
        aliases: ['ausbildungsstunden', 'training hours', 'stunden', 'hours'],
      },
      {
        translationKey: 'search.documents',
        href: routes.fsManager.finSuite.documents.index,
        aliases: ['dokumente', 'documents', 'files', 'dateien'],
      },
      {
        translationKey: 'search.invoices',
        href: routes.fsManager.finSuite.invoices,
        aliases: ['rechnungen', 'invoices', 'bills', 'billing'],
      },
      {
        translationKey: 'search.overdueInvoices',
        href: routes.fsManager.finSuite.overdueInvoices,
        aliases: [
          'offene rechnungen',
          'overdue invoices',
          'outstanding',
          'ausstehend',
        ],
      },
      // Coupons
      {
        translationKey: 'search.coupons',
        href: routes.fsManager.finSuite.coupons,
        aliases: ['gutscheine', 'coupons', 'rabatt', 'discount'],
      },
      // Cost Estimates
      {
        translationKey: 'search.costEstimates',
        href: routes.fsManager.finSuite.costEstimates.index,
        aliases: [
          'kostenvoranschläge',
          'cost estimates',
          'angebote',
          'estimates',
        ],
      },
      // Reconciliation
      {
        translationKey: 'search.reconciliation',
        href: routes.fsManager.finSuite.reconciliation.index,
        aliases: ['abgleich', 'reconciliation', 'abstimmung', 'matching'],
      },
      // Document Templates
      {
        translationKey: 'search.documentTemplates',
        href: routes.fsManager.finSuite.documentConfig.index,
        aliases: [
          'dokumentvorlagen',
          'document templates',
          'vorlagen',
          'document config',
        ],
      },
      // FinSuite Settings
      {
        translationKey: 'search.finSuiteSettings',
        href: routes.fsManager.finSuite.settings,
        aliases: [
          'finsuite-einstellungen',
          'finsuite settings',
          'finanzeinstellungen',
          'finance settings',
        ],
      },

      // === EMAIL SECTION ===
      {
        translationKey: 'search.email',
        href: routes.email.home,
        aliases: ['e-mail', 'email', 'posteingang', 'inbox', 'nachrichten'],
      },
      {
        translationKey: 'search.emailCompose',
        href: routes.email.compose,
        aliases: [
          'e-mail verfassen',
          'compose email',
          'neue e-mail',
          'new email',
        ],
      },
      {
        translationKey: 'search.emailTemplates',
        href: routes.email.templates,
        aliases: [
          'e-mail-vorlagen',
          'email templates',
          'vorlagen',
          'templates',
        ],
      },
      {
        translationKey: 'search.emailSettings',
        href: routes.email.settings,
        aliases: [
          'e-mail-einstellungen',
          'email settings',
          'e-mail konten',
          'email accounts',
        ],
      },

      // === INVOICE SECTION (Standalone) ===
      {
        translationKey: 'search.standaloneInvoices',
        href: routes.invoice.home,
        aliases: [
          'rechnungen',
          'invoices',
          'rechnungsverwaltung',
          'invoice management',
        ],
      },
      {
        translationKey: 'search.createInvoice',
        href: routes.invoice.create,
        aliases: [
          'rechnung erstellen',
          'create invoice',
          'neue rechnung',
          'new invoice',
        ],
      },
      {
        translationKey: 'search.invoiceCustomers',
        href: routes.invoice.customers,
        aliases: ['kunden', 'customers', 'auftraggeber', 'clients'],
      },
      {
        translationKey: 'search.invoiceProducts',
        href: routes.invoice.products,
        aliases: ['produkte', 'products', 'leistungen', 'services'],
      },
      {
        translationKey: 'search.invoiceSettings',
        href: routes.invoice.settings,
        aliases: [
          'rechnungseinstellungen',
          'invoice settings',
          'zahlungseinstellungen',
          'payment settings',
        ],
      },

      // === FILE MANAGER SECTION ===
      {
        translationKey: 'search.fileManager',
        href: routes.file.manager,
        aliases: [
          'datei-manager',
          'file manager',
          'dateien',
          'files',
          'uploads',
          'dokumente',
        ],
      },

      // === MASTER DATA SECTION ===
      {
        translationKey: 'sectionLabels.masterData',
        aliases: ['stammdaten', 'master data', 'base data', 'configuration'],
      },
      {
        translationKey: 'fsManager.masterData',
        href: routes.fsManager.masterData.index,
        aliases: ['stammdaten', 'master data', 'konfiguration'],
      },
      // Branches
      {
        translationKey: 'pageHeaders.branches',
        href: routes.fsManager.masterData.branches.index,
        aliases: ['filialen', 'branches', 'niederlassungen', 'locations'],
      },
      // Classes
      {
        translationKey: 'pageHeaders.classes',
        href: routes.fsManager.masterData.classes.index,
        aliases: [
          'klassen',
          'classes',
          'führerscheinklassen',
          'license classes',
        ],
      },
      // Payment Methods
      {
        translationKey: 'pageHeaders.paymentMethods',
        href: routes.fsManager.masterData.paymentMethods.index,
        aliases: [
          'zahlungsarten',
          'payment methods',
          'zahlungsmethoden',
          'payments',
        ],
      },
      // TÜV
      {
        translationKey: 'search.tuv',
        href: routes.fsManager.masterData.tuv.index,
        aliases: ['tüv', 'tuv', 'prüfstelle', 'testing center'],
      },
      // Lesson Templates
      {
        translationKey: 'pageHeaders.lessonTemplates',
        href: routes.fsManager.masterData.lessonTemplates.index,
        aliases: [
          'unterrichtsvorlagen',
          'lesson templates',
          'vorlagen',
          'templates',
        ],
      },
      // Credit Rules
      {
        translationKey: 'pageHeaders.creditRules',
        href: routes.fsManager.masterData.creditRules.index,
        aliases: ['anrechnungsregeln', 'credit rules', 'anrechnung', 'credits'],
      },
      // Company Settings
      {
        translationKey: 'pageHeaders.companySettings',
        href: routes.fsManager.masterData.companySettings.index,
        aliases: [
          'unternehmen',
          'company settings',
          'firmeneinstellungen',
          'company',
        ],
      },

      // === ACCOUNT SECTION ===
      {
        translationKey: 'sectionLabels.account',
        aliases: ['konto', 'account', 'benutzerkonto', 'profile'],
      },
      {
        translationKey: 'search.personalInformation',
        href: routes.account.personalInformation,
        aliases: [
          'persönliche informationen',
          'personal information',
          'profil',
          'profile',
        ],
      },
      {
        translationKey: 'search.profileSettings',
        href: routes.account.profileSettings,
        aliases: [
          'kontoeinstellungen',
          'account settings',
          'profile settings',
          'einstellungen',
        ],
      },
      {
        translationKey: 'search.rolesPermissions',
        href: routes.account.rolePermission,
        aliases: [
          'benutzer',
          'users',
          'rollen',
          'roles',
          'berechtigungen',
          'permissions',
        ],
      },
      // Password
      {
        translationKey: 'search.password',
        href: routes.account.password,
        aliases: [
          'passwort',
          'password',
          'kennwort',
          'passwort ändern',
          'change password',
        ],
      },
      // Security
      {
        translationKey: 'search.security',
        href: routes.account.security,
        aliases: [
          'sicherheit',
          'security',
          '2fa',
          'zwei-faktor',
          'two-factor',
        ],
      },
      // Notification Preferences
      {
        translationKey: 'search.notifications',
        href: routes.account.notificationPreference,
        aliases: [
          'benachrichtigungen',
          'notifications',
          'benachrichtigungseinstellungen',
          'notification preferences',
        ],
      },
      // Activity Log
      {
        translationKey: 'search.activityLog',
        href: routes.account.activityLog,
        aliases: [
          'aktivitätsprotokoll',
          'activity log',
          'protokoll',
          'log',
          'audit',
        ],
      },

      // === SETTINGS SECTION ===
      {
        translationKey: 'sectionLabels.settings',
        aliases: [
          'einstellungen',
          'settings',
          'konfiguration',
          'configuration',
        ],
      },
      {
        translationKey: 'search.appSettings',
        href: routes.settings.index,
        aliases: [
          'app-einstellungen',
          'app settings',
          'anwendungseinstellungen',
        ],
      },
      {
        translationKey: 'settings.dataRetention',
        href: routes.settings.dataRetention,
        aliases: [
          'datenaufbewahrung',
          'data retention',
          'datenspeicherung',
          'gdpr',
        ],
      },

      // === HELP CENTER SECTION ===
      {
        translationKey: 'sectionLabels.helpCenter',
        aliases: ['hilfe', 'help', 'hilfecenter', 'help center', 'support'],
      },
      {
        translationKey: 'search.helpCenter',
        href: routes.helpCenter.index,
        aliases: ['hilfecenter', 'help center', 'hilfe', 'help'],
      },
      {
        translationKey: 'search.faqs',
        href: routes.helpCenter.faqs,
        aliases: [
          'häufige fragen',
          'faqs',
          'fragen',
          'questions',
          'faq',
        ],
      },
      {
        translationKey: 'search.guides',
        href: routes.helpCenter.guides,
        aliases: ['anleitungen', 'guides', 'tutorials', 'anleitung', 'guide'],
      },
      {
        translationKey: 'search.support',
        href: routes.helpCenter.support,
        aliases: ['support', 'kontakt', 'contact', 'hilfe', 'help'],
      },
    ];

    /**
     * Build search links with translations and filter by permissions
     */
    const links: SearchLinkItem[] = [];
    let currentSectionHasItems = false;
    let pendingSectionLabel: SearchLinkItem | null = null;

    for (const config of linkConfigs) {
      // Try to get translation, fall back to key
      let name: string;
      try {
        name = t(config.translationKey as any);
        // If translation returns the key itself, try common translations
        if (name === config.translationKey) {
          name = tCommon(config.translationKey as any);
        }
      } catch {
        // Fallback: extract last part of key and capitalize
        const keyParts = config.translationKey.split('.');
        name = keyParts[keyParts.length - 1]
          .replace(/([A-Z])/g, ' $1')
          .replace(/^./, (str) => str.toUpperCase())
          .trim();
      }

      // Check if this is a section label (no href)
      const isLabel = !config.href;

      if (isLabel) {
        // If previous section had items, add the pending label
        if (pendingSectionLabel && currentSectionHasItems) {
          links.push(pendingSectionLabel);
        }
        // Store this label as pending
        pendingSectionLabel = {
          name,
          aliases: config.aliases,
        };
        currentSectionHasItems = false;
      } else {
        // Check if user has permission to access this route
        if (
          config.href &&
          isMenuItemAccessible(config.href, permissions, account)
        ) {
          // If this is the first accessible item after a section label, add the label
          if (pendingSectionLabel && !currentSectionHasItems) {
            links.push(pendingSectionLabel);
            currentSectionHasItems = true;
          }

          links.push({
            name,
            href: config.href,
            aliases: config.aliases,
          });
        }
      }
    }

    return links;
  }, [t, tCommon, permissions, account, isAuthenticated]);
}

/**
 * Filter search links based on search text
 * Searches both display name and aliases
 *
 * @param links - Array of search links
 * @param searchText - Search query (case-insensitive)
 * @returns Filtered array of matching links
 */
export function filterSearchLinks(
  links: SearchLinkItem[],
  searchText: string
): SearchLinkItem[] {
  if (!searchText || searchText.length === 0) {
    return links;
  }

  const normalizedSearch = searchText.toLowerCase().trim();

  return links.filter((item) => {
    // Check display name
    if (item.name.toLowerCase().includes(normalizedSearch)) {
      return true;
    }

    // Check aliases
    if (
      item.aliases?.some((alias) =>
        alias.toLowerCase().includes(normalizedSearch)
      )
    ) {
      return true;
    }

    // Section labels should only appear if they have matching items after them
    // This is handled by the hook itself, but keep labels for full list
    if (!item.href) {
      return true;
    }

    return false;
  });
}

export default useSearchLinks;
