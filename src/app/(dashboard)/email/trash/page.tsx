'use client';

/**
 * Trash Emails Page
 *
 * Displays emails that have been moved to the trash.
 * Emails can be permanently deleted or restored from this view.
 * The email list filtering is handled by the layout component
 * based on the current route (/email/trash).
 *
 * This is an alias route for /email/deleted - both show trashed emails.
 */
export default function EmailTrashPage() {
  // The email list and preview are handled by the layout
  // which detects we're on /email/trash and filters for trashed emails
  return null;
}
