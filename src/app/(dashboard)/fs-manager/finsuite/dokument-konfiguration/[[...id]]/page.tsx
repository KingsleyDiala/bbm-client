'use client';

import React from 'react';
import DocumentLayoutConfigView from '@/app/shared/finsuite/document-layout-config-view';

export default function DocumentLayoutConfigPage() {
  // The optional catch-all route handles both:
  // - /fs-manager/finsuite/dokument-konfiguration (when no id is provided)
  // - /fs-manager/finsuite/dokument-konfiguration/[...id] (when id is provided)
  // Currently both cases render the same component since ID handling is not implemented yet

  return <DocumentLayoutConfigView />;
}
