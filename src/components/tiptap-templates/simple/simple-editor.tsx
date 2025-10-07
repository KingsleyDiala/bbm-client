'use client';

import * as React from 'react';
import { EditorContent, EditorContext, useEditor } from '@tiptap/react';

interface SimpleEditorProps {
  label?: string;
  error?: string;
  content?: string | any; // Support both HTML string and JSON content
  onChange?: (value: any) => void; // Change to accept JSON content
  placeholder?: string;
  className?: string;
  minHeight?: string | number;
}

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
import { PlaceholderNode } from '@/components/tiptap-node/placeholder-node/placeholder-node-extension';
import '@/components/tiptap-node/blockquote-node/blockquote-node.scss';
import '@/components/tiptap-node/code-block-node/code-block-node.scss';
import '@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node.scss';
import '@/components/tiptap-node/list-node/list-node.scss';
import '@/components/tiptap-node/image-node/image-node.scss';
import '@/components/tiptap-node/heading-node/heading-node.scss';
import '@/components/tiptap-node/paragraph-node/paragraph-node.scss';
import '@/components/tiptap-node/placeholder-node/placeholder-node.scss';

// --- Tiptap UI ---
import { HeadingDropdownMenu } from '@/components/tiptap-ui/heading-dropdown-menu';
import { ImageUploadButton } from '@/components/tiptap-ui/image-upload-button';
import { ListDropdownMenu } from '@/components/tiptap-ui/list-dropdown-menu';
import { BlockquoteButton } from '@/components/tiptap-ui/blockquote-button';
import { CodeBlockButton } from '@/components/tiptap-ui/code-block-button';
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

// --- Icons ---
import { ArrowLeftIcon } from '@/components/tiptap-icons/arrow-left-icon';
import { HighlighterIcon } from '@/components/tiptap-icons/highlighter-icon';
import { LinkIcon } from '@/components/tiptap-icons/link-icon';

// --- Hooks ---
import { useIsMobile } from '@/hooks/use-mobile';
import { useWindowSize } from '@/hooks/use-window-size';
import { useCursorVisibility } from '@/hooks/use-cursor-visibility';
import { useCommonTranslation } from '@/hooks/use-translation';
import type { CommonTranslationFn } from '@/types/i18n';

// --- Components ---
import { FieldError } from '@/components/ui/field-error';

// --- Lib ---
import { handleImageUpload, MAX_FILE_SIZE } from '@/lib/tiptap-utils';

// --- Styles ---
import '@/components/tiptap-templates/simple/simple-editor.scss';

// Utility function to convert {{variable}} patterns to placeholder marks
const convertPlaceholderPatterns = (editor: any) => {
  const { state, view } = editor;
  const { tr, doc } = state;
  let modified = false;

  doc.descendants((node: any, pos: any) => {
    if (node.isText && node.text) {
      const text = node.text;
      const placeholderRegex = /\{\{([^}]+)\}\}/g;
      let match;
      const replacements: Array<{ from: number; to: number; name: string }> =
        [];

      while ((match = placeholderRegex.exec(text)) !== null) {
        const placeholderName = match[1];
        const from = pos + match.index;
        const to = pos + match.index + match[0].length;

        replacements.push({
          from,
          to,
          name: placeholderName,
        });
      }

      // Apply replacements in reverse order to maintain positions
      replacements.reverse().forEach(({ from, to, name }) => {
        const placeholderMark = state.schema.marks.placeholder?.create({
          name,
        });
        if (placeholderMark) {
          tr.addMark(from, to, placeholderMark);
          modified = true;
        }
      });
    }
  });

  if (modified) {
    view.dispatch(tr);
  }
};

