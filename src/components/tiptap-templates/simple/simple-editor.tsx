'use client';

import * as React from 'react';
import { EditorContent, EditorContext, useEditor } from '@tiptap/react';
import type { JSONContent } from '@tiptap/react';

// --- Tiptap Core Extensions ---
import { StarterKit } from '@tiptap/starter-kit';
import { Image } from '@tiptap/extension-image';
import { TaskItem, TaskList } from '@tiptap/extension-list';
import { TextAlign } from '@tiptap/extension-text-align';
import { Typography } from '@tiptap/extension-typography';
import { Highlight } from '@tiptap/extension-highlight';
import { Subscript } from '@tiptap/extension-subscript';
import { Superscript } from '@tiptap/extension-superscript';
import { Selection } from '@tiptap/extensions';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableHeader } from '@tiptap/extension-table-header';
import { TableCell } from '@tiptap/extension-table-cell';
import { CharacterCount } from '@tiptap/extension-character-count';
import { TextStyle, FontSize, LineHeight } from '@tiptap/extension-text-style';

// --- UI Primitives ---
import { Button } from '@/components/tiptap-ui-primitive/button';
import { Spacer } from '@/components/tiptap-ui-primitive/spacer';
import {
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
} from '@/components/tiptap-ui-primitive/toolbar';

// --- Tiptap Node ---
import { ImageUploadNode } from '@/components/tiptap-node/image-upload-node/image-upload-node-extension';
import { HorizontalRule } from '@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node-extension';
import { SignaturePlaceholderNode } from '@/components/tiptap-node/signature-placeholder-node/signature-placeholder-node-extension';
import { PlaceholderMark } from './extensions/placeholder-mark-extension';
import '@/components/tiptap-node/blockquote-node/blockquote-node.scss';
import '@/components/tiptap-node/code-block-node/code-block-node.scss';
import '@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node.scss';
import '@/components/tiptap-node/list-node/list-node.scss';
import '@/components/tiptap-node/image-node/image-node.scss';
import '@/components/tiptap-node/heading-node/heading-node.scss';
import '@/components/tiptap-node/paragraph-node/paragraph-node.scss';
import '@/components/tiptap-node/signature-placeholder-node/signature-placeholder-node.scss';
import './extensions/placeholder-mark.scss';

// --- Tiptap UI ---
import { HeadingDropdownMenu } from '@/components/tiptap-ui/heading-dropdown-menu';
import { ImageUploadButton } from '@/components/tiptap-ui/image-upload-button';
import { ListDropdownMenu } from '@/components/tiptap-ui/list-dropdown-menu';
import { BlockquoteButton } from '@/components/tiptap-ui/blockquote-button';
import { CodeBlockButton } from '@/components/tiptap-ui/code-block-button';
import { SignaturePlaceholderButton } from '@/components/tiptap-ui/signature-placeholder-button';
import {
  ColorHighlightPopover,
  ColorHighlightPopoverContent,
  ColorHighlightPopoverButton,
} from '@/components/tiptap-ui/color-highlight-popover';
import {
  LinkPopover,
  LinkContent,
  LinkButton,
} from '@/components/tiptap-ui/link-popover';
import { MarkButton } from '@/components/tiptap-ui/mark-button';
import { TextAlignButton } from '@/components/tiptap-ui/text-align-button';
import { UndoRedoButton } from '@/components/tiptap-ui/undo-redo-button';

// --- New Feature UI Components ---
import { InsertDropdownMenu } from '@/components/tiptap-ui/insert-dropdown-menu';
import { FormatDropdownMenu } from '@/components/tiptap-ui/format-dropdown-menu';
import { TableControlsDropdown } from '@/components/tiptap-ui/table-controls-dropdown';
import { WordCountBar } from '@/components/tiptap-ui/word-count-bar';
import {
  createSlashCommandExtension,
  SlashCommandsMenu,
} from '@/components/tiptap-ui/slash-commands';

// --- Icons ---
import { ArrowLeftIcon } from '@/components/tiptap-icons/arrow-left-icon';
import { HighlighterIcon } from '@/components/tiptap-icons/highlighter-icon';
import { LinkIcon } from '@/components/tiptap-icons/link-icon';

// --- Hooks ---
import { useIsMobile } from '@/hooks/use-mobile';
import { useWindowSize } from '@/hooks/use-window-size';
import { useCursorVisibility } from '@/hooks/use-cursor-visibility';

// --- Icons ---
import { MdFullscreen, MdFullscreenExit } from 'react-icons/md';

