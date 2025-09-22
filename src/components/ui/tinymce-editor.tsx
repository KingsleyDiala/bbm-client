'use client';

import dynamic from 'next/dynamic';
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
  useCustomToolbar?: boolean;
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
  // Save functionality
  onSave?: (content: string) => void;
}

// Create a loading component that matches the editor height
const EditorSkeleton = ({ height = 400 }: { height?: number }) => (
  <div className="space-y-3">
    <Skeleton className="h-10 w-full rounded-md" />
    <Skeleton className="w-full rounded-md" style={{ height: `${height}px` }} />
  </div>
);

// Dynamically import the entire TinyMCE component
const TinyMCEEditorInternal = dynamic(
  () => import('./tinymce-editor-internal'),
  {
    ssr: false,
    loading: () => <EditorSkeleton />,
  }
);

export default function TinyMCEEditor(props: TinyMCEEditorProps) {
  return <TinyMCEEditorInternal {...props} />;
}
