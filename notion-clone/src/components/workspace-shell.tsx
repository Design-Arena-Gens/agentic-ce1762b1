"use client";

import { useEffect, useState } from "react";
import { Loader, Plus } from "lucide-react";

import { useEditorStore } from "../lib/store";
import type { Page } from "../lib/types";

import EditorView from "./editor-view";
import Sidebar from "./workspace/sidebar";

const WorkspaceShell = () => {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const unsub = useEditorStore.persist.onFinishHydration(() => {
      setHydrated(true);
    });

    if (useEditorStore.persist.hasHydrated()) {
      setHydrated(true);
    }

    return () => {
      unsub?.();
    };
  }, []);

  const currentPageId = useEditorStore((state) => state.currentPageId);
  const currentPage = useEditorStore((state) => state.pages[state.currentPageId]);
  const setCurrentPage = useEditorStore((state) => state.setCurrentPage);
  const createPage = useEditorStore((state) => state.createPage);

  useEffect(() => {
    if (!hydrated) return;
    if (!currentPageId && useEditorStore.getState().rootPageIds.length) {
      setCurrentPage(useEditorStore.getState().rootPageIds[0]);
    }
  }, [hydrated, currentPageId, setCurrentPage]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500 dark:bg-slate-950 dark:text-slate-400">
        <Loader className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!currentPage) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-100 text-center text-slate-600 dark:bg-slate-950 dark:text-slate-300">
        <p className="text-lg font-medium">You don&apos;t have any pages yet.</p>
        <button
          onClick={() => createPage(null)}
          className="flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-900 dark:hover:bg-slate-200"
        >
          <Plus className="h-4 w-4" />
          Create your first page
        </button>
      </div>
    );
  }

  return (
    <div className="grid min-h-screen grid-cols-[280px_1fr] bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar />
      <EditorView page={currentPage as Page} />
    </div>
  );
};

export default WorkspaceShell;