// --- Lib ---
import { handleImageUpload, MAX_FILE_SIZE } from '@/lib/tiptap-utils';

// --- Styles ---
import '@/components/tiptap-templates/simple/simple-editor.scss';

interface SimpleEditorProps {
  /** Label text displayed above the editor */
  label?: string;
  /** Initial content - can be HTML string, JSON string, or JSONContent object */
  content?: string | JSONContent;
  /** Callback fired when editor content changes */
  onChange?: (content: string | JSONContent) => void;
  /** Placeholder text shown when editor is empty */
  placeholder?: string;
  /** Error message displayed below the editor */
  error?: string;
  /** CSS class name for the container */
  className?: string;
  /** Minimum height of the editor in pixels */
  minHeight?: number;
  /** Output format - 'json' for TipTap JSON, 'html' for HTML with Handlebars placeholders */
  outputFormat?: 'json' | 'html';
  /** Content width constraint - 'full' for full width, 'a4' for A4 paper size centered */
  contentWidth?: 'full' | 'a4';
  /** Fix toolbar at the top while content scrolls */
  fixedToolbar?: boolean;
  /** Return type - 'string' to return JSON as string, 'object' to return JSON object (default: 'object') */
  returnType?: 'string' | 'object';
  /** Enable the "Insert" dropdown menu (HR, table, callout, video embed, columns) */
  enableInsertMenu?: boolean;
  /** Enable the "Format" dropdown menu (font size, clear formatting, line height) */
  enableFormatMenu?: boolean;
  /** Enable table controls (add/delete rows/cols, merge cells) */
  enableTableControls?: boolean;
  /** Enable word/character count in bottom bar */
  enableWordCount?: boolean;
  /** Enable slash commands (type / to insert blocks) */
  enableSlashCommands?: boolean;
  /** Enable signature placeholder button */
  enableSignaturePlaceholder?: boolean;
  /** Enable Handlebars placeholder button */
  enablePlaceholderMark?: boolean;
}

const MainToolbarContent = ({
  onHighlighterClick,
  onLinkClick,
  isMobile,
  editor,
  isFullscreen,
  onToggleFullscreen,
  enableInsertMenu,
  enableFormatMenu,
  enableTableControls,
  enableSignaturePlaceholder,
  enablePlaceholderMark,
}: {
  onHighlighterClick: () => void;
  onLinkClick: () => void;
  isMobile: boolean;
  editor: any;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  enableInsertMenu: boolean;
  enableFormatMenu: boolean;
  enableTableControls: boolean;
  enableSignaturePlaceholder: boolean;
  enablePlaceholderMark: boolean;
}) => {
  return (
    <>
      <Spacer />

      <ToolbarGroup>
        <UndoRedoButton action="undo" />
        <UndoRedoButton action="redo" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <HeadingDropdownMenu levels={[1, 2, 3, 4]} portal={isMobile} />
        <ListDropdownMenu
          types={['bulletList', 'orderedList', 'taskList']}
          portal={isMobile}
        />
        <BlockquoteButton />
        <CodeBlockButton />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <MarkButton type="bold" />
        <MarkButton type="italic" />
        <MarkButton type="strike" />
        <MarkButton type="code" />
        <MarkButton type="underline" />
        {!isMobile ? (
          <ColorHighlightPopover />
        ) : (
          <ColorHighlightPopoverButton onClick={onHighlighterClick} />
        )}
        {!isMobile ? <LinkPopover /> : <LinkButton onClick={onLinkClick} />}
      </ToolbarGroup>

      <ToolbarSeparator />

      {/* Superscript/Subscript: show in toolbar only when Format menu is NOT enabled */}
      {!enableFormatMenu && (
        <>
          <ToolbarGroup>
            <MarkButton type="superscript" />
            <MarkButton type="subscript" />
          </ToolbarGroup>

          <ToolbarSeparator />
        </>
      )}

      {/* Format Dropdown Menu (when enabled, replaces standalone super/subscript buttons) */}
      {enableFormatMenu && (
        <>
          <ToolbarGroup>
            <FormatDropdownMenu editor={editor} portal={isMobile} />
          </ToolbarGroup>

          <ToolbarSeparator />
        </>
      )}

      <ToolbarGroup>
        <TextAlignButton align="left" />
        <TextAlignButton align="center" />
        <TextAlignButton align="right" />
        <TextAlignButton align="justify" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <ImageUploadButton text="Add" />
        {enableSignaturePlaceholder && (
          <SignaturePlaceholderButton editor={editor} />
        )}
        {enablePlaceholderMark && (
          <Button
            data-style="ghost"
            onClick={() => {
              // Insert a placeholder
              const variable = prompt(
                'Enter variable name (e.g., student.first_name):'
              );
              if (variable && variable.trim()) {
                const name = variable.trim();
                const text = `{{${name}}}`;
                editor
                  ?.chain()
                  .insertContent(text)
                  .setTextSelection({
                    from: editor.state.selection.from - text.length,
                    to: editor.state.selection.from,
                  })
                  .setPlaceholderMark({ name })
                  .run();
              }
            }}
          >
            <span className="text-xs">
              {'{{'}
              {'}}'}
            </span>
          </Button>
        )}
      </ToolbarGroup>

      {/* Insert Dropdown Menu */}
      {enableInsertMenu && (
        <>
          <ToolbarSeparator />
          <ToolbarGroup>
            <InsertDropdownMenu editor={editor} portal={isMobile} />
          </ToolbarGroup>
        </>
      )}

      {/* Table Controls (only shows when cursor is inside a table) */}
      {enableTableControls && (
        <>
          <ToolbarSeparator />
          <ToolbarGroup>
            <TableControlsDropdown editor={editor} portal={isMobile} />
          </ToolbarGroup>
        </>
      )}

      <Spacer />

      {/* Fullscreen toggle */}
      <ToolbarGroup>
        <Button
          data-style="ghost"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          tooltip={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFullscreen ? (
            <MdFullscreenExit className="tiptap-button-icon" />
          ) : (
            <MdFullscreen className="tiptap-button-icon" />
          )}
        </Button>
      </ToolbarGroup>
    </>
  );
};

