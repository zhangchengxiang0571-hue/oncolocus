import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowRight, History, Search, X } from 'lucide-react';
import type { UIStrings } from '../i18n/ui';
import type { KnowledgeBase, SearchSuggestion } from '../types/knowledge';
import { getAutocompleteSuggestions, highlightSegments } from '../utils/search';
import { clearHistory, loadHistory } from '../utils/searchHistory';

interface SearchBarProps {
  kb: KnowledgeBase;
  ui: UIStrings;
  value: string;
  onChange: (val: string) => void;
  onSubmit: (query: string) => void;
  size?: 'lg' | 'md';
  autoFocus?: boolean;
}

const KIND_CHIP = {
  rsid: 'border-[#157A6E]/30 bg-[#EEF8F4] text-[#0F6E56]',
  gene: 'border-[#0E416D]/25 bg-[#F2F6FA] text-[#0E416D]',
  cancer: 'border-[#DCD7CD] bg-[#F7F5F0] text-[#5E6873]',
} as const;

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
            className="rounded-[2px] bg-[#0E416D]/[0.1] px-0.5 font-semibold text-[#0E416D]"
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

export function SearchBar({
  kb,
  ui,
  value,
  onChange,
  onSubmit,
  size = 'lg',
  autoFocus = false,
}: SearchBarProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [history, setHistory] = useState<string[]>(() => loadHistory());
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const suppressInitialFocusRef = useRef(autoFocus);
  const listId = useId();

  const suggestions = useMemo(
    () => getAutocompleteSuggestions(kb, value, ui, 10),
    [kb, value, ui]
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

  const isLarge = size === 'lg';

  return (
    <div ref={containerRef} className="relative z-30 w-full">
      <div
        className={`flex items-center bg-white ${
          isLarge
            ? 'search-shell h-[58px] rounded-[6px] border border-[#CFC9BD] pl-4 pr-2 sm:pl-5'
            : 'search-shell-compact h-11 rounded-[6px] border border-[#CFC9BD] pl-3.5 pr-1.5'
        }`}
      >
        <Search
          strokeWidth={1.65}
          className={`shrink-0 text-[#5E6873] ${isLarge ? 'mr-3 h-[18px] w-[18px]' : 'mr-2.5 h-4 w-4'}`}
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open && itemCount > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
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
          placeholder={ui.searchPlaceholder}
          aria-label={ui.searchPlaceholder}
          className={`min-w-0 flex-1 bg-transparent text-[#14191F] placeholder:text-[#8A929B] focus:outline-none ${
            isLarge ? 'text-[15.5px]' : 'text-sm'
          }`}
        />
        {isLarge && !value.trim() && (
          <kbd
            className="no-print mr-2 hidden h-6 shrink-0 items-center rounded-[4px] border border-[#DCD7CD] bg-[#F7F5F0] px-1.5 font-mono text-[11px] font-medium text-[#8A929B] md:inline-flex"
            title={ui.shortcutHint('/')}
          >
            /
          </kbd>
        )}
        {value.trim() && (
          <button
            type="button"
            onClick={clear}
            aria-label={ui.clearSearch}
            className="no-print mr-1.5 rounded-[4px] p-1.5 text-[#8A929B] transition-colors hover:bg-[#EFECE5] hover:text-[#14191F]"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.65} />
          </button>
        )}
        <button
          type="button"
          onClick={() => commit(value)}
          className={`no-print inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[4px] bg-[#0E416D] font-medium text-white transition-colors hover:bg-[#092D4E] ${
            isLarge ? 'h-10 px-4 text-[13px]' : 'h-8 px-3 text-xs'
          }`}
        >
          <span>{ui.searchButton}</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.65} />
        </button>
      </div>

      {/* Solid opaque autocomplete dropdown */}
      {open && itemCount > 0 && (
        <div
          id={listId}
          role="listbox"
          className="panel-in absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-[6px] border border-[#CFC9BD] bg-white py-1 shadow-[0_14px_34px_-8px_rgba(20,25,31,0.16)]"
        >
          {showingHistory ? (
            <>
              <div className="flex items-center justify-between px-3.5 pb-1 pt-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#8A929B]">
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
                  className="text-[11px] font-medium text-[#8A929B] transition-colors hover:text-[#0E416D]"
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
                  className={`flex cursor-pointer items-center gap-2.5 px-3.5 py-2 transition-colors ${
                    idx === activeIndex ? 'bg-[#F7F5F0]' : 'hover:bg-[#FAF8F4]'
                  }`}
                >
                  <History className="h-3.5 w-3.5 shrink-0 text-[#8A929B]" strokeWidth={1.65} />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-[#14191F]">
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
                className={`flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 transition-colors ${
                  idx === activeIndex ? 'bg-[#F7F5F0]' : 'hover:bg-[#FAF8F4]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`shrink-0 rounded-[4px] border px-1.5 py-0.5 font-mono text-[10.5px] font-medium uppercase ${KIND_CHIP[item.kind]}`}
                  >
                    {kindLabel(item.kind, ui)}
                  </span>
                  <span
                    className={`truncate font-medium text-[#14191F] ${
                      item.kind !== 'cancer' ? 'font-mono text-[13.5px]' : 'text-sm'
                    }`}
                  >
                    <Highlight text={item.label} query={value} />
                  </span>
                </div>
                <span className="min-w-0 truncate text-xs text-[#5E6873]">{item.subtitle}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
