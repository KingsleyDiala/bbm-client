"use client";

import * as React from "react";
import { Extension } from "@tiptap/react";
import type { Editor } from "@tiptap/react";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { DecorationSet } from "@tiptap/pm/view";
import { useTranslations } from "next-intl";

// --- Icons ---
import {
  PiTextHOne,
  PiTextHTwo,
  PiTextHThree,
  PiListBullets,
  PiListNumbers,
  PiCheckSquare,
  PiQuotes,
  PiCode,
  PiMinus,
  PiTable,
  PiInfoFill,
} from "react-icons/pi";

interface SlashCommandItem {
  titleKey: string;
  descriptionKey: string;
  icon: React.ElementType;
  command: (editor: Editor) => void;
}

function getSlashCommands(): SlashCommandItem[] {
  return [
    {
      titleKey: "tiptap.slash.heading1",
      descriptionKey: "tiptap.slash.heading1Desc",
      icon: PiTextHOne,
      command: (editor) =>
        editor.chain().focus().toggleHeading({ level: 1 }).run(),
    },
    {
      titleKey: "tiptap.slash.heading2",
      descriptionKey: "tiptap.slash.heading2Desc",
      icon: PiTextHTwo,
      command: (editor) =>
        editor.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      titleKey: "tiptap.slash.heading3",
      descriptionKey: "tiptap.slash.heading3Desc",
      icon: PiTextHThree,
      command: (editor) =>
        editor.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    {
      titleKey: "tiptap.slash.bulletList",
      descriptionKey: "tiptap.slash.bulletListDesc",
      icon: PiListBullets,
      command: (editor) => editor.chain().focus().toggleBulletList().run(),
    },
    {
      titleKey: "tiptap.slash.numberedList",
      descriptionKey: "tiptap.slash.numberedListDesc",
      icon: PiListNumbers,
      command: (editor) => editor.chain().focus().toggleOrderedList().run(),
    },
    {
      titleKey: "tiptap.slash.taskList",
      descriptionKey: "tiptap.slash.taskListDesc",
      icon: PiCheckSquare,
      command: (editor) => editor.chain().focus().toggleTaskList().run(),
    },
    {
      titleKey: "tiptap.slash.quote",
      descriptionKey: "tiptap.slash.quoteDesc",
      icon: PiQuotes,
      command: (editor) => editor.chain().focus().toggleBlockquote().run(),
    },
    {
      titleKey: "tiptap.slash.codeBlock",
      descriptionKey: "tiptap.slash.codeBlockDesc",
      icon: PiCode,
      command: (editor) => editor.chain().focus().toggleCodeBlock().run(),
    },
    {
      titleKey: "tiptap.slash.horizontalRule",
      descriptionKey: "tiptap.slash.horizontalRuleDesc",
      icon: PiMinus,
      command: (editor) => editor.chain().focus().setHorizontalRule().run(),
    },
    // Image command removed — base64 insertion is not production-ready.
    // Use the toolbar image button instead, which handles uploads properly.
    {
      titleKey: "tiptap.slash.table",
      descriptionKey: "tiptap.slash.tableDesc",
      icon: PiTable,
      command: (editor) =>
        editor
          .chain()
          .focus()
          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
          .run(),
    },
    {
      titleKey: "tiptap.slash.callout",
      descriptionKey: "tiptap.slash.calloutDesc",
      icon: PiInfoFill,
      command: (editor) => {
        editor
          .chain()
          .focus()
          .insertContent({
            type: "blockquote",
            content: [
              {
                type: "paragraph",
                content: [
                  {
                    type: "text",
                    text: "ℹ️ ",
                    marks: [{ type: "bold" }],
                  },
                  {
                    type: "text",
                    text: "Information",
                    marks: [{ type: "bold" }],
                  },
                ],
              },
              {
                type: "paragraph",
                content: [
                  {
                    type: "text",
                    text: "...",
                  },
                ],
              },
            ],
          })
          .run();
      },
    },
  ];
}

const slashCommandPluginKey = new PluginKey("slashCommand");

interface SlashCommandState {
  isActive: boolean;
  query: string;
  range: { from: number; to: number } | null;
  decorationSet: DecorationSet;
}

/**
 * Creates the Slash Commands TipTap extension.
 * This extension listens for "/" at the beginning of a text block and
 * provides a floating menu of insertable blocks.
 */
export function createSlashCommandExtension() {
  return Extension.create({
    name: "slashCommand",

    addProseMirrorPlugins() {
      return [
        new Plugin({
          key: slashCommandPluginKey,
          state: {
            init(): SlashCommandState {
              return {
                isActive: false,
                query: "",
                range: null,
                decorationSet: DecorationSet.empty,
              };
            },
            apply(tr, prev, _oldState, newState): SlashCommandState {
              // Check if there's a meta update from our plugin
              const meta = tr.getMeta(slashCommandPluginKey);
              if (meta) {
                return { ...prev, ...meta };
              }

              // Check on every transaction if we should show the menu
              const { selection } = newState;
              const { $from } = selection;

              // Must be a text selection (cursor)
              if (!selection.empty) {
                return {
                  isActive: false,
                  query: "",
                  range: null,
                  decorationSet: DecorationSet.empty,
                };
              }

              // Get text from start of the current text block to cursor
              const textBefore = $from.parent.textBetween(
                0,
                $from.parentOffset,
                undefined,
                "\ufffc"
              );

              // Check if text starts with /
              const match = textBefore.match(/^\/(\S*)$/);
              if (match) {
                const query = match[1];
                const from = $from.start();
                const to = $from.pos;

                return {
                  isActive: true,
                  query,
                  range: { from, to },
                  decorationSet: DecorationSet.empty,
                };
              }

              return {
                isActive: false,
                query: "",
                range: null,
                decorationSet: DecorationSet.empty,
              };
            },
          },
          props: {
            // Handle keydown to close on Escape
            handleKeyDown(view, event) {
              const state = slashCommandPluginKey.getState(view.state);
              if (!state?.isActive) return false;

              if (event.key === "Escape") {
                // Close slash commands, delete the slash character
                view.dispatch(
                  view.state.tr.setMeta(slashCommandPluginKey, {
                    isActive: false,
                    query: "",
                    range: null,
                    decorationSet: DecorationSet.empty,
                  })
                );
                return true;
              }

              return false;
            },
          },
        }),
      ];
    },
  });
}

/**
 * React component that renders the slash command floating menu.
 */
interface SlashCommandsMenuProps {
  editor: Editor | null;
}

export function SlashCommandsMenu({ editor }: SlashCommandsMenuProps) {
  const t = useTranslations("common");
  const [isActive, setIsActive] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [range, setRange] = React.useState<{
    from: number;
    to: number;
  } | null>(null);
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = React.useState<{
    top: number;
    left: number;
  }>({ top: 0, left: 0 });

  const slashCommands = React.useMemo(() => getSlashCommands(), []);

  const filteredItems = React.useMemo(() => {
    if (!query) return slashCommands;
    const lowerQuery = query.toLowerCase();
    return slashCommands.filter(
      (item) =>
        t(item.titleKey as any).toLowerCase().includes(lowerQuery) ||
        t(item.descriptionKey as any).toLowerCase().includes(lowerQuery)
    );
  }, [query, slashCommands, t]);

  // Reset selected index when items change
  React.useEffect(() => {
    setSelectedIndex(0);
  }, [filteredItems.length]);

  // Watch the plugin state for changes
  React.useEffect(() => {
    if (!editor) return;

    const updateState = () => {
      const pluginState = slashCommandPluginKey.getState(editor.state);
      if (pluginState) {
        setIsActive(pluginState.isActive);
        setQuery(pluginState.query);
        setRange(pluginState.range);
      }
    };

    editor.on("transaction", updateState);
    return () => {
      editor.off("transaction", updateState);
    };
  }, [editor]);

  // Position the menu near the cursor
  React.useEffect(() => {
    if (!editor || !isActive) return;

    const { view } = editor;
    const { from } = view.state.selection;
    const coords = view.coordsAtPos(from);
    const editorRect = view.dom.getBoundingClientRect();

    setMenuPosition({
      top: coords.bottom - editorRect.top + 4,
      left: coords.left - editorRect.left,
    });
  }, [editor, isActive, query]);

  // Handle keyboard navigation
  React.useEffect(() => {
    if (!editor || !isActive) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setSelectedIndex((prev) =>
          prev < filteredItems.length - 1 ? prev + 1 : 0
        );
        return true;
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        setSelectedIndex((prev) =>
          prev > 0 ? prev - 1 : filteredItems.length - 1
        );
        return true;
      }

      if (event.key === "Enter") {
        event.preventDefault();
        const item = filteredItems[selectedIndex];
        if (item && range) {
          // Delete the slash command text
          editor
            .chain()
            .focus()
            .deleteRange({ from: range.from, to: range.to })
            .run();
          // Execute the command
          item.command(editor);
        }
        return true;
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [editor, isActive, filteredItems, selectedIndex, range]);

  // Scroll selected item into view
  React.useEffect(() => {
    if (!menuRef.current) return;
    const selectedEl = menuRef.current.querySelector(
      `[data-index="${selectedIndex}"]`
    );
    if (selectedEl) {
      selectedEl.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  if (!isActive || !editor || filteredItems.length === 0) {
    return null;
  }

  const handleItemClick = (item: SlashCommandItem) => {
    if (range) {
      editor
        .chain()
        .focus()
        .deleteRange({ from: range.from, to: range.to })
        .run();
      item.command(editor);
    }
  };

  return (
    <div
      ref={menuRef}
      style={{
        position: "absolute",
        top: menuPosition.top,
        left: menuPosition.left,
        zIndex: 50,
        maxHeight: 320,
        overflowY: "auto",
        width: 280,
        borderRadius: 8,
        border: "1px solid var(--tt-border-color)",
        backgroundColor: "var(--tt-bg-color)",
        boxShadow:
          "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        padding: 4,
      }}
    >
      {filteredItems.map((item, index) => {
        const Icon = item.icon;
        return (
          <div
            key={item.titleKey}
            data-index={index}
            onClick={() => handleItemClick(item)}
            onMouseEnter={() => setSelectedIndex(index)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 10px",
              borderRadius: 6,
              cursor: "pointer",
              backgroundColor:
                index === selectedIndex
                  ? "var(--tt-hover-color, rgba(0,0,0,0.05))"
                  : "transparent",
              transition: "background-color 0.1s ease",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 32,
                height: 32,
                borderRadius: 6,
                border: "1px solid var(--tt-border-color)",
                backgroundColor: "var(--tt-bg-color)",
                flexShrink: 0,
              }}
            >
              <Icon style={{ width: 18, height: 18, opacity: 0.7 }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 500,
                  lineHeight: 1.3,
                }}
              >
                {t(item.titleKey as any)}
              </div>
              <div
                style={{
                  fontSize: 12,
                  opacity: 0.5,
                  lineHeight: 1.3,
                }}
              >
                {t(item.descriptionKey as any)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

SlashCommandsMenu.displayName = "SlashCommandsMenu";