const MobileToolbarContent = ({
  type,
  onBack,
}: {
  type: 'highlighter' | 'link';
  onBack: () => void;
}) => (
  <>
    <ToolbarGroup>
      <Button data-style="ghost" onClick={onBack}>
        <ArrowLeftIcon className="tiptap-button-icon" />
        {type === 'highlighter' ? (
          <HighlighterIcon className="tiptap-button-icon" />
        ) : (
          <LinkIcon className="tiptap-button-icon" />
        )}
      </Button>
    </ToolbarGroup>

    <ToolbarSeparator />

    {type === 'highlighter' ? (
      <ColorHighlightPopoverContent />
    ) : (
      <LinkContent />
    )}
  </>
);

export function SimpleEditor({
  label,
  content: initialContent,
  onChange,
  placeholder,
  error,
  className,
  minHeight = 500,
  outputFormat = 'json',
  contentWidth = 'full',
  fixedToolbar = true,
  returnType = 'object',
  enableInsertMenu = false,
  enableFormatMenu = false,
  enableTableControls = false,
  enableWordCount = false,
  enableSlashCommands = false,
  enableSignaturePlaceholder = false,
  enablePlaceholderMark = false,
}: SimpleEditorProps = {}) {
  const isMobile = useIsMobile();
  const { height } = useWindowSize();
  const [mobileView, setMobileView] = React.useState<
    'main' | 'highlighter' | 'link'
  >('main');
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const toolbarRef = React.useRef<HTMLDivElement>(null);

  const toggleFullscreen = React.useCallback(() => {
    setIsFullscreen((prev) => !prev);
  }, []);

  // Handle ESC key to exit fullscreen
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isFullscreen]);

  // Build extensions array dynamically based on feature flags
  const extensions = React.useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const exts: any[] = [
      StarterKit.configure({
        horizontalRule: false,
        link: {
          openOnClick: false,
          enableClickSelection: true,
        },
      }),
      HorizontalRule,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Highlight.configure({ multicolor: true }),
      Image,
      Typography,
      Superscript,
      Subscript,
      Selection,
      PlaceholderMark,
      SignaturePlaceholderNode,
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      ImageUploadNode.configure({
        accept: 'image/*',
        maxSize: MAX_FILE_SIZE,
        limit: 3,
        upload: handleImageUpload,
        onError: (error) => console.error('Upload failed:', error),
      }),
    ];

    // Add CharacterCount extension when word count is enabled
    if (enableWordCount) {
      exts.push(CharacterCount);
    }

    // Add TextStyle + FontSize + LineHeight extensions when format menu is enabled
    if (enableFormatMenu) {
      exts.push(TextStyle);
      exts.push(FontSize);
      exts.push(LineHeight);
    }

    // Add slash command extension when enabled
    if (enableSlashCommands) {
      exts.push(createSlashCommandExtension());
    }

    return exts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enableWordCount, enableFormatMenu, enableSlashCommands]);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    editorProps: {
      attributes: {
        autocomplete: 'off',
        autocorrect: 'off',
        autocapitalize: 'off',
        'aria-label':
          placeholder || 'Main content area, start typing to enter text.',
        class: 'simple-editor',
      },
    },
    extensions,
    content: (() => {
      if (!initialContent) return undefined;

      // If content is already an object (JSONContent), use it directly
      if (typeof initialContent === 'object') {
        return initialContent;
      }

      // If content is a string, determine if it's JSON or HTML
      if (typeof initialContent === 'string') {
        // Check if string starts with { (likely JSON)
        const trimmed = initialContent.trim();

        if (trimmed.startsWith('{')) {
          try {
            // Try to parse as JSON - this should work with the existing placeholder mark data
            return JSON.parse(initialContent) as JSONContent;
          } catch {
            // If parsing fails, return empty content
            return undefined;
          }
        } else {
          // For plain text/HTML, let TipTap handle it
          return trimmed;
        }
      }

      return undefined;
    })(),
    onUpdate: ({ editor }) => {
      if (onChange) {
        const jsonContent = editor.getJSON();

        if (outputFormat === 'html') {
          // Export as HTML - TipTap will automatically render the placeholder marks
          const htmlContent = editor.getHTML();
          onChange(htmlContent);
        } else {
          // Export as JSON - return as string or object based on returnType
          if (returnType === 'string') {
            onChange(JSON.stringify(jsonContent));
          } else {
            onChange(jsonContent);
          }
        }
      }
    },
  });

  const rect = useCursorVisibility({
    editor,
    overlayHeight: toolbarRef.current?.getBoundingClientRect().height ?? 0,
  });

  React.useEffect(() => {
    if (!isMobile && mobileView !== 'main') {
      setMobileView('main');
    }
  }, [isMobile, mobileView]);

  return (
    <div
      className={`${className} ${
        isFullscreen ? 'simple-editor-fullscreen-container' : ''
      }`}
    >
      {label && !isFullscreen && (
        <label className="mb-2 block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <div
        className={`simple-editor-wrapper ${
          fixedToolbar ? 'simple-editor-wrapper-fixed' : ''
        } ${isFullscreen ? 'simple-editor-fullscreen' : ''}`}
        style={{ minHeight }}
        onClick={(e) => {
          // Focus the editor when clicking anywhere in the editor area
          // but not on toolbar buttons or other interactive elements
          if (editor && !editor.isFocused && e.target instanceof HTMLElement) {
            const isToolbarClick = e.target.closest('.tiptap-toolbar');
            const isButtonClick = e.target.closest('button');
            const isInputClick = e.target.tagName === 'INPUT';

            if (!isToolbarClick && !isButtonClick && !isInputClick) {
              editor.commands.focus('end');
            }
          }
        }}
      >
        <EditorContext.Provider value={{ editor }}>
          <Toolbar
            ref={toolbarRef}
            className={fixedToolbar ? 'tiptap-toolbar-fixed' : ''}
            style={{
              ...(isMobile
                ? {
                    bottom: `calc(100% - ${height - rect.y}px)`,
                  }
                : {}),
            }}
          >
            {mobileView === 'main' ? (
              <MainToolbarContent
                onHighlighterClick={() => setMobileView('highlighter')}
                onLinkClick={() => setMobileView('link')}
                isMobile={isMobile}
                editor={editor}
                isFullscreen={isFullscreen}
                onToggleFullscreen={toggleFullscreen}
                enableInsertMenu={enableInsertMenu}
                enableFormatMenu={enableFormatMenu}
                enableTableControls={enableTableControls}
                enableSignaturePlaceholder={enableSignaturePlaceholder}
                enablePlaceholderMark={enablePlaceholderMark}
              />
            ) : (
              <MobileToolbarContent
                type={mobileView === 'highlighter' ? 'highlighter' : 'link'}
                onBack={() => setMobileView('main')}
              />
            )}
          </Toolbar>

          {/* Editor content with slash commands overlay */}
          <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <EditorContent
              editor={editor}
              role="presentation"
              className={`simple-editor-content ${
                contentWidth === 'a4' ? 'simple-editor-content-a4' : ''
              } ${fixedToolbar ? 'simple-editor-content-scrollable' : ''}`}
            />
            {enableSlashCommands && <SlashCommandsMenu editor={editor} />}
          </div>

          {/* Word count bar */}
          {enableWordCount && <WordCountBar editor={editor} />}
        </EditorContext.Provider>
      </div>
      {error && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
