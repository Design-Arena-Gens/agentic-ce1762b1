"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ElementType,
  type KeyboardEvent,
} from "react";
import {
  CheckSquare,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Minus,
  Plus,
  Quote,
  Text,
  Trash2,
  Type,
} from "lucide-react";

import { useEditorStore } from "../../lib/store";
import type { Block, BlockType, Page } from "../../lib/types";

interface BlocksEditorProps {
  page: Page;
}

interface BlockConfig {
  label: string;
  placeholder: string;
  className: string;
  icon: ElementType;
}

const blockConfig: Record<BlockType, BlockConfig> = {
  text: {
    label: "Text",
    placeholder: "Type '/' for commands",
    className: "text-base leading-7",
    icon: Text,
  },
  heading1: {
    label: "Heading 1",
    placeholder: "Heading 1",
    className: "text-4xl font-bold tracking-tight",
    icon: Heading1,
  },
  heading2: {
    label: "Heading 2",
    placeholder: "Heading 2",
    className: "text-3xl font-semibold tracking-tight",
    icon: Heading2,
  },
  heading3: {
    label: "Heading 3",
    placeholder: "Heading 3",
    className: "text-2xl font-semibold",
    icon: Heading3,
  },
  todo: {
    label: "To-do",
    placeholder: "To-do",
    className: "text-base leading-7",
    icon: CheckSquare,
  },
  bulleted: {
    label: "Bulleted list",
    placeholder: "List item",
    className: "text-base leading-7",
    icon: List,
  },
  numbered: {
    label: "Numbered list",
    placeholder: "List item",
    className: "text-base leading-7",
    icon: ListOrdered,
  },
  quote: {
    label: "Quote",
    placeholder: "Quote",
    className: "border-l-4 border-slate-300/70 pl-4 italic text-slate-600 dark:border-slate-700 dark:text-slate-300",
    icon: Quote,
  },
  divider: {
    label: "Divider",
    placeholder: "",
    className: "",
    icon: Minus,
  },
};

const blockOptions = Object.entries(blockConfig).map(([value, config]) => ({
  value: value as BlockType,
  label: config.label,
  icon: config.icon,
}));

const setCaretToEnd = (element: HTMLElement) => {
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  range.selectNodeContents(element);
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
};

const focusBlock = (blockId: string, toEnd = true) => {
  const element = document.querySelector<HTMLElement>(`[data-block-id="${blockId}"]`);
  if (!element) return;
  element.focus();
  if (toEnd) setCaretToEnd(element);
};

interface BlockRowProps {
  pageId: string;
  block: Block;
  index: number;
  blockIds: string[];
  numberedIndex: number;
}

