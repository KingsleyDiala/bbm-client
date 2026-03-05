'use client';

import { Loader } from '@/components/ui/loader';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import cn from '@/utils/class-names';
import { PiArrowClockwiseBold, PiFilePdfBold, PiCodeBold } from 'react-icons/pi';

interface TemplatePreviewProps {
  previewMode: 'html' | 'pdf';
  previewHtml: string;
  pdfPreviewData: string | null;
  isGeneratingHtml: boolean;
  isGeneratingPdf: boolean;
  onSwitchMode: (mode: 'html' | 'pdf') => void;
  onRefreshHtml: () => void;
  onRefreshPdf: () => void;
  t: (key: string, options?: Record<string, unknown>) => string;
}

export default function TemplatePreview({
  previewMode,
  previewHtml,
  pdfPreviewData,
  isGeneratingHtml,
  isGeneratingPdf,
  onSwitchMode,
  onRefreshHtml,
  onRefreshPdf,
  t,
}: TemplatePreviewProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Preview header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">
            {t('table.documentTemplates.designer.preview')}
          </span>
          {/* Mode tabs */}
          <div className="flex items-center rounded-md border border-gray-200 p-0.5">
            <button
              type="button"
              className={cn(
                'rounded px-2 py-0.5 text-xs font-medium transition-colors',
                previewMode === 'html'
                  ? 'bg-primary text-gray-0'
                  : 'text-gray-500 hover:text-gray-700'
              )}
              onClick={() => onSwitchMode('html')}
            >
              HTML
            </button>
            <button
              type="button"
              className={cn(
                'rounded px-2 py-0.5 text-xs font-medium transition-colors',
                previewMode === 'pdf'
                  ? 'bg-primary text-gray-0'
                  : 'text-gray-500 hover:text-gray-700'
              )}
              onClick={() => onSwitchMode('pdf')}
            >
              PDF
            </button>
          </div>
        </div>

        {/* Refresh */}
        <Tooltip content={() => t('table.documentTemplates.designer.refreshPreview')}>
          <ActionIcon
            variant="outline"
            size="sm"
            onClick={previewMode === 'html' ? onRefreshHtml : onRefreshPdf}
            disabled={isGeneratingHtml || isGeneratingPdf}
          >
            <PiArrowClockwiseBold className="h-3.5 w-3.5" />
          </ActionIcon>
        </Tooltip>
      </div>

      {/* Preview content */}
      <div className="flex-1 overflow-auto bg-gray-100 p-4">
        {previewMode === 'html' ? (
          isGeneratingHtml ? (
            <div className="flex h-full flex-col items-center justify-center gap-3">
              <Loader size="lg" />
              <p className="text-sm text-gray-500">
                {t('table.documentTemplates.designer.generatingHtml')}
              </p>
            </div>
          ) : previewHtml ? (
            <iframe
              srcDoc={previewHtml}
              className="h-full w-full border-0"
              style={{ minHeight: '100%' }}
              title="Template Preview"
              sandbox="allow-same-origin allow-scripts"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3">
              <PiCodeBold className="h-10 w-10 text-gray-300" />
              <p className="text-sm text-gray-500">
                {t('table.documentTemplates.designer.clickToPreview')}
              </p>
              <Button size="sm" variant="outline" onClick={onRefreshHtml}>
                {t('table.documentTemplates.designer.generatePreview')}
              </Button>
            </div>
          )
        ) : isGeneratingPdf ? (
          <div className="flex h-full flex-col items-center justify-center gap-3">
            <Loader size="lg" />
            <p className="text-sm text-gray-500">
              {t('table.documentTemplates.designer.generatingPdf')}
            </p>
          </div>
        ) : pdfPreviewData ? (
          <div className="mx-auto w-full max-w-[210mm] bg-gray-0 shadow-md">
            <iframe
              src={`data:application/pdf;base64,${pdfPreviewData}`}
              className="h-full min-h-[297mm] w-full border-0"
              title="PDF Preview"
            />
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3">
            <PiFilePdfBold className="h-10 w-10 text-gray-300" />
            <p className="text-sm text-gray-500">
              {t('table.documentTemplates.designer.clickToPdfPreview')}
            </p>
            <Button size="sm" variant="outline" onClick={onRefreshPdf}>
              {t('table.documentTemplates.designer.generatePdfPreview')}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
