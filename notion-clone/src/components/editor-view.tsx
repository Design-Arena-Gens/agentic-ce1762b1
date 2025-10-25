"use client";

import { useMemo } from "react";
import { CalendarClock, Plus } from "lucide-react";

import { useEditorStore } from "../lib/store";
import type { Page } from "../lib/types";

import BlocksEditor from "./editor/blocks-editor";

interface EditorViewProps {
  page: Page;
}

const EditorView = ({ page }: EditorViewProps) => {
  const pages = useEditorStore((state) => state.pages);
  const updatePageTitle = useEditorStore((state) => state.updatePageTitle);
  const createPage = useEditorStore((state) => state.createPage);
  const setCurrentPage = useEditorStore((state) => state.setCurrentPage);

  const breadcrumb = useMemo(() => {
    const chain: Page[] = [];
    let parentId = page.parentId;

    while (parentId) {
      const parent = pages[parentId];
      if (!parent) break;
      chain.unshift(parent);
      parentId = parent.parentId;
    }

    return chain;
  }, [page.parentId, pages]);

  return (
    <section className="flex min-h-screen flex-col bg-gradient-to-br from-slate-50 to-slate-100 px-10 pb-24 pt-12 dark:from-slate-950 dark:to-slate-900">
      <div className="mx-auto w-full max-w-5xl">
        <nav className="mb-6 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          {breadcrumb.map((crumb) => (
            <button
              key={crumb.id}
              onClick={() => setCurrentPage(crumb.id)}
              className="rounded-md bg-transparent px-2 py-1 hover:bg-slate-200/60 hover:text-slate-700 dark:hover:bg-slate-800/70 dark:hover:text-slate-200"
            >
              {crumb.title}
            </button>
          ))}
          {breadcrumb.length > 0 && <span className="text-slate-400">/</span>}
          <span className="font-medium text-slate-700 dark:text-slate-200">{page.title}</span>
        </nav>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <input
            className="w-full flex-1 border-none bg-transparent text-4xl font-semibold text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100"
            value={page.title}
            placeholder="Untitled"
            onChange={(event) => updatePageTitle(page.id, event.target.value)}
          />
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1 rounded-full bg-slate-200/70 px-3 py-1 dark:bg-slate-800/70">
              <CalendarClock className="h-3.5 w-3.5" />
              Updated {new Date(page.updatedAt).toLocaleString()}
            </span>
            <button
              onClick={() => {
                createPage(page.id);
              }}
              className="flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-900 dark:hover:bg-slate-200"
            >
              <Plus className="h-3.5 w-3.5" />
              New subpage
            </button>
          </div>
        </div>
        <div className="editor-prose">
          <BlocksEditor page={page} />
        </div>
      </div>
    </section>
  );
};

export default EditorView;
