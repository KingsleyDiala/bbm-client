'use client';

import React from 'react';
import { useEditor, EditorContent } from '@tiptap/react';

import StarterKit from '@tiptap/starter-kit';
import UnderlineExtension from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import TextAlign from '@tiptap/extension-text-align';
import LinkExtension from '@tiptap/extension-link';
import SuperscriptExtension from '@tiptap/extension-superscript';
import SubscriptExtension from '@tiptap/extension-subscript';
import Highlight from '@tiptap/extension-highlight';
import ImageExtension from '@tiptap/extension-image';
import Color from '@tiptap/extension-color';
import { TextStyle } from '@tiptap/extension-text-style';
import FileHandler from '@tiptap/extension-file-handler';
import { FieldError } from '@/components/ui/field-error';

import TiptapToolbar, { TiptapEditorToolsConfig } from './tiptap-toolbar';

export interface TiptapEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  label?: React.ReactNode;
  className?: string;
  labelClassName?: string;
  errorClassName?: string;
  editable?: boolean;
  tools?: TiptapEditorToolsConfig;
}

export const TiptapEditor: React.FC<TiptapEditorProps> = ({
  content,
  onChange,
  placeholder = 'Start writing...',
  disabled = false,
  error,
  label,
  className,
  labelClassName,
  errorClassName,
  editable = true,
  tools = {},
}) => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      UnderlineExtension,
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      LinkExtension.configure({
        openOnClick: false,
        autolink: true,
      }),
      SuperscriptExtension,
      SubscriptExtension,
      Highlight.configure({
        multicolor: true,
      }),
      // Conditional extensions based on tools config
      ...(tools.image
        ? [
            ImageExtension.configure({
              allowBase64: true,
            }),
            FileHandler.configure({
              allowedMimeTypes: [
                'image/jpeg',
                'image/png',
                'image/gif',
                'image/webp',
              ],
              onDrop: (currentEditor, files, pos) => {
                files.forEach((file) => {
                  // Check file size (max 5MB)
                  const maxSize = 5 * 1024 * 1024;
                  if (file.size > maxSize) {
                    alert('Image size must be less than 5MB');
                    return;
                  }

                  const reader = new FileReader();
                  reader.onload = (e) => {
                    const src = e.target?.result as string;
                    if (src) {
                      currentEditor
                        .chain()
                        .focus()
                        .insertContentAt(pos, {
                          type: 'image',
                          attrs: {
                            src,
                            alt: file.name,
                            title: file.name,
                          },
                        })
                        .run();
                    }
                  };
                  reader.onerror = () => {
                    alert('Error reading the image file');
                  };
                  reader.readAsDataURL(file);
                });
              },
              onPaste: (currentEditor, files) => {
                files.forEach((file) => {
                  // Check file size (max 5MB)
                  const maxSize = 5 * 1024 * 1024;
                  if (file.size > maxSize) {
                    alert('Image size must be less than 5MB');
                    return;
                  }

                  const reader = new FileReader();
                  reader.onload = (e) => {
                    const src = e.target?.result as string;
                    if (src) {
                      currentEditor
                        .chain()
                        .focus()
                        .setImage({
                          src,
                          alt: file.name,
                          title: file.name,
                        })
                        .run();
                    }
                  };
                  reader.onerror = () => {
                    alert('Error reading the image file');
                  };
                  reader.readAsDataURL(file);
                });
              },
            }),
          ]
        : []),
      ...(tools.colorText ? [TextStyle, Color] : []),
      Placeholder.configure({
        placeholder: placeholder,
      }),
    ],
    content,
    immediatelyRender: false,
    editable: editable && !disabled,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      onChange(html);
    },
  });

  if (!editor) {
    return null;
  }

  return (
    <div className={className}>
      {label && <label className={labelClassName}>{label}</label>}

      <div className="tiptap-editor">
        <TiptapToolbar editor={editor} tools={tools} />
        <div className="tiptap-editor__content min-h-[500px]">
          <EditorContent editor={editor} />
        </div>
      </div>

      {error && <FieldError error={error} className={errorClassName} />}
    </div>
  );
};

export default TiptapEditor;
