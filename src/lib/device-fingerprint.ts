/**
 * Device Fingerprinting Utilities
 * Generates a consistent browser fingerprint for device identification
 */

const DEVICE_ID_KEY = 'x-device-fingerprint';

/**
 * Simple hash function for fingerprint generation
 */
function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16).padStart(8, '0');
}

/**
 * Generate a device fingerprint from browser characteristics
 * This is a lightweight fingerprint that balances uniqueness with stability
 */
function generateFingerprint(): string {
  if (typeof window === 'undefined') {
    return 'ssr';
  }

  try {
    const components = [
      navigator.userAgent,
      navigator.language,
      `${screen.width}x${screen.height}`,
      screen.colorDepth.toString(),
      new Date().getTimezoneOffset().toString(),
      (navigator.hardwareConcurrency || 0).toString(),
      navigator.platform || 'unknown',
    ];

    const fingerprint = components.join('|');
    return hashString(fingerprint).substring(0, 32);
  } catch {
    // Fallback if fingerprinting fails
    return hashString(navigator.userAgent || 'unknown').substring(0, 32);
  }
}

/**
 * Get or create a device fingerprint
 * Cached in localStorage for consistency across sessions
 */
export function getDeviceFingerprint(): string {
  if (typeof window === 'undefined') {
    return 'ssr';
  }

  // Try to get cached fingerprint
  let fingerprint = localStorage.getItem(DEVICE_ID_KEY);

  if (!fingerprint) {
    // Generate and cache new fingerprint
    fingerprint = generateFingerprint();
    localStorage.setItem(DEVICE_ID_KEY, fingerprint);
  }

  return fingerprint;
}

/**
 * Regenerate the device fingerprint
 * Useful if the browser environment has changed significantly
 */
export function regenerateDeviceFingerprint(): string {
  if (typeof window === 'undefined') {
    return 'ssr';
  }

  const fingerprint = generateFingerprint();
  localStorage.setItem(DEVICE_ID_KEY, fingerprint);
  return fingerprint;
}

/**
 * Clear the cached device fingerprint
 */
export function clearDeviceFingerprint(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(DEVICE_ID_KEY);
  }
}
