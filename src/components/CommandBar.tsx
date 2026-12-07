import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  FileSpreadsheet,
  History,
  Search,
  X,
} from 'lucide-react';
import type { UIStrings } from '../i18n/ui';
import type { LocaleCode } from '../i18n/locales';
import type { KnowledgeBase, SearchSuggestion } from '../types/knowledge';
import { SPRINGS } from '../lib/motion';
import { getAutocompleteSuggestions, highlightSegments } from '../utils/search';
import { clearHistory, loadHistory } from '../utils/searchHistory';
import { DelayedTooltip } from './DelayedTooltip';

interface CommandBarProps {
  kb: KnowledgeBase;
  ui: UIStrings;
  lang: LocaleCode;
  value: string;
  onChange: (val: string) => void;
  onSubmit: (query: string) => void;
  onUploadExcel: (file: File) => void;
  onOpenCommandPalette?: () => void;
  variant: 'hero' | 'docked';
  autoFocus?: boolean;
}

function kindLabel(kind: SearchSuggestion['kind'], ui: UIStrings): string {
  if (kind === 'rsid') return ui.suggestionTypeRsid;
  if (kind === 'gene') return ui.suggestionTypeGene;
  return ui.suggestionTypeCancer;
}

function Highlight({ text, query }: { text: string; query: string }) {
  const segments = useMemo(() => highlightSegments(text, query), [text, query]);
  return (
    <>
      {segments.map((s, i) =>
        s.match ? (
          <mark
            key={i}
            className="rounded-[3px] bg-[#6366F1]/12 px-0.5 font-semibold text-[#6366F1]"
          >
            {s.text}
          </mark>
        ) : (
          <span key={i}>{s.text}</span>
        )
      )}
    </>
  );
}

/**
 * Minimal Gallery Dual-Layer Nested Capsule Search Pod:
 * Outer soft gray halo (#F3F4F6) + Inner pure-white capsule (#FFFFFF) + Black circular → CTA.
 */
