import { routes } from '@/config/routes';

// Note: do not add href in the label object, it is rendering as label
export const pageLinks = [
  // label start
  {
    name: 'Home',
  },
  // label end
  {
    name: 'Fahrschule',
    href: routes.drivingSchool,
  },

  // label start
  {
    name: 'Apps',
  },
  // label end
  {
    name: 'Fahrschüler',
    href: routes.fsManager.students.index,
  },
  {
    name: 'Fahrschüler anlegen',
    href: routes.fsManager.students.create,
  },
  {
    name: 'Fahrlehrer',
    href: routes.fsManager.instructors.index,
  },
  {
    name: 'Fahrlehrer anlegen',
    href: routes.fsManager.instructors.create,
  },
  {
    name: 'Fahrzeuge',
    href: routes.fsManager.vehicles.index,
  },
  {
    name: 'Fahrzeuge anlegen',
    href: routes.fsManager.vehicles.create,
  },
  {
    name: 'Weiterbildung',
    href: routes.fsManager.furtherTraining,
  },
  {
    name: 'Kostenträger',
    href: routes.fsManager.costCarriers.index,
  },
  {
    name: 'Kostenträger anlegen',
    href: routes.fsManager.costCarriers.create,
  },
  {
    name: 'Prüfungsplaner',
    href: routes.fsManager.examPlanner.index,
  },
  {
    name: 'Prüfungsplaner anlegen',
    href: routes.fsManager.examPlanner.create,
  },
  {
    name: 'Kursplanner',
    href: routes.fsManager.coursePlanner.index,
  },
  {
    name: 'Kursplanner anlegen',
    href: routes.fsManager.coursePlanner.create,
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
    name: 'PriceListen',
    href: routes.fsManager.finSuite.priceList.index,
  },
  {
    name: 'PriceListe anlegen',
    href: routes.fsManager.finSuite.priceList.create,
  },
  {
    name: 'Stammdaten',
    href: routes.fsManager.masterData.index,
  },
  {
    name: 'Filialen',
    href: routes.fsManager.masterData.branches.index,
  },
  {
    name: 'Filiale anlegen',
    href: routes.fsManager.masterData.branches.create,
  },
  {
    name: 'Klassen',
    href: routes.fsManager.masterData.classes.index,
  },
  {
    name: 'Klasse anlegen',
    href: routes.fsManager.masterData.classes.create,
  },
  {
    name: 'Zahlungsmethoden',
    href: routes.fsManager.masterData.paymentMethods.index,
  },
  {
    name: 'Zahlungsmethode anlegen',
    href: routes.fsManager.masterData.paymentMethods.create,
  },
  {
    name: 'TÜV',
    href: routes.fsManager.masterData.tuv.index,
  },
  {
    name: 'TÜV anlegen',
    href: routes.fsManager.masterData.tuv.create,
  },
  // label start
  {
    name: 'Konto',
  },
  // label end
  {
    name: 'Persönliche Informationen',
    href: routes.account.personalInformation,
  },
  {
    name: 'Kontoeinstellungen',
    href: routes.account.profileSettings,
  },
  {
    name: 'Benutzer & Berechtigungen',
    href: routes.account.rolePermission,
  },
  // label start
  {
    name: 'Einstellungen',
  },
  // label end
  {
    name: 'App-Einstellungen',
    href: routes.settings.index,
  },
  {
    name: 'Datenaufbewahrung',
    href: routes.settings.dataRetention,
  },
];