const MainToolbarContent = ({
  onHighlighterClick,
  onLinkClick,
  isMobile,
  t,
}: {
  onHighlighterClick: () => void;
  onLinkClick: () => void;
  isMobile: boolean;
  t: CommonTranslationFn;
}) => {
  return (
    <>
      <Spacer />

      <ToolbarGroup>
        <UndoRedoButton action="undo" t={t} />
        <UndoRedoButton action="redo" t={t} />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <HeadingDropdownMenu
          levels={[1, 2, 3, 4, 5, 6]}
          portal={isMobile}
          t={t}
        />
        <ListDropdownMenu
          types={['bulletList', 'orderedList', 'taskList']}
          portal={isMobile}
          t={t}
        />
        <BlockquoteButton t={t} />
        <CodeBlockButton t={t} />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <MarkButton type="bold" t={t} />
        <MarkButton type="italic" t={t} />
        <MarkButton type="strike" t={t} />
        <MarkButton type="code" t={t} />
        <MarkButton type="underline" t={t} />
        {!isMobile ? (
          <ColorHighlightPopover />
        ) : (
          <ColorHighlightPopoverButton onClick={onHighlighterClick} />
        )}
        {!isMobile ? <LinkPopover /> : <LinkButton onClick={onLinkClick} />}
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <MarkButton type="superscript" t={t} />
        <MarkButton type="subscript" t={t} />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <TextAlignButton align="left" t={t} />
        <TextAlignButton align="center" t={t} />
        <TextAlignButton align="right" t={t} />
        <TextAlignButton align="justify" t={t} />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <ImageUploadButton text={t('editor.toolbar.image')} t={t} />
      </ToolbarGroup>

      <Spacer />

      {isMobile && <ToolbarSeparator />}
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
  error,
  content: initialContent,
  onChange,
  placeholder,
  className,
  minHeight = '300px',
}: SimpleEditorProps = {}) {
  const { t } = useCommonTranslation();
  const isMobile = useIsMobile();
  const { height } = useWindowSize();
  const [mobileView, setMobileView] = React.useState<
    'main' | 'highlighter' | 'link'
  >('main');
  const toolbarRef = React.useRef<HTMLDivElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    editorProps: {
      attributes: {
        autocomplete: 'off',
        autocorrect: 'off',
        autocapitalize: 'off',
        'aria-label': placeholder || t('editor.ariaLabels.mainContentArea'),
        class: 'simple-editor',
      },
    },
    extensions: [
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
      PlaceholderNode,
      ImageUploadNode.configure({
        accept: 'image/*',
        maxSize: MAX_FILE_SIZE,
        limit: 3,
        upload: handleImageUpload,
        onError: (error) => console.error('Upload failed:', error),
      }),
    ],
    content: initialContent || '',
    onUpdate: ({ editor }) => {
      if (onChange) {
        // Serialize editor content to JSON for rich text and placeholder support
        const jsonContent = editor.getJSON();
        onChange(jsonContent);
      }
    },
    onCreate: ({ editor }) => {
      // Convert existing {{variable}} patterns to placeholder marks
      convertPlaceholderPatterns(editor);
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

  // Convert placeholder patterns when content changes
  React.useEffect(() => {
    if (editor && initialContent) {
      if (typeof initialContent === 'string') {
        // If content is HTML string, set it and convert patterns
        editor.commands.setContent(initialContent);
        setTimeout(() => convertPlaceholderPatterns(editor), 100);
      } else {
        // If content is JSON, set it directly
        editor.commands.setContent(initialContent);
        setTimeout(() => convertPlaceholderPatterns(editor), 100);
      }
    }
  }, [editor, initialContent]);

  return (
    <div className={className}>
      {label && (
        <label className="mb-2 block text-sm text-gray-900">{label}</label>
      )}
      <div
        className="simple-editor-wrapper"
        style={{
          minHeight:
            typeof minHeight === 'number' ? `${minHeight}px` : minHeight,
        }}
      >
        <EditorContext.Provider value={{ editor }}>
          <Toolbar
            ref={toolbarRef}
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
                t={t}
              />
            ) : (
              <MobileToolbarContent
                type={mobileView === 'highlighter' ? 'highlighter' : 'link'}
                onBack={() => setMobileView('main')}
              />
            )}
          </Toolbar>

          <EditorContent
            editor={editor}
            role="presentation"
            className="simple-editor-content"
          />
        </EditorContext.Provider>
      </div>
      {error && <FieldError error={error} />}
    </div>
  );
}
