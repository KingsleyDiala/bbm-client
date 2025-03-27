// Salutation option
type salutationOptionType = {
  value: string;
  name: string;
  label?: string;
}[];
export const salutationOption: salutationOptionType = [
  {
    value: 'Herr',
    name: 'Herr',
    label: 'Herr',
  },
  {
    value: 'Frau',
    name: 'Frau',
    label: 'Frau',
  },
];

// Professional title option
export const titleOption = [
  {
    value: 'Dr.',
    name: 'Dr.',
    label: 'Dr.',
  },
  {
    value: 'Prof.',
    name: 'Prof.',
    label: 'Prof.',
  },
  {
    value: 'Prof. Dr.',
    name: 'Prof. Dr.',
    label: 'Prof. Dr.',
  },
];

// Branch option
export const branchOption = [
  {
    value: 'Erfurt',
    name: 'Erfurt',
  },
  {
    value: 'Schloßvippach',
    name: 'Schloßvippach',
  },
];

// Class option
export const classOption = [
  {
    value: 'AM',
    name: 'AM',
  },
  {
    value: 'A1',
    name: 'A1',
  },
  {
    value: 'A2',
    name: 'A2',
  },
  {
    value: 'A',
    name: 'A',
  },
  {
    value: 'B',
    name: 'B',
  },
  {
    value: 'BE',
    name: 'BE',
  },
  {
    value: 'B96',
    name: 'B96',
  },
  {
    value: 'C1',
    name: 'C1',
  },
  {
    value: 'C1E',
    name: 'C1E',
  },
  {
    value: 'C',
    name: 'C',
  },
  {
    value: 'CE',
    name: 'CE',
  },
  {
    value: 'D1',
    name: 'D1',
  },
  {
    value: 'D1E',
    name: 'D1E',
  },
  {
    value: 'D',
    name: 'D',
  },
  {
    value: 'DE',
    name: 'DE',
  },
  {
    value: 'L',
    name: 'L',
  },
  {
    value: 'T',
    name: 'T',
  },
];

// Issuing type option
export const issueTypeOption = [
  {
    value: 'Ersterteilung',
    name: 'Ersterteilung',
  },
  {
    value: 'Erweiterung',
    name: 'Erweiterung',
  },
  {
    value: 'Umschreibung',
    name: 'Umschreibung',
  },
  {
    value: 'Umtausch',
    name: 'Umtausch',
  },
  {
    value: 'Fahrschulwechsel',
    name: 'Fahrschulwechsel',
  },
  {
    value: 'Sonstige',
    name: 'Sonstige',
  },
];

// Course option
export const courseOption = [
  {
    value: 'bGQF [23]',
    name: 'bGQF [23]',
  },
  {
    value: 'Dez TH [23]',
    name: 'Dez TH [23]',
  },
  {
    value: 'BKrFQG - Weiterbildung [23]',
    name: 'BKrFQG - Weiterbildung [23]',
  },
  {
    value: 'TH 01/24 [24]',
    name: 'TH 01/24 [24]',
  },
  {
    value: 'TH 02/24 [24]',
    name: 'TH 02/24 [24]',
  },
  {
    value: 'TH 03/24+04/24[24]',
    name: 'TH 03/24+04/24[24]',
  },
  {
    value: 'TH 05/24 [24]',
    name: 'TH 05/24 [24]',
  },
  {
    value: 'TH 06/24 + 07/24 [24]',
    name: 'TH 06/24 + 07/24 [24]',
  },
  {
    value: 'TH 08/24 [24]',
    name: 'TH 08/24 [24]',
  },
];

// price list option
export const priceListOption = [
  {
    value: 'Gablelstapler',
    name: 'Gablelstapler',
  },
  {
    value: 'Module 95',
    name: 'Module 95',
  },
  {
    value: 'Module 95_BEB',
    name: 'Module 95_BEB',
  },
  {
    value: 'Alt',
    name: 'Alt',
  },
  {
    value: 'Maßnahme',
    name: 'Maßnahme',
  },
  {
    value: 'DEKRA Akademie',
    name: 'DEKRA Akademie',
  },
  {
    value: '09/23',
    name: '09/23',
  },
  {
    value: 'Vorlage',
    name: 'Vorlage',
  },
];

// Payment option
export const paymentOption = [
  {
    value: 'Cash',
    name: 'Cash',
  },
  {
    value: 'Bank transfer',
    name: 'Bank transfer',
  },
  {
    value: 'Debit',
    name: 'Debit',
  },
  {
    value: 'Credit card',
    name: 'Credit card',
  },
  {
    value: 'PayPal',
    name: 'PayPal',
  },
  {
    value: 'Other',
    name: 'Other',
  },
];

// Cost Bearers option
export const costBearersOption = [
  {
    value: 'Fahrschüler',
    name: 'Fahrschüler',
  },
  {
    value: '3501692779',
    name: 'Fahrschule',
  },
  {
    value: 'Dritte',
    name: 'Dritte',
  },
];

// TÜV option
export const tuvOption = [
  {
    value: 'Niederlassung Erfurt DEKRA Automobil GmbH',
    name: 'Niederlassung Erfurt DEKRA Automobil GmbH',
  },
];
type germanLanguageOptionType = {
  value: string;
  name: string;
}[];
// 20 most popular Language option in German language
export const germanLanguageOption: germanLanguageOptionType = [
  {
    value: 'Deutsch',
    name: 'Deutsch',
  },
  {
    value: 'Englisch',
    name: 'Englisch',
  },
  {
    value: 'Französisch',
    name: 'Französisch',
  },
  {
    value: 'Spanisch',
    name: 'Spanisch',
  },
  {
    value: 'Italienisch',
    name: 'Italienisch',
  },
  {
    value: 'Russisch',
    name: 'Russisch',
  },
  {
    value: 'Polnisch',
    name: 'Polnisch',
  },
  {
    value: 'Türkisch',
    name: 'Türkisch',
  },
  {
    value: 'Arabisch',
    name: 'Arabisch',
  },
  {
    value: 'Kroatisch',
    name: 'Kroatisch',
  },
  {
    value: 'Portugiesisch',
    name: 'Portugiesisch',
  },
  {
    value: 'Griechisch',
    name: 'Griechisch',
  },
  {
    value: 'Niederländisch',
    name: 'Niederländisch',
  },
  {
    value: 'Dänisch',
    name: 'Dänisch',
  },
  {
    value: 'Ungarisch',
    name: 'Ungarisch',
  },
  {
    value: 'Tschechisch',
    name: 'Tschechisch',
  },
  {
    value: 'Slowakisch',
    name: 'Slowakisch',
  },
  {
    value: 'Bulgarisch',
    name: 'Bulgarisch',
  },
  {
    value: 'Rumänisch',
    name: 'Rumänisch',
  },
  {
    value: 'Albanisch',
    name: 'Albanisch',
  },
];
