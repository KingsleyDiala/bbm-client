'use client';

/**
 * Starred Emails Page
 *
 * Displays emails that have been marked with a star.
 * The email list filtering is handled by the layout component
 * based on the current route (/email/starred).
 *
 * This is an alias route for /email/marked - both show starred emails.
 */
export default function EmailStarredPage() {
  // The email list and preview are handled by the layout
  // which detects we're on /email/starred and filters for starred emails
  return null;
}
