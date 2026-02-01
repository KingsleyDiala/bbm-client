'use client';

import { Spinner } from '@heroui/react';
import { useParams } from 'next/navigation';
import { useEmails } from '@/hooks/api/use-emails';
import { useEmailLabel } from '@/hooks/api/use-email-labels';

/**
 * Email Label Page
 *
 * Displays emails filtered by a specific label.
 * The label ID is extracted from the URL params.
 * Note: The actual email list rendering is handled by the parent layout.tsx
 */
export default function EmailLabelPage() {
  const params = useParams();
  const labelId = params.id as string;

  // Fetch the label info for display purposes
  const { isLoading: labelLoading } = useEmailLabel(labelId);

  // Fetch emails with this label to check for loading/error states
  const { isLoading: emailsLoading, error } = useEmails({
    label_ids: labelId ? [labelId] : undefined,
  });

  const isLoading = labelLoading || emailsLoading;

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Spinner color="primary" size="lg" variant="dots" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center text-red-500">
        Fehler beim Laden der E-Mails
      </div>
    );
  }

  // The layout handles the three-panel view, but for label pages,
  // we override the list with filtered content
  // Note: This page returns null because the layout.tsx handles rendering
  // But we can provide props through the layout context if needed
  return null;
}
