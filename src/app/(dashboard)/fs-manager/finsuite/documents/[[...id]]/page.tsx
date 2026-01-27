import DocumentTemplatesView from '@/app/shared/finsuite/document-templates-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Dokumente'),
};

export default function DocumentTemplatesPage() {
  return <DocumentTemplatesView />;
}
