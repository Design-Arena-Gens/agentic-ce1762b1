"use client";

import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight, Folder, MoreHorizontal, Plus, Trash2 } from "lucide-react";

import { useEditorStore } from "../../lib/store";

interface PageBranchProps {
  pageId: string;
  depth?: number;
}

const INDENT = ["pl-0", "pl-4", "pl-7", "pl-10", "pl-12"]; // caps indentation depth

const PageBranch = ({ pageId, depth = 0 }: PageBranchProps) => {
  const page = useEditorStore((state) => state.pages[pageId]);
  const childIds = page?.childIds ?? [];
  const setCurrentPage = useEditorStore((state) => state.setCurrentPage);
  const createPage = useEditorStore((state) => state.createPage);
  const deletePage = useEditorStore((state) => state.deletePage);
  const currentPageId = useEditorStore((state) => state.currentPageId);
  const updatePageTitle = useEditorStore((state) => state.updatePageTitle);

  const [expanded, setExpanded] = useState(true);
  const [isRenaming, setIsRenaming] = useState(false);

  if (!page) return null;

  const handleRename = (value: string) => {
    updatePageTitle(page.id, value.trim() ? value : "Untitled");
  };

  return (
    <Fragment>
      <div
        className={`group flex items-center justify-between rounded-md px-2 py-1 text-sm hover:bg-slate-200 dark:hover:bg-slate-800 ${
          currentPageId === page.id ? "bg-slate-200/80 font-medium dark:bg-slate-800/80" : ""
        } ${INDENT[Math.min(depth, INDENT.length - 1)]}`}
      >
        <div
          role="button"
          tabIndex={0}
          onClick={() => setCurrentPage(page.id)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              setCurrentPage(page.id);
            }
          }}
          className="flex flex-1 items-center gap-2 overflow-hidden text-left outline-none"
        >
          {childIds.length ? (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setExpanded((value) => !value);
              }}
              className="rounded p-0.5 text-slate-500 transition hover:bg-slate-300/80 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-700/70 dark:hover:text-slate-200"
            >
              {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          ) : (
            <span className="w-4" />
          )}
          <Folder className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          {isRenaming ? (
            <input
              autoFocus
              defaultValue={page.title}
              onBlur={(event) => {
                handleRename(event.target.value);
                setIsRenaming(false);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  handleRename((event.target as HTMLInputElement).value);
                  setIsRenaming(false);
                }
                if (event.key === "Escape") {
                  setIsRenaming(false);
                }
              }}
              className="w-full rounded border border-slate-300 bg-white px-1 py-0.5 text-xs text-slate-900 shadow-sm focus:outline-none focus:ring-1 focus:ring-slate-400 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-slate-500"
            />
          ) : (
            <span className="truncate text-slate-700 dark:text-slate-200">{page.title}</span>
          )}
        </div>
        <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
          <button
            onClick={(event) => {
              event.stopPropagation();
              createPage(page.id);
            }}
            title="Add subpage"
            className="rounded p-1 text-slate-500 transition hover:bg-slate-300/80 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-700/70 dark:hover:text-slate-200"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={(event) => {
              event.stopPropagation();
              setIsRenaming(true);
            }}
            title="Rename"
            className="rounded p-1 text-slate-500 transition hover:bg-slate-300/80 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-700/70 dark:hover:text-slate-200"
          >
            <MoreHorizontal className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={(event) => {
              event.stopPropagation();
              deletePage(page.id);
            }}
            title="Delete"
            className="rounded p-1 text-slate-500 transition hover:bg-rose-200/80 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/40 dark:hover:text-rose-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      {expanded && childIds.length > 0 && (
        <div className="flex flex-col">
          {childIds.map((childId) => (
            <PageBranch key={childId} pageId={childId} depth={depth + 1} />
          ))}
        </div>
      )}
    </Fragment>
  );
};

const Sidebar = () => {
  const rootPageIds = useEditorStore((state) => state.rootPageIds);
  const createPage = useEditorStore((state) => state.createPage);

  return (
    <aside className="glass-pane relative flex min-h-screen flex-col border-r border-slate-200/80 bg-white/70 p-4 dark:border-slate-800/60 dark:bg-slate-900/70">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Workspace
          </h1>
          <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">Notion Clone</p>
        </div>
        <button
          onClick={() => createPage(null)}
          className="rounded-md border border-slate-300 bg-white p-2 text-slate-600 shadow-sm transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto pr-1">
        {rootPageIds.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">Create a page to get started.</p>
        ) : (
          rootPageIds.map((pageId) => <PageBranch key={pageId} pageId={pageId} depth={0} />)
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
