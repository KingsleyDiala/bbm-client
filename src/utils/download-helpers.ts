/**
 * Download backup codes as a text file.
 *
 * @param backupCodes - Array of backup code strings
 * @param translations - Object containing translated strings for the file content
 * @param translations.title - Title line (e.g., "BABM - Backup Codes")
 * @param translations.singleUseNote - Note about single use (e.g., "Each code can only be used once.")
 * @param translations.storeNote - Note about safe storage (e.g., "Store these codes in a safe place.")
 */
export function downloadBackupCodes(
  backupCodes: string[],
  translations: {
    title: string;
    singleUseNote: string;
    storeNote: string;
  }
): void {
  const content = `${translations.title}\n${'='.repeat(30)}\n\n${backupCodes.join('\n')}\n\n${translations.singleUseNote}\n${translations.storeNote}`;
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'babm-backup-codes.txt';
  a.click();
  URL.revokeObjectURL(url);
}
