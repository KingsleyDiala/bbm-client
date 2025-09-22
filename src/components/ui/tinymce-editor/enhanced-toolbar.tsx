'use client';

import React from 'react';
import { CustomToolbar } from './custom-toolbar';
import { FormatSelector } from './format-selector';
import cn from '@/utils/class-names';

interface EnhancedToolbarProps {
  editor: any;
  enableBasicFormatting?: boolean;
  enableAlignment?: boolean;
  enableLists?: boolean;
  enableLinks?: boolean;
  enableTables?: boolean;
  enableColors?: boolean;
  enableMedia?: boolean;
  className?: string;
}

export const EnhancedToolbar: React.FC<EnhancedToolbarProps> = ({
  editor,
  enableBasicFormatting = true,
  enableAlignment = true,
  enableLists = true,
  enableLinks = true,
  enableTables = false,
  enableColors = false,
  enableMedia = false,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col rounded-t-md border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900',
        className
      )}
    >
      {/* Format Selector Row */}
      <div className="flex items-center gap-3 border-b border-gray-200 px-3 py-2 dark:border-gray-700">
        <FormatSelector editor={editor} className="w-48" />
      </div>

      {/* Main Toolbar */}
      <CustomToolbar
        editor={editor}
        enableBasicFormatting={enableBasicFormatting}
        enableAlignment={enableAlignment}
        enableLists={enableLists}
        enableLinks={enableLinks}
        enableTables={enableTables}
        enableColors={enableColors}
        enableMedia={enableMedia}
        className="rounded-none border-b-0"
      />
    </div>
  );
};
