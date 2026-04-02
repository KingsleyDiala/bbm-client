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
import { SuperscriptIcon } from "@/components/tiptap-icons/superscript-icon";
import { SubscriptIcon } from "@/components/tiptap-icons/subscript-icon";
import {
  PiTextAa,
  PiTextStrikethrough,
  PiArrowLineDown,
} from "react-icons/pi";

interface FontSizeOption {
  labelKey: string;
  value: string;
  style?: React.CSSProperties;
}

const FONT_SIZES: FontSizeOption[] = [
  { labelKey: "tiptap.format.small", value: "14px", style: { fontSize: "12px" } },
  { labelKey: "tiptap.format.normal", value: "", style: { fontSize: "14px" } },
  { labelKey: "tiptap.format.large", value: "20px", style: { fontSize: "16px" } },
  { labelKey: "tiptap.format.huge", value: "24px", style: { fontSize: "18px" } },
];

interface LineHeightOption {
  labelKey: string;
  value: string;
}

const LINE_HEIGHTS: LineHeightOption[] = [
  { labelKey: "tiptap.format.compact", value: "1" },
  { labelKey: "tiptap.format.normalSpacing", value: "1.5" },
  { labelKey: "tiptap.format.relaxed", value: "1.75" },
  { labelKey: "tiptap.format.double", value: "2" },
];

interface FormatDropdownMenuProps {
  editor: Editor | null;
  portal?: boolean;
}

export function FormatDropdownMenu({
  editor,
  portal = false,
}: FormatDropdownMenuProps) {
  const t = useTranslations("common");
  const [isOpen, setIsOpen] = React.useState(false);

  if (!editor || !editor.isEditable) {
    return null;
  }

  const setFontSize = (size: string) => {
    if (!size) {
      // "Normal" — clear any custom font size
      editor.chain().focus().unsetFontSize().run();
    } else {
      editor.chain().focus().setFontSize(size).run();
    }
    setIsOpen(false);
  };

  const clearFormatting = () => {
    editor.chain().focus().unsetAllMarks().clearNodes().run();
    setIsOpen(false);
  };

  const toggleSuperscript = () => {
    editor.chain().focus().toggleSuperscript().run();
    setIsOpen(false);
  };

  const toggleSubscript = () => {
    editor.chain().focus().toggleSubscript().run();
    setIsOpen(false);
  };

  const setLineHeight = (height: string) => {
    editor.chain().focus().setLineHeight(height).run();
    setIsOpen(false);
  };

  return (
    <DropdownMenu modal open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          data-style="ghost"
          role="button"
          tabIndex={-1}
          aria-label="Format text"
          tooltip="Format"
        >
          <PiTextAa className="tiptap-button-icon" />
          <ChevronDownIcon className="tiptap-button-dropdown-small" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" portal={portal}>
        {/* Font Size */}
        <div style={{ padding: "4px 8px", fontSize: "11px", opacity: 0.6, textTransform: "uppercase" as const, letterSpacing: "0.05em" }}>
          {t("tiptap.format.fontSize")}
        </div>
        {FONT_SIZES.map((size) => (
          <DropdownMenuItem
            key={size.labelKey}
            onClick={() => setFontSize(size.value)}
          >
            <span style={size.style}>{t(size.labelKey as any)}</span>
          </DropdownMenuItem>
        ))}

        <div style={{ height: 1, backgroundColor: "var(--tt-gray-light-a-200)", margin: "4px 0" }} />

        {/* Line Height */}
        <div style={{ padding: "4px 8px", fontSize: "11px", opacity: 0.6, textTransform: "uppercase" as const, letterSpacing: "0.05em" }}>
          {t("tiptap.format.lineHeight")}
        </div>
        {LINE_HEIGHTS.map((lh) => (
          <DropdownMenuItem
            key={lh.labelKey}
            onClick={() => setLineHeight(lh.value)}
          >
            <PiArrowLineDown className="tiptap-button-icon" style={{ marginRight: 6 }} />
            <span>{t(lh.labelKey as any)}</span>
          </DropdownMenuItem>
        ))}

        <div style={{ height: 1, backgroundColor: "var(--tt-gray-light-a-200)", margin: "4px 0" }} />

        {/* Superscript & Subscript */}
        <DropdownMenuItem onClick={toggleSuperscript}>
          <SuperscriptIcon className="tiptap-button-icon" style={{ marginRight: 6 }} />
          <span>{t("tiptap.format.superscript")}</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={toggleSubscript}>
          <SubscriptIcon className="tiptap-button-icon" style={{ marginRight: 6 }} />
          <span>{t("tiptap.format.subscript")}</span>
        </DropdownMenuItem>

        <div style={{ height: 1, backgroundColor: "var(--tt-gray-light-a-200)", margin: "4px 0" }} />

        {/* Clear formatting */}
        <DropdownMenuItem onClick={clearFormatting}>
          <PiTextStrikethrough className="tiptap-button-icon" style={{ marginRight: 6 }} />
          <span>{t("tiptap.format.clearFormatting")}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

FormatDropdownMenu.displayName = "FormatDropdownMenu";

export default FormatDropdownMenu;
