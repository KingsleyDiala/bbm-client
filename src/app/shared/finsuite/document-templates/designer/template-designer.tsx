'use client';

import { useState, useCallback, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader } from '@/components/ui/loader';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { routes } from '@/config/routes';
import { QUERY_KEYS } from '@/config/query-config';
import { documentTemplatesApi } from '@/data/api/fs-manager/finSuite/document-templates-api';
import { useCommonTranslation } from '@/hooks/use-translation';
import { SimpleEditor } from '@/components/tiptap-templates/simple/simple-editor';
import TemplatePreview from './template-preview';
import TemplateConfigPanel from './template-config-panel';
import cn from '@/utils/class-names';
import type { TDocumentTemplate, UpdateDocumentTemplateData } from '@/types/document-templates';
import {
  PiFloppyDiskBold,
  PiArrowLeftBold,
  PiEyeBold,
  PiFilePdfBold,
} from 'react-icons/pi';
import { IoSettingsOutline } from 'react-icons/io5';

interface TemplateDesignerProps {
  templateId: string;
}

export default function TemplateDesigner({ templateId }: TemplateDesignerProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t: tCommon } = useCommonTranslation();
  const t = tCommon as (key: string, options?: Record<string, unknown>) => string;

  const [content, setContent] = useState<any>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [previewMode, setPreviewMode] = useState<'html' | 'pdf'>('html');
  const [showPreview, setShowPreview] = useState(true);
  const [showConfig, setShowConfig] = useState(false);
  const [previewHtml, setPreviewHtml] = useState<string>('');
  const [pdfPreviewData, setPdfPreviewData] = useState<string | null>(null);
  const [isGeneratingHtml, setIsGeneratingHtml] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [configChanges, setConfigChanges] = useState<Partial<UpdateDocumentTemplateData>>({});
  const [hasConfigChanges, setHasConfigChanges] = useState(false);
  const contentInitialized = useRef(false);

  // Fetch template data
  const { data: template, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.DOCUMENT_TEMPLATES, templateId],
    queryFn: () => documentTemplatesApi.getOne(templateId),
    staleTime: 30_000,
  });

  // Initialize content from template once
  useMemo(() => {
    if (template?.template_content && !contentInitialized.current) {
      setContent(template.template_content);
      contentInitialized.current = true;
    }
  }, [template]);

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: (data: UpdateDocumentTemplateData) =>
      documentTemplatesApi.update(templateId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.DOCUMENT_TEMPLATES],
      });
      setHasUnsavedChanges(false);
      setHasConfigChanges(false);
      setConfigChanges({});
      toast.success(t('table.documentTemplates.designer.savedSuccessfully'));
      // Auto-regenerate the active preview after save
      if (showPreview) {
        if (previewMode === 'html') {
          handleHtmlPreview();
        } else {
          handlePdfPreview();
        }
      }
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
        t('table.documentTemplates.designer.saveFailed')
      );
    },
  });

  // Handle content change from editor
  const handleContentChange = useCallback(
    (newContent: any) => {
      setContent(newContent);
      setHasUnsavedChanges(true);
    },
    []
  );

  // Unified save: editor content + any config changes
  const handleSave = useCallback(() => {
    if (!content) return;
    saveMutation.mutate({
      template_content: content,
      ...configChanges,
    });
  }, [content, configChanges, saveMutation]);

  // Config panel change handler
  const handleConfigChange = useCallback(
    (changes: Partial<UpdateDocumentTemplateData>, hasChanges: boolean) => {
      setConfigChanges(changes);
      setHasConfigChanges(hasChanges);
    },
    []
  );

  // Generate PDF preview
  const handlePdfPreview = useCallback(async () => {
    setIsGeneratingPdf(true);
    try {
      const response = await documentTemplatesApi.generatePreview(templateId, {
        format: 'pdf',
        template_content: content,
        ...(configChanges.template_variables ? { template_variables: configChanges.template_variables } : {}),
        options: { page_size: 'A4', orientation: 'portrait' },
      });
      if (response.success && response.data?.preview_data) {
        setPdfPreviewData(response.data.preview_data);
        setPreviewMode('pdf');
        setShowPreview(true);
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
        t('table.documentTemplates.designer.previewFailed')
      );
    } finally {
      setIsGeneratingPdf(false);
    }
  }, [templateId, content, configChanges.template_variables, t]);

  // Generate HTML preview
  const handleHtmlPreview = useCallback(async () => {
    setIsGeneratingHtml(true);
    try {
      const response = await documentTemplatesApi.generatePreview(templateId, {
        format: 'html',
        template_content: content,
        ...(configChanges.template_variables ? { template_variables: configChanges.template_variables } : {}),
      });
      if (response.success && response.data?.preview_data) {
        const bytes = Uint8Array.from(atob(response.data.preview_data), (c) => c.charCodeAt(0));
        setPreviewHtml(new TextDecoder().decode(bytes));
        setPreviewMode('html');
        setShowPreview(true);
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
        t('table.documentTemplates.designer.previewFailed')
      );
    } finally {
      setIsGeneratingHtml(false);
    }
  }, [templateId, content, configChanges.template_variables, t]);

  // Navigate back
  const handleBack = useCallback(() => {
    if (hasUnsavedChanges || hasConfigChanges) {
      const confirmed = window.confirm(
        t('table.documentTemplates.designer.unsavedChangesWarning')
      );
      if (!confirmed) return;
    }
    router.push(routes.fsManager.finSuite.documents.index);
  }, [hasUnsavedChanges, hasConfigChanges, router, t]);

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader size="xl" />
      </div>
    );
  }

  if (!template) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
        <p className="text-gray-500">
          {t('table.documentTemplates.designer.templateNotFound')}
        </p>
        <Button onClick={() => router.push(routes.fsManager.finSuite.documents.index)}>
          <PiArrowLeftBold className="me-1.5 h-4 w-4" />
          {t('table.documentTemplates.designer.backToTemplates')}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-64px)] flex-col">
      {/* Header */}
      <div className="flex-shrink-0 border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Tooltip content={() => t('table.documentTemplates.designer.backToTemplates')}>
              <ActionIcon
                variant="outline"
                onClick={handleBack}
              >
                <PiArrowLeftBold className="h-5 w-5" />
              </ActionIcon>
            </Tooltip>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-gray-900">
                  {template.name}
                </h2>
                {(hasUnsavedChanges || hasConfigChanges) && (
                  <Badge size="sm" variant="flat" color="warning">
                    {t('table.documentTemplates.designer.unsaved')}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-gray-500">
                {t('table.documentTemplates.designer.subtitle')}
              </p>
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex items-center gap-2">
            {/* Preview toggle */}
            <Tooltip content={() => t('table.documentTemplates.designer.togglePreview')}>
              <ActionIcon
                variant={showPreview ? 'solid' : 'outline'}
                color={showPreview ? 'primary' : 'DEFAULT'}
                onClick={() => {
                  setShowPreview(!showPreview);
                  if (!showPreview && previewMode === 'html') {
                    handleHtmlPreview();
                  }
                }}
              >
                <PiEyeBold className="h-5 w-5" />
              </ActionIcon>
            </Tooltip>

            {/* PDF Preview */}
            <Tooltip content={() => t('table.documentTemplates.designer.pdfPreview')}>
              <ActionIcon
                variant="outline"
                onClick={handlePdfPreview}
                disabled={isGeneratingPdf}
              >
                {isGeneratingPdf ? (
                  <Loader size="sm" />
                ) : (
                  <PiFilePdfBold className="h-5 w-5" />
                )}
              </ActionIcon>
            </Tooltip>

            {/* Config panel toggle */}
            <Tooltip content={() => t('table.documentTemplates.designer.toggleConfig')}>
              <ActionIcon
                variant={showConfig ? 'solid' : 'outline'}
                color={showConfig ? 'primary' : 'DEFAULT'}
                onClick={() => setShowConfig(!showConfig)}
              >
                <IoSettingsOutline className="h-5 w-5" />
              </ActionIcon>
            </Tooltip>

            {/* Save */}
            <Button
              color="primary"
              onClick={handleSave}
              isLoading={saveMutation.isPending}
              disabled={(!hasUnsavedChanges && !hasConfigChanges) || saveMutation.isPending}
            >
              <PiFloppyDiskBold className="me-1.5 h-5 w-5" />
              {t('table.documentTemplates.designer.save')}
            </Button>
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Editor panel */}
        <div
          className="flex flex-1 flex-col overflow-hidden transition-all duration-300 ease-in-out"
          style={{
            flexBasis: showPreview && showConfig
              ? '33.333%'
              : showPreview || showConfig
                ? '50%'
                : '100%',
            minWidth: 0,
          }}
        >
          <div className="flex min-h-0 flex-1 flex-col p-4">
            <SimpleEditor
              content={content}
              onChange={handleContentChange}
              placeholder={t('table.documentTemplates.designer.editorPlaceholder')}
              minHeight={600}
              contentWidth="a4"
              fixedToolbar
              className="flex min-h-0 flex-1 flex-col"
              enableSignaturePlaceholder
              enablePlaceholderMark
            />
          </div>
        </div>

        {/* Preview panel */}
        <div
          className={cn(
            'overflow-hidden border-l border-gray-200 transition-all duration-300 ease-in-out',
            !showPreview && 'border-l-0'
          )}
          style={{
            flexBasis: showPreview
              ? showConfig ? '33.333%' : '50%'
              : '0%',
            maxWidth: showPreview
              ? showConfig ? '33.333%' : '50%'
              : '0%',
            opacity: showPreview ? 1 : 0,
          }}
        >
          {showPreview && (
            <TemplatePreview
              previewMode={previewMode}
              previewHtml={previewHtml}
              pdfPreviewData={pdfPreviewData}
              isGeneratingHtml={isGeneratingHtml}
              isGeneratingPdf={isGeneratingPdf}
              onSwitchMode={(mode) => {
                setPreviewMode(mode);
                if (mode === 'html' && !previewHtml) {
                  handleHtmlPreview();
                }
                if (mode === 'pdf' && !pdfPreviewData) {
                  handlePdfPreview();
                }
              }}
              onRefreshHtml={handleHtmlPreview}
              onRefreshPdf={handlePdfPreview}
              t={t}
            />
          )}
        </div>

        {/* Config panel */}
        <div
          className={cn(
            'overflow-auto border-l border-gray-200 transition-all duration-300 ease-in-out',
            !showConfig && 'border-l-0'
          )}
          style={{
            flexBasis: showConfig ? '33.333%' : '0%',
            maxWidth: showConfig ? '33.333%' : '0%',
            opacity: showConfig ? 1 : 0,
          }}
        >
          {showConfig && (
            <TemplateConfigPanel
              template={template as unknown as TDocumentTemplate}
              onConfigChange={handleConfigChange}
              t={t}
            />
          )}
        </div>
      </div>
    </div>
  );
}
