/**
 * Convert role name from UPPER_CASE to Title Case
 * e.g., "ADMIN" -> "Admin", "FS_MANAGER" -> "Fs Manager"
 */
export function formatRoleName(name: string): string {
  return name
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}
