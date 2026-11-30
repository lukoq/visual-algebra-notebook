import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { useI18n } from "@/i18n/I18nProvider";
import { useNotesScrollNavigation } from "@/hooks/useNotesScrollNavigation";

export const Route = createFileRoute("/notes-5")({
  head: () => ({
    meta: [
      { title: "Rodzaje grup" }
    ],
  }),
  component: Notes,
});

function Notes() {
  const { locale } = useI18n();
  useNotesScrollNavigation(5);
  const [content, setContent] = useState("");

  useEffect(() => {
    const file = locale === "pl" ? "/notes-5-pl.md" : "/notes-5-en.md";
    fetch(file)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch ${file}`);
        return res.text();
      })
      .then(setContent)
      .catch(() => setContent(""));
  }, [locale]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      {content ? (
        <>
          <p className="text-[16px] text-tertiary pb-3">Elementy algebry wyższej: podgrupy normalne, grupy symetrii, grupa ilorazowa, epimorfizm, jądro homomorfizmu</p>
          <div className="w-full text-left prose prose-invert max-w-none markdown-body">
            <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{content}</ReactMarkdown>
          </div>
        </>
      ) : (
        <div className="text-left text-sm text-muted-foreground/60">Loading&hellip;</div>
      )}
    </div>
  );
}