export function CommandBar({
  kb,
  ui,
  lang,
  value,
  onChange,
  onSubmit,
  onUploadExcel,
  variant,
  autoFocus = false,
}: CommandBarProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [dragActive, setDragActive] = useState(false);
  const [history, setHistory] = useState<string[]>(() => loadHistory());

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const suppressInitialFocusRef = useRef(autoFocus);
  const dragDepthRef = useRef(0);
  const listId = useId();

  const suggestions = useMemo(
    () => getAutocompleteSuggestions(kb, value, ui, 10, lang),
    [kb, value, ui, lang]
  );
  const showingHistory = open && !value.trim() && history.length > 0;
  const itemCount = showingHistory ? history.length : suggestions.length;

  useEffect(() => {
    setActiveIndex(-1);
  }, [value, showingHistory]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        !!target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (e.key === '/' && !typing && !document.querySelector('[role="dialog"]')) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const commit = (query: string) => {
    setOpen(false);
    onChange(query);
    onSubmit(query);
  };

  const clear = () => {
    onChange('');
    setOpen(true);
    inputRef.current?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (/[\r\n\t]/.test(pasted)) {
      e.preventDefault();
      const normalized = pasted
        .split(/[\r\n\t]+/)
        .map((line) => line.trim())
        .filter(Boolean)
        .join(', ');
      const input = inputRef.current;
      const start = input?.selectionStart ?? value.length;
      const end = input?.selectionEnd ?? value.length;
      const next = `${value.slice(0, start)}${normalized}${value.slice(end)}`;
      onChange(next);
      setOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      if (itemCount > 0) setActiveIndex((prev) => (prev + 1) % itemCount);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (itemCount > 0) setActiveIndex((prev) => (prev <= 0 ? itemCount - 1 : prev - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (open && activeIndex >= 0) {
        commit(showingHistory ? history[activeIndex] : suggestions[activeIndex].value);
      } else if (value.trim()) {
        commit(value);
      }
    } else if (e.key === 'Escape') {
      if (value) clear();
      else setOpen(false);
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    dragDepthRef.current += 1;
    setDragActive(true);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!dragActive) setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    dragDepthRef.current = 0;
    setDragActive(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) onUploadExcel(dropped);
  };

  const isHero = variant === 'hero';

  return (
    <div ref={containerRef} className="relative z-30 w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onUploadExcel(f);
          e.target.value = '';
        }}
      />

      {/* Outer soft frosted halo ring */}
      <motion.div
        layoutId="command-bar"
        transition={SPRINGS.layout}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-full border bg-[#F3F4F6]/70 backdrop-blur-md transition-shadow duration-200 ${
          isHero ? 'p-1.5' : 'p-1'
        } ${
          dragActive
            ? 'border-[#6366F1]/50 ring-4 ring-[#6366F1]/15'
            : 'border-black/[0.06]'
        }`}
      >
        {/* Inner icy-white frosted glass capsule */}
        <motion.div
          layout="position"
          className={`frosted-ice-glass flex items-center gap-2 rounded-full transition-colors duration-150 ${
            isHero ? 'h-[50px] pl-5 pr-1.5' : 'h-[40px] pl-4 pr-1'
          } ${
            dragActive
              ? 'border-[#6366F1]/60'
              : 'focus-within:border-[#6366F1]/55 focus-within:shadow-[0_4px_18px_-4px_rgba(99,102,241,0.16)]'
          }`}
        >
          <Search
            strokeWidth={1.75}
            className={`shrink-0 ${
              dragActive ? 'text-[#6366F1]' : 'text-[#9CA3AF]'
            } ${isHero ? 'h-4 w-4' : 'h-[15px] w-[15px]'}`}
          />

          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={open && itemCount > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
            }
            value={value}
            autoFocus={autoFocus}
            autoComplete="off"
            spellCheck={false}
            onFocus={() => {
              setHistory(loadHistory());
              if (suppressInitialFocusRef.current) {
                suppressInitialFocusRef.current = false;
                return;
              }
              setOpen(true);
            }}
            onClick={() => {
              setHistory(loadHistory());
              setOpen(true);
            }}
            onChange={(e) => {
              onChange(e.target.value);
              setOpen(true);
            }}
            onPaste={handlePaste}
            onKeyDown={handleKeyDown}
            placeholder={dragActive ? ui.podDropRelease : ui.podPlaceholder}
            aria-label={ui.podPlaceholder}
            className={`min-w-0 flex-1 bg-transparent text-[#0F1115] placeholder:text-[#9CA3AF] focus:outline-none ${
              isHero ? 'text-[14.5px]' : 'text-[13.5px]'
            }`}
          />

          {value.trim() && (
            <DelayedTooltip content={ui.clearSearch} side="bottom">
              <button
                type="button"
                onClick={clear}
                aria-label={ui.clearSearch}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#9CA3AF] transition-colors hover:bg-[#F3F4F6] hover:text-[#0F1115]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </DelayedTooltip>
          )}

          <DelayedTooltip content={ui.tooltipUploadExcel} side="bottom">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label={ui.podUploadExcelTitle}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#6B7280] transition-colors hover:bg-[#F3F4F6] hover:text-[#0F1115]"
            >
              <FileSpreadsheet className="h-4 w-4" strokeWidth={1.65} />
            </button>
          </DelayedTooltip>

          {/* Circular Pure-Black → CTA */}
          <button
            type="button"
            onClick={() => {
              if (value.trim()) commit(value);
              else inputRef.current?.focus();
            }}
            aria-label={ui.searchButton}
            className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[#111113] text-white transition-transform duration-150 hover:bg-[#27272A] active:scale-[0.98] ${
              isHero ? 'h-9 w-9' : 'h-8 w-8'
            }`}
          >
            <ArrowRight className="h-4 w-4" strokeWidth={1.85} />
          </button>
        </motion.div>
      </motion.div>

      {/* Icy-White Frosted Glass Autocomplete Popover */}
      {open && itemCount > 0 && (
        <div
          id={listId}
          role="listbox"
          className="search-popover absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-[16px] py-1.5"
        >
          {showingHistory ? (
            <>
              <div className="flex items-center justify-between px-4 pb-1 pt-1">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-medium uppercase tracking-wider text-[#9CA3AF]">
                  <History className="h-3 w-3" strokeWidth={1.65} />
                  {ui.historyTitle}
                </span>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    clearHistory();
                    setHistory([]);
                  }}
                  className="text-[11px] font-medium text-[#9CA3AF] transition-colors hover:text-[#0F1115]"
                >
                  {ui.historyClear}
                </button>
              </div>
              {history.map((h, idx) => (
                <div
                  key={h}
                  id={`${listId}-${idx}`}
                  role="option"
                  aria-selected={idx === activeIndex}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    commit(h);
                  }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`flex cursor-pointer items-center gap-2.5 px-4 py-2 transition-colors ${
                    idx === activeIndex ? 'bg-[#F7F7F8]' : 'hover:bg-[#F7F7F8]/60'
                  }`}
                >
                  <History className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" strokeWidth={1.65} />
                  <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-[#0F1115]">
                    {h}
                  </span>
                </div>
              ))}
            </>
          ) : (
            suggestions.map((item, idx) => (
              <div
                key={`${item.kind}-${item.value}`}
                id={`${listId}-${idx}`}
                role="option"
                aria-selected={idx === activeIndex}
                onMouseDown={(e) => {
                  e.preventDefault();
                  commit(item.value);
                }}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-2 transition-colors ${
                  idx === activeIndex ? 'bg-[#F7F7F8]' : 'hover:bg-[#F7F7F8]/60'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="w-10 shrink-0 font-mono text-[10.5px] uppercase text-[#9CA3AF]">
                    {kindLabel(item.kind, ui)}
                  </span>
                  <span
                    className={`truncate font-medium text-[#0F1115] ${
                      item.kind !== 'cancer' ? 'font-mono text-[13px]' : 'text-[13px]'
                    }`}
                  >
                    <Highlight text={item.label} query={value} />
                  </span>
                </div>
                <span className="min-w-0 truncate text-xs text-[#6B7280]">
                  {item.subtitle}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
