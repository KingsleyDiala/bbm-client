"use client";

import * as React from "react";
import type { Editor } from "@tiptap/react";
import { useTranslations } from "next-intl";

interface WordCountBarProps {
  editor: Editor | null;
}

export function WordCountBar({ editor }: WordCountBarProps) {
  const t = useTranslations("common");
  const [counts, setCounts] = React.useState({ words: 0, characters: 0 });

  React.useEffect(() => {
    if (!editor) return;

    const updateCounts = () => {
      const storage = editor.storage.characterCount;
      if (storage) {
        setCounts({
          words: storage.words() ?? 0,
          characters: storage.characters() ?? 0,
        });
      }
    };

    // Initial count
    updateCounts();

    // Listen to updates
    editor.on("update", updateCounts);
    return () => {
      editor.off("update", updateCounts);
    };
  }, [editor]);

  if (!editor) {
    return null;
  }

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        padding: "4px 12px",
        borderTop: "1px solid var(--tt-border-color)",
        backgroundColor: "var(--tt-bg-color)",
        fontSize: "12px",
        color: "var(--tt-gray-light-400)",
        userSelect: "none",
        flexShrink: 0,
      }}
    >
      <span>
        {counts.words}{" "}
        {counts.words === 1
          ? t("tiptap.wordCount.word")
          : t("tiptap.wordCount.words")}{" "}
        &middot; {counts.characters}{" "}
        {counts.characters === 1
          ? t("tiptap.wordCount.character")
          : t("tiptap.wordCount.characters")}
      </span>
    </div>
  );
}

WordCountBar.displayName = "WordCountBar";

export default WordCountBar;
