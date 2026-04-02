"use client";

import * as React from "react";
import type { Editor } from "@tiptap/react";
import { useTranslations } from "next-intl";

// --- UI Primitives ---
import { Button } from "@/components/tiptap-ui-primitive/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/tiptap-ui-primitive/dropdown-menu";

// --- Icons ---
import { ChevronDownIcon } from "@/components/tiptap-icons/chevron-down-icon";
import {
  PiTable,
  PiTrash,
  PiArrowsMerge,
  PiArrowsSplit,
  PiX,
  PiArrowLineDown,
  PiArrowLineUp,
  PiArrowLineLeft,
  PiArrowLineRight,
} from "react-icons/pi";

interface TableControlsDropdownProps {
  editor: Editor | null;
  portal?: boolean;
}

export function TableControlsDropdown({
  editor,
  portal = false,
}: TableControlsDropdownProps) {
  const t = useTranslations("common");
  const [isOpen, setIsOpen] = React.useState(false);

  if (!editor || !editor.isEditable) {
    return null;
  }

  // Only show when cursor is inside a table
  if (!editor.isActive("table")) {
    return null;
  }

  const items = [
    {
      labelKey: "tiptap.table.addRowAbove",
      icon: PiArrowLineUp,
      action: () => {
        editor.chain().focus().addRowBefore().run();
        setIsOpen(false);
      },
    },
    {
      labelKey: "tiptap.table.addRowBelow",
      icon: PiArrowLineDown,
      action: () => {
        editor.chain().focus().addRowAfter().run();
        setIsOpen(false);
      },
    },
    {
      labelKey: "tiptap.table.addColumnLeft",
      icon: PiArrowLineLeft,
      action: () => {
        editor.chain().focus().addColumnBefore().run();
        setIsOpen(false);
      },
    },
    {
      labelKey: "tiptap.table.addColumnRight",
      icon: PiArrowLineRight,
      action: () => {
        editor.chain().focus().addColumnAfter().run();
        setIsOpen(false);
      },
    },
    { type: "separator" as const },
    {
      labelKey: "tiptap.table.mergeCells",
      icon: PiArrowsMerge,
      action: () => {
        editor.chain().focus().mergeCells().run();
        setIsOpen(false);
      },
    },
    {
      labelKey: "tiptap.table.splitCell",
      icon: PiArrowsSplit,
      action: () => {
        editor.chain().focus().splitCell().run();
        setIsOpen(false);
      },
    },
    { type: "separator" as const },
    {
      labelKey: "tiptap.table.deleteRow",
      icon: PiX,
      action: () => {
        editor.chain().focus().deleteRow().run();
        setIsOpen(false);
      },
    },
    {
      labelKey: "tiptap.table.deleteColumn",
      icon: PiX,
      action: () => {
        editor.chain().focus().deleteColumn().run();
        setIsOpen(false);
      },
    },
    {
      labelKey: "tiptap.table.deleteTable",
      icon: PiTrash,
      action: () => {
        editor.chain().focus().deleteTable().run();
        setIsOpen(false);
      },
    },
  ];

  return (
    <DropdownMenu modal open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          data-style="ghost"
          data-active-state="on"
          role="button"
          tabIndex={-1}
          aria-label="Table controls"
          tooltip="Table Controls"
        >
          <PiTable className="tiptap-button-icon" />
          <ChevronDownIcon className="tiptap-button-dropdown-small" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" portal={portal}>
        {items.map((item, index) => {
          if ("type" in item && item.type === "separator") {
            return (
              <div
                key={`sep-${index}`}
                style={{
                  height: 1,
                  backgroundColor: "var(--tt-gray-light-a-200)",
                  margin: "4px 0",
                }}
              />
            );
          }

          const menuItem = item as {
            labelKey: string;
            icon: React.ElementType;
            action: () => void;
          };

          return (
            <DropdownMenuItem
              key={menuItem.labelKey}
              onClick={menuItem.action}
            >
              <menuItem.icon className="tiptap-button-icon" style={{ marginRight: 6 }} />
              <span>{t(menuItem.labelKey as any)}</span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

TableControlsDropdown.displayName = "TableControlsDropdown";

export default TableControlsDropdown;
