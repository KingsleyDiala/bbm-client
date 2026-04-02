"use client";

import * as React from "react";
import type { Editor } from "@tiptap/react";
import toast from "react-hot-toast";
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
  PiPlusCircle,
  PiMinus,
  PiTable,
  PiInfoFill,
  PiYoutubeLogo,
  PiColumns,
} from "react-icons/pi";

interface InsertDropdownMenuProps {
  editor: Editor | null;
  portal?: boolean;
}

export function InsertDropdownMenu({
  editor,
  portal = false,
}: InsertDropdownMenuProps) {
  const t = useTranslations("common");
  const [isOpen, setIsOpen] = React.useState(false);

  if (!editor || !editor.isEditable) {
    return null;
  }

  const insertHorizontalRule = () => {
    editor.chain().focus().setHorizontalRule().run();
    setIsOpen(false);
  };

  const insertTable = () => {
    editor
      .chain()
      .focus()
      .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
      .run();
    setIsOpen(false);
  };

  const insertCallout = (type: "info" | "warning" | "success") => {
    const colorMap = {
      info: { bg: "#e8f4fd", border: "#2196F3", icon: "ℹ️" },
      warning: { bg: "#fff8e1", border: "#FF9800", icon: "⚠️" },
      success: { bg: "#e8f5e9", border: "#4CAF50", icon: "✅" },
    };
    const config = colorMap[type];

    const labelKey = type === "info"
      ? "tiptap.insert.information"
      : type === "warning"
        ? "tiptap.insert.warning"
        : "tiptap.insert.success";

    editor
      .chain()
      .focus()
      .insertContent({
        type: "blockquote",
        attrs: {},
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: `${config.icon} `,
                marks: [{ type: "bold" }],
              },
              {
                type: "text",
                text: t(labelKey as any),
                marks: [{ type: "bold" }],
              },
            ],
          },
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: t("tiptap.insert.placeholder"),
              },
            ],
          },
        ],
      })
      .run();
    setIsOpen(false);
  };

  const insertYouTubeVideo = () => {
    const url = prompt(t("tiptap.insert.enterYoutubeUrl"));
    if (!url || !url.trim()) return;

    // Extract video ID from various YouTube URL formats
    const videoId = extractYouTubeId(url.trim());
    if (!videoId) {
      toast.error(t("tiptap.insert.invalidYoutubeUrl"));
      return;
    }

    // Insert as an iframe HTML node
    editor
      .chain()
      .focus()
      .insertContent(
        `<div data-youtube-video style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; max-width: 100%; margin: 1rem 0;"><iframe src="https://www.youtube.com/embed/${videoId}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`
      )
      .run();
    setIsOpen(false);
  };

  const insertColumns = () => {
    editor
      .chain()
      .focus()
      .insertContent({
        type: "table",
        content: [
          {
            type: "tableRow",
            content: [
              {
                type: "tableCell",
                content: [
                  {
                    type: "paragraph",
                    content: [{ type: "text", text: t("tiptap.insert.column1") }],
                  },
                ],
              },
              {
                type: "tableCell",
                content: [
                  {
                    type: "paragraph",
                    content: [{ type: "text", text: t("tiptap.insert.column2") }],
                  },
                ],
              },
            ],
          },
        ],
      })
      .run();
    setIsOpen(false);
  };

  const items = [
    {
      labelKey: "tiptap.insert.horizontalRule",
      icon: PiMinus,
      action: insertHorizontalRule,
    },
    {
      labelKey: "tiptap.insert.table",
      icon: PiTable,
      action: insertTable,
    },
    {
      labelKey: "tiptap.insert.calloutInfo",
      icon: PiInfoFill,
      action: () => insertCallout("info"),
    },
    {
      labelKey: "tiptap.insert.calloutWarning",
      icon: PiInfoFill,
      action: () => insertCallout("warning"),
    },
    {
      labelKey: "tiptap.insert.calloutSuccess",
      icon: PiInfoFill,
      action: () => insertCallout("success"),
    },
    {
      labelKey: "tiptap.insert.youtubeVideo",
      icon: PiYoutubeLogo,
      action: insertYouTubeVideo,
    },
    {
      labelKey: "tiptap.insert.twoColumnLayout",
      icon: PiColumns,
      action: insertColumns,
    },
  ];

  return (
    <DropdownMenu modal open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          data-style="ghost"
          role="button"
          tabIndex={-1}
          aria-label="Insert element"
          tooltip="Insert"
        >
          <PiPlusCircle className="tiptap-button-icon" />
          <ChevronDownIcon className="tiptap-button-dropdown-small" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" portal={portal}>
        {items.map((item) => (
          <DropdownMenuItem
            key={item.labelKey}
            onClick={item.action}
          >
            <item.icon className="tiptap-button-icon" style={{ marginRight: 6 }} />
            <span>{t(item.labelKey as any)}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Extracts a YouTube video ID from various URL formats.
 */
function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

InsertDropdownMenu.displayName = "InsertDropdownMenu";

export default InsertDropdownMenu;
