import type { Notification } from '@/types/notifications';

/**
 * Normalizes legacy/mismatched backend action_url values to current web routes.
 * Returns the corrected URL or null if the URL has no valid web equivalent.
 */
function normalizeActionUrl(url: string): string | null {
  // Skip mobile-only routes
  if (url.startsWith('/(student)') || url.startsWith('/(instructor)')) {
    return null;
  }

  // Skip admin-only routes that don't exist in web client
  if (url.startsWith('/admin/')) {
    return null;
  }

  // Fix: /leave-requests → /fs-manager/requests/leave-requests
  if (url === '/leave-requests') {
    return '/fs-manager/requests/leave-requests';
  }

  // Fix: /fs-manager/deletion-requests → /fs-manager/requests/deletion-requests
  if (url === '/fs-manager/deletion-requests') {
    return '/fs-manager/requests/deletion-requests';
  }

  // Fix: /fs-manager/terminplaner → /fs-manager/calendar
  if (url === '/fs-manager/terminplaner') {
    return '/fs-manager/calendar';
  }

  // Fix: /fs-manager/theorie → /fs-manager/course-planner
  if (url === '/fs-manager/theorie') {
    return '/fs-manager/course-planner';
  }

  // Fix: /fs-manager/konten → /fs-manager/finsuite/invoices
  if (url === '/fs-manager/konten') {
    return '/fs-manager/finsuite/invoices';
  }

  // Fix: /fs-manager/fahrschueler/{id}/documents → /fs-manager/students/{id}
  const fahrschuelerDocsMatch = url.match(
    /^\/fs-manager\/fahrschueler\/([^/]+)\/documents$/
  );
  if (fahrschuelerDocsMatch) {
    return `/fs-manager/students/${fahrschuelerDocsMatch[1]}`;
  }

  // Fix: /fs-manager/fahrschueler/{id} → /fs-manager/students/{id}
  const fahrschuelerMatch = url.match(
    /^\/fs-manager\/fahrschueler\/([^/]+)$/
  );
  if (fahrschuelerMatch) {
    return `/fs-manager/students/${fahrschuelerMatch[1]}`;
  }

  // Fix: /fs-manager/vehicles/details/{id} → /fs-manager/vehicles/{id}
  const vehicleDetailsMatch = url.match(
    /^\/fs-manager\/vehicles\/details\/([^/]+)$/
  );
  if (vehicleDetailsMatch) {
    return `/fs-manager/vehicles/${vehicleDetailsMatch[1]}`;
  }

  // Fix: /fs-manager/instructors/details/{id} → /fs-manager/instructors/{id}
  const instructorDetailsMatch = url.match(
    /^\/fs-manager\/instructors\/details\/([^/]+)$/
  );
  if (instructorDetailsMatch) {
    return `/fs-manager/instructors/${instructorDetailsMatch[1]}`;
  }

  return url;
}

/**
 * Enhances a normalized URL with deep-link query params based on entity data.
 * This allows old notifications (without params in action_url) to still deep-link.
 */
function enhanceWithDeepLink(
  url: string,
  notification: Notification
): string {
  // Calendar appointments: add date and appointmentId params if missing
  if (
    url === '/fs-manager/calendar' &&
    notification.entity_type === 'appointment' &&
    notification.entity_id
  ) {
    const params = new URLSearchParams();
    if (notification.metadata?.appointmentDate) {
      params.set('date', notification.metadata.appointmentDate);
    }
    params.set('appointmentId', notification.entity_id);
    return `${url}?${params.toString()}`;
  }

  // Leave requests: add requestId param to open specific request modal
  if (
    url === '/fs-manager/requests/leave-requests' &&
    notification.entity_type === 'leave_request' &&
    notification.entity_id
  ) {
    return `${url}?requestId=${notification.entity_id}`;
  }

  return url;
}

/**
 * Resolves a notification's action_url to a valid web client route.
 * Returns null if the notification has no navigable URL.
 */
export function resolveNotificationUrl(
  notification: Notification
): string | null {
  const url = notification.action_url;
  if (!url) return null;

  const normalized = normalizeActionUrl(url);
  if (!normalized || !normalized.startsWith('/')) return null;

  // If the URL already has query params, return as-is
  if (normalized.includes('?')) return normalized;

  // Otherwise, try to enhance with deep-link params from entity data
  return enhanceWithDeepLink(normalized, notification);
}
