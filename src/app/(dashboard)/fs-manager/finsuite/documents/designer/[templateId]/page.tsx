'use client';

import { useParams } from 'next/navigation';
import TemplateDesigner from '@/app/shared/finsuite/document-templates/designer/template-designer';

export default function TemplateDesignerPage() {
  const params = useParams();
  const templateId = params.templateId as string;

  return <TemplateDesigner templateId={templateId} />;
}
