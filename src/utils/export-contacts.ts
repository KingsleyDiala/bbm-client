import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import type {
  TContact,
  TContactListItem,
} from '@/data/api/helper/fahrschule/contact';

/**
 * German column headers for contact export
 */
const COLUMN_HEADERS = [
  'Vorname',
  'Nachname',
  'Firma',
  'Position',
  'Geburtstag',
  'Straße',
  'PLZ',
  'Stadt',
  'Land',
  'E-Mail (Primär)',
  'Telefon (Primär)',
  'Alle E-Mails',
  'Alle Telefonnummern',
  'Tags',
  'Favorit',
  'Erstellt am',
];

/**
 * Format a date string to German format (dd.MM.yyyy)
 */
function formatDateGerman(dateString: string | null | undefined): string {
  if (!dateString) return '';
  try {
    return format(parseISO(dateString), 'dd.MM.yyyy', { locale: de });
  } catch {
    return '';
  }
}

/**
 * Escape CSV field value (handle commas, quotes, newlines)
 */
function escapeCSVField(value: string | null | undefined): string {
  if (value === null || value === undefined) return '';
  const stringValue = String(value);
  // If contains comma, quote, or newline, wrap in quotes and escape existing quotes
  if (
    stringValue.includes(',') ||
    stringValue.includes('"') ||
    stringValue.includes('\n')
  ) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
}

/**
 * Transform a contact to an export row (array of values matching COLUMN_HEADERS)
 */
function contactToExportRow(contact: TContact | TContactListItem): string[] {
  // Get primary email
  const primaryEmail =
    contact.emails?.find((e) => e.is_primary)?.email ||
    contact.emails?.[0]?.email ||
    '';

  // Get primary phone
  const primaryPhone =
    contact.phones?.find((p) => p.is_primary)?.phone ||
    contact.phones?.[0]?.phone ||
    '';

  // Get all emails as comma-separated string
  const allEmails = contact.emails?.map((e) => e.email).join('; ') || '';

  // Get all phones as comma-separated string
  const allPhones = contact.phones?.map((p) => p.phone).join('; ') || '';

  // Get tags as comma-separated string
  const tags = contact.tags?.map((t) => t.tag.name).join('; ') || '';

  return [
    escapeCSVField(contact.first_name),
    escapeCSVField(contact.last_name),
    escapeCSVField(contact.company),
    escapeCSVField(contact.position),
    formatDateGerman(contact.birthday),
    escapeCSVField(contact.street),
    escapeCSVField(contact.postal_code),
    escapeCSVField(contact.city),
    escapeCSVField(contact.country),
    escapeCSVField(primaryEmail),
    escapeCSVField(primaryPhone),
    escapeCSVField(allEmails),
    escapeCSVField(allPhones),
    escapeCSVField(tags),
    contact.is_favorite ? 'Ja' : 'Nein',
    formatDateGerman(contact.created_at),
  ];
}

/**
 * Export contacts to CSV with German column names and formatted dates
 */
export function exportContactsToCSV(
  contacts: (TContact | TContactListItem)[],
  fileName: string = 'kontakte'
): void {
  // Build CSV content
  const headerRow = COLUMN_HEADERS.join(',');
  const dataRows = contacts.map((contact) =>
    contactToExportRow(contact).join(',')
  );

  const csvContent =
    'data:text/csv;charset=utf-8,' + headerRow + '\n' + dataRows.join('\n');

  // Create download link
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute(
    'download',
    `${fileName}_${format(new Date(), 'yyyy-MM-dd')}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
