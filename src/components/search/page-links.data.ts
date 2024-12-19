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
    href: routes.fsManager.fahrschule,
  },

  // label start
  {
    name: 'Apps',
  },
  // label end
  {
    name: 'Fahrschüler',
    href: routes.fsManager.fahrschueler.index,
  },
  {
    name: 'Fahrschüler anlegen',
    href: routes.fsManager.fahrschueler.create,
  },
  {
    name: 'Fahrlehrer',
    href: routes.fsManager.fahrlehrer.index,
  },
  {
    name: 'Fahrlehrer anlegen',
    href: routes.fsManager.fahrlehrer.create,
  },
  {
    name: 'Fahrzeuge',
    href: routes.fsManager.fahrzeuge.index,
  },
  {
    name: 'Fahrzeuge anlegen',
    href: routes.fsManager.fahrzeuge.create,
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
    name: 'Kostenträger anlegen',
    href: routes.fsManager.kostentraeger.create,
  },
  {
    name: 'Prüfungsplaner',
    href: routes.fsManager.pruefungsplaner.index,
  },
  {
    name: 'Prüfungsplaner anlegen',
    href: routes.fsManager.pruefungsplaner.create,
  },
  {
    name: 'Kursplanner',
    href: routes.fsManager.kursplanner.index,
  },
  {
    name: 'Kursplanner anlegen',
    href: routes.fsManager.kursplanner.create,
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
    href: routes.fsManager.stammdaten.index,
  },
  {
    name: 'Filialen',
    href: routes.fsManager.stammdaten.branches.index,
  },
  {
    name: 'Filiale anlegen',
    href: routes.fsManager.stammdaten.branches.create,
  },
  {
    name: 'Klassen',
    href: routes.fsManager.stammdaten.classes.index,
  },
  {
    name: 'Klasse anlegen',
    href: routes.fsManager.stammdaten.classes.create,
  },
  {
    name: 'Zahlungsmethoden',
    href: routes.fsManager.stammdaten.paymentMethods.index,
  },
  {
    name: 'Zahlungsmethode anlegen',
    href: routes.fsManager.stammdaten.paymentMethods.create,
  },
  {
    name: 'TÜV',
    href: routes.fsManager.stammdaten.tuv.index,
  },
  {
    name: 'TÜV anlegen',
    href: routes.fsManager.stammdaten.tuv.create,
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
    href: routes.account.usersPermissions,
  },
  // label start
  {
    name: 'Einstellungen',
  },
  // label end
  {
    name: 'Layout',
    href: routes.settings.layout,
  },
  {
    name: 'Farben',
    href: routes.settings.colors,
  },
  {
    name: 'Erscheinungsbild',
    href: routes.settings.appearance,
  },
];
