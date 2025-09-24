'use client';

import { Editor } from '@tinymce/tinymce-react';
import { useTheme } from 'next-themes';
import { useLocale } from 'next-intl';
import { FieldError } from '@/components/ui/field-error';
import { CollapsibleToolbar } from './tinymce-editor/collapsible-toolbar';
import cn from '@/utils/class-names';
import React from 'react';
import { Skeleton } from '@heroui/skeleton';

interface TinyMCEEditorProps {
  value: string;
  onEditorChange: (content: string) => void;
  height?: number;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  label?: React.ReactNode;
  className?: string;
  labelClassName?: string;
  errorClassName?: string;
  // Toolbar customization options
  enableBasicFormatting?: boolean;
  enableAlignment?: boolean;
  enableLists?: boolean;
  enableLinks?: boolean;
  enableMedia?: boolean;
  enableTables?: boolean;
  enableColors?: boolean;
  enableAdvanced?: boolean;
  customToolbar?: string;
  enabledPlugins?: string[];
  // New option for custom modern toolbar
  useCustomToolbar?: boolean;
  // Save callback
  onSave?: (content: string) => void;
}

export default function TinyMCEEditorInternal({
  value,
  onEditorChange,
  height = 400,
  placeholder,
  disabled = false,
  error,
  label,
  className,
  labelClassName,
  errorClassName,
  // Toolbar customization with defaults
  enableBasicFormatting = true,
  enableAlignment = true,
  enableLists = true,
  enableLinks = true,
  enableMedia = false,
  enableTables = true,
  enableColors = false,
  enableAdvanced = true,
  customToolbar,
  enabledPlugins,
  useCustomToolbar = true, // Default to true for modern look
  onSave,
}: TinyMCEEditorProps) {
  const { resolvedTheme } = useTheme();
  const locale = useLocale();
  const [editor, setEditor] = React.useState<any>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  // Use resolvedTheme to get the actual theme (handles system theme)
  const currentTheme = resolvedTheme;

  // Map locale to TinyMCE language code
  const getTinyMCELanguage = () => {
    const languageMap: Record<string, string> = {
      en: 'en',
      de: 'de',
      // Add more languages as your app supports them
      fr: 'fr',
      es: 'es',
      it: 'it',
      pt: 'pt_PT',
      ru: 'ru',
      ja: 'ja',
      ko: 'ko_KR',
      zh: 'zh_CN',
      nl: 'nl',
      pl: 'pl',
      sv: 'sv_SE',
      da: 'da',
      no: 'nb_NO',
      fi: 'fi',
      tr: 'tr',
      ar: 'ar',
      he: 'he_IL',
    };

    return languageMap[locale] || 'de'; // Default to German if locale not found
  };

  // Helper function to check if content is empty
  const isContentEmpty = React.useMemo(() => {
    if (!value) return true;
    // Remove HTML tags and check if there's meaningful content
    const textContent = value.replace(/<[^>]*>/g, '').trim();
    // Also check for common empty content patterns
    const isEmptyHtml =
      value.trim() === '' ||
      value.trim() === '<p></p>' ||
      value.trim() === '<p><br></p>' ||
      value.trim() === '<p>&nbsp;</p>';
    return textContent === '' || isEmptyHtml;
  }, [value]);

  // Build plugins array based on enabled features
  const getPlugins = () => {
    if (enabledPlugins) return enabledPlugins;

    // Core plugins always included
    const plugins = [
      'autolink',
      'paste',
      'wordcount',
      'searchreplace',
      'visualblocks',
      'code',
      'fullscreen',
      'preview',
      'help',
      'directionality',
      'hr', // horizontal rule
      'nonbreaking', // non-breaking space
      'pagebreak', // page break functionality
      'autoresize', // Auto-resize plugin for dynamic height
    ];

    if (enableBasicFormatting) plugins.push('charmap');
    if (enableLists) plugins.push('advlist', 'lists');
    if (enableLinks) plugins.push('link', 'anchor');
    if (enableMedia) plugins.push('image', 'media', 'insertdatetime');
    if (enableTables) plugins.push('table');
    if (enableColors) plugins.push('textcolor', 'colorpicker');

    return plugins;
  };

  // Build toolbar configuration based on enabled features
  const getToolbars = () => {
    if (customToolbar) {
      return { toolbar: customToolbar };
    }

    let toolbar1 = 'undo redo | blocks fontfamily fontsize';
    let toolbar2 = '';
    let toolbar3 = '';

    if (enableBasicFormatting) {
      toolbar1 += ' | bold italic underline strikethrough';
      if (enableColors) toolbar1 += ' | forecolor backcolor';
      toolbar1 += ' | removeformat';
    }

    if (enableAlignment) {
      toolbar2 += 'alignleft aligncenter alignright alignjustify';
    }

    if (enableLists) {
      if (toolbar2) toolbar2 += ' | ';
      toolbar2 += 'outdent indent | numlist bullist';
    }

    if (enableLinks) {
      if (toolbar2) toolbar2 += ' | ';
      toolbar2 += 'link anchor';
    }

    if (enableMedia) {
      if (toolbar2) toolbar2 += ' | ';
      toolbar2 += 'insertfile image media';
    }

    if (enableTables) {
      toolbar3 +=
        'table tabledelete | tableprops tablerowprops tablecellprops | tableinsertrowbefore tableinsertrowafter tabledeleterow | tableinsertcolbefore tableinsertcolafter tabledeletecol';
    }

    if (enableAdvanced) {
      if (toolbar3) toolbar3 += ' | ';
      toolbar3 += 'charmap | fullscreen preview help';
    }

    return {
      toolbar1: toolbar1 || undefined,
      toolbar2: toolbar2 || undefined,
      toolbar3: toolbar3 || undefined,
    };
  };

  const plugins = getPlugins();
  const toolbars = getToolbars();

  return (
    <div className={cn('tinymce-editor-wrapper', className)}>
      {label && (
        <label
          className={cn(
            'mb-1.5 block font-medium text-gray-900',
            labelClassName
          )}
        >
          {label}
        </label>
      )}

      {/* Show skeleton while TinyMCE is loading */}
      {isLoading && (
        <div className="space-y-3">
          <Skeleton className="h-10 w-full rounded-md" />
          <Skeleton
            className="w-full rounded-md"
            style={{ height: `${height}px` }}
          />
        </div>
      )}

      {/* TinyMCE Editor - hidden while loading */}
      <div
        className={cn(
          'tinymce-editor-container overflow-hidden rounded-md border border-gray-200',
          isLoading && 'hidden'
        )}
      >
        {/* Custom Modern Toolbar */}
        {useCustomToolbar && editor && (
          <CollapsibleToolbar
            editor={editor}
            onSave={onSave}
            enableBasicFormatting={enableBasicFormatting}
            enableAlignment={enableAlignment}
            enableLists={enableLists}
            enableLinks={enableLinks}
            enableTables={enableTables}
            enableColors={enableColors}
            enableMedia={enableMedia}
            isContentEmpty={isContentEmpty}
          />
        )}

        <Editor
          apiKey={process.env.NEXT_PUBLIC_TINYMCE_API_KEY}
          value={value}
          onEditorChange={onEditorChange}
          onInit={(_, editorInstance) => {
            setEditor(editorInstance);
            setIsLoading(false);
          }}
          init={{
            height,
            min_height: height, // Set minimum height to the current height
            max_height: Math.max(height * 2, 600), // Set maximum height (double the initial height or 600px, whichever is larger)
            autoresize_bottom_margin: 10, // Small margin at the bottom
            menubar: false,
            plugins,
            language: getTinyMCELanguage(),
            // Always disable built-in toolbar when using custom toolbar
            ...(useCustomToolbar ? { toolbar: false } : toolbars),
            content_style: `
              body { 
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif; 
                font-size: 14px;
                line-height: 1.6;
                color: ${currentTheme === 'dark' ? '#f1f1f1' : '#484848'};
                padding: 12px;
                margin: 0;
              }
              .mce-content-body {
                padding: 12px !important;
                background-color: ${
                  currentTheme === 'dark' ? 'hsl(0, 0%, 3.9%)' : '#ffffff'
                } !important;
                color: ${
                  currentTheme === 'dark' ? '#f1f1f1' : '#484848'
                } !important;
              }
              .mce-content-body[data-mce-placeholder]:not(.mce-visualblocks)::before {
                padding-left: 8px !important;
                margin-left: 8px !important;
                color: ${
                  currentTheme === 'dark' ? '#9ca3af' : '#6b7280'
                } !important;
                opacity: 0.8 !important;
              }
              html {
                background-color: ${
                  currentTheme === 'dark' ? 'hsl(0, 0%, 3.9%)' : '#ffffff'
                } !important;
              }
            `,
            placeholder,
            skin: currentTheme === 'dark' ? 'oxide-dark' : 'oxide',
            content_css: currentTheme === 'dark' ? 'dark' : 'default',
            branding: false,
            promotion: false,
            paste_data_images: true,
            paste_as_text: false,
            toolbar_mode: useCustomToolbar ? 'wrap' : 'sliding',
            toolbar_sticky: !useCustomToolbar,
            toolbar_sticky_offset: useCustomToolbar ? 0 : 0,
            resize: false,
            statusbar: false,
            elementpath: false,
            setup: (editor: any) => {
              editor.on('init', () => {
                if (disabled) {
                  editor.getBody().setAttribute('contenteditable', 'false');
                } else {
                  // Explicitly ensure editor is editable when not disabled
                  const body = editor.getBody();
                  body.setAttribute('contenteditable', 'true');
                  body.style.pointerEvents = 'auto';
                  body.style.cursor = 'text';

                  // Force design mode (not readonly)
                  if (editor.setMode) {
                    editor.setMode('design');
                  }

                  // Remove any readonly attributes that might have been set
                  body.removeAttribute('readonly');
                  editor.getContainer().removeAttribute('readonly');
                }
              });

              // Also ensure editor stays editable after any mode changes
              editor.on('modechange', () => {
                if (!disabled && editor.mode === 'readonly') {
                  editor.setMode('design');
                }
              });
            },
          }}
          disabled={disabled}
        />
      </div>
      {error && (
        <FieldError size="DEFAULT" error={error} className={errorClassName} />
      )}
    </div>
  );
}