const BlockRow = ({ pageId, block, index, blockIds, numberedIndex }: BlockRowProps) => {
  const updateBlockText = useEditorStore((state) => state.updateBlockText);
  const setBlockType = useEditorStore((state) => state.setBlockType);
  const toggleTodo = useEditorStore((state) => state.toggleTodo);
  const addBlock = useEditorStore((state) => state.addBlock);
  const deleteBlock = useEditorStore((state) => state.deleteBlock);

  const editorRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!editorRef.current) return;
    if (block.type === "divider") return;
    if (editorRef.current.textContent !== block.text) {
      editorRef.current.textContent = block.text;
    }
  }, [block.text, block.type]);

  const handleInput = useCallback(() => {
    if (!editorRef.current) return;
    updateBlockText(pageId, block.id, editorRef.current.textContent ?? "");
  }, [block.id, pageId, updateBlockText]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      const newBlockId = addBlock(pageId, block.id);
      requestAnimationFrame(() => focusBlock(newBlockId));
      return;
    }

    if (event.key === "Backspace") {
      const selection = window.getSelection();
      const isCollapsed = selection?.isCollapsed ?? false;
      const caretAtStart = isCollapsed && (selection?.anchorOffset ?? 0) === 0;

      if ((block.text.length === 0 || editorRef.current?.textContent === "") && caretAtStart) {
        event.preventDefault();
        const previousId = blockIds[index - 1];
        const nextId = blockIds[index + 1];
        deleteBlock(pageId, block.id);
        const target = previousId ?? nextId;
        if (target) {
          requestAnimationFrame(() => focusBlock(target));
        }
        return;
      }
    }

    if (event.key === "Escape" && menuOpen) {
      setMenuOpen(false);
    }
  };

  const config = blockConfig[block.type];

  const divider = block.type === "divider";

  const numberedMarker = useMemo(() => {
    if (block.type !== "numbered") return null;
    return `${numberedIndex + 1}.`;
  }, [block.type, numberedIndex]);

  const renderContent = () => {
    if (divider) {
      return (
        <div className="my-3 h-px w-full bg-gradient-to-r from-transparent via-slate-300 to-transparent dark:via-slate-700" />
      );
    }

    if (block.type === "todo") {
      return (
        <div className="flex w-full items-baseline gap-3">
          <input
            type="checkbox"
            checked={Boolean(block.checked)}
            onChange={() => toggleTodo(pageId, block.id)}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-500 dark:border-slate-600 dark:bg-slate-900"
          />
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            data-block-id={block.id}
            data-placeholder={config.placeholder}
            className={`content-editable flex-1 ${config.className} ${
              block.checked ? "text-slate-400 line-through" : ""
            }`}
            onInput={handleInput}
            onKeyDown={handleKeyDown}
          />
        </div>
      );
    }

    return (
      <div className="flex w-full items-start gap-3">
        {block.type === "bulleted" && <span className="select-none pt-1 text-lg">•</span>}
        {block.type === "numbered" && (
          <span className="select-none pt-1 text-lg text-slate-500">{numberedMarker}</span>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          data-block-id={block.id}
          data-placeholder={config.placeholder}
          className={`content-editable flex-1 ${config.className}`}
          onInput={handleInput}
          onKeyDown={handleKeyDown}
        />
      </div>
    );
  };

  return (
    <div className="group relative flex items-stretch gap-3 rounded-md px-1 py-1 hover:bg-white/70 dark:hover:bg-slate-800/60">
      <div className="relative flex flex-col items-center justify-start pt-1 opacity-0 transition group-hover:opacity-100">
        <button
          type="button"
          onClick={() => setMenuOpen((value) => !value)}
          className="mb-1 rounded-md border border-slate-300 bg-white p-1 text-slate-600 shadow-sm transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Type className="h-4 w-4" />
        </button>
        {!divider && (
          <button
            type="button"
            onClick={() => {
              const previousId = blockIds[index - 1];
              deleteBlock(pageId, block.id);
              if (previousId) {
                requestAnimationFrame(() => focusBlock(previousId));
              }
            }}
            className="rounded-md border border-slate-300 bg-white p-1 text-slate-600 shadow-sm transition hover:bg-rose-100 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-rose-500/40 dark:hover:text-rose-100"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
        {menuOpen && (
          <div className="absolute left-10 top-0 z-30 w-48 rounded-lg border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between px-1 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Turn into
              <button
                onClick={() => setMenuOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                ×
              </button>
            </div>
            <ul className="space-y-1 text-sm">
              {blockOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <li key={option.value}>
                    <button
                      className={`flex w-full items-center gap-2 rounded-md px-2 py-1 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800 ${
                        block.type === option.value ? "bg-slate-100 font-medium dark:bg-slate-800" : ""
                      }`}
                      onClick={() => {
                        setBlockType(pageId, block.id, option.value);
                        setMenuOpen(false);
                        requestAnimationFrame(() => focusBlock(block.id));
                      }}
                    >
                      <Icon className="h-4 w-4" />
                      {option.label}
                    </button>
                  </li>
                );
              })}
              <li>
                <button
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800"
                  onClick={() => {
                    const newBlockId = addBlock(pageId, block.id);
                    setMenuOpen(false);
                    requestAnimationFrame(() => focusBlock(newBlockId));
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Add block below
                </button>
              </li>
            </ul>
          </div>
        )}
      </div>
      <div className="flex-1">{renderContent()}</div>
    </div>
  );
};

const BlocksEditor = ({ page }: BlocksEditorProps) => {
  const blockIds = page.blocks.map((block) => block.id);

  return (
    <div className="flex flex-col gap-2">
      {page.blocks.map((block, index) => (
        <BlockRow
          key={block.id}
          pageId={page.id}
          block={block}
          index={index}
          blockIds={blockIds}
          numberedIndex={
            block.type === "numbered"
              ? page.blocks.slice(0, index + 1).filter((item) => item.type === "numbered").length - 1
              : 0
          }
        />
      ))}
      <button
        onClick={() => {
          const newBlockId = useEditorStore.getState().addBlock(page.id, null);
          requestAnimationFrame(() => focusBlock(newBlockId));
        }}
        className="mt-4 inline-flex items-center gap-2 rounded-md border border-dashed border-slate-300 px-4 py-2 text-sm text-slate-500 transition hover:border-slate-400 hover:text-slate-700 dark:border-slate-700 dark:text-slate-400 dark:hover:border-slate-500 dark:hover:text-slate-200"
      >
        <Plus className="h-4 w-4" />
        Add block
      </button>
    </div>
  );
};

export default BlocksEditor;
