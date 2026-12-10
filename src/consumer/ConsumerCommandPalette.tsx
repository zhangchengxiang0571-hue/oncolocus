import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BookOpen, ClipboardList, FlaskConical, Printer, Search, Upload } from 'lucide-react';
import type { KnowledgeBase } from '../types/knowledge';
import { getLocalizedCancerName, type LocaleCode } from '../i18n/locales';
import { EASINGS } from '../lib/motion';
import { normalizeQuery } from '../utils/search';
import { getCancerScreeningMeta } from './cancerScreeningMeta';
import { LAYMAN_SYNONYMS } from './laymanSynonyms';
import { getConsumerUI } from './consumerI18n';
import { getSystemTheme } from './systemTheme';

interface ConsumerCommandPaletteProps {
  open: boolean;
  onClose: () => void;
  kb: KnowledgeBase;
  lang: LocaleCode;
  onSelectQuery: (query: string) => void;
  onLoadSample: () => void;
  onUploadReport: () => void;
  onOpenSheet: () => void;
  onOpenGuide: () => void;
  onPrintSheet: () => void;
}

type PaletteGroup = 'terms' | 'actions';

interface PaletteItem {
  id: string;
  group: PaletteGroup;
  label: string;
  meta?: string;
  dotColor?: string;
  icon?: 'sample' | 'upload' | 'sheet' | 'guide' | 'print';
  run: () => void;
}

/** Apple Spotlight / Health frosted-glass quick search palette. */
export function ConsumerCommandPalette({
  open,
  onClose,
  kb,
  lang,
  onSelectQuery,
  onLoadSample,
  onUploadReport,
  onOpenSheet,
  onOpenGuide,
  onPrintSheet,
}: ConsumerCommandPaletteProps) {
  const ui = getConsumerUI(lang);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!open) return undefined;
    setQuery('');
    setActiveIndex(0);
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const items = useMemo<PaletteItem[]>(() => {
    const raw = query.trim();
    const q = normalizeQuery(raw);
    const out: PaletteItem[] = [];
    const seen = new Set<string>();

    const pushTerm = (label: string, meta: string, dotColor?: string) => {
      const key = normalizeQuery(label);
      if (seen.has(key)) return;
      seen.add(key);
      out.push({
        id: `term-${key}`,
        group: 'terms',
        label,
        meta,
        dotColor,
        run: () => {
          onSelectQuery(label);
          onClose();
        },
      });
    };

    if (!q) {
      for (const term of ui.quickTerms) pushTerm(term, '', '#0284C7');
    } else {
      for (const cancer of Object.values(kb.cancers)) {
        const localized = getLocalizedCancerName(cancer, lang);
        const hay = normalizeQuery(`${localized} ${cancer.name} ${cancer.nameZh} ${cancer.nameEn} ${cancer.id}`);
        if (!hay.includes(q)) continue;
        const key = normalizeQuery(localized);
        if (seen.has(key)) continue;
        seen.add(key);
        const sysTheme = getSystemTheme(getCancerScreeningMeta(cancer.id, lang)?.bodySystem);
        out.push({
          id: `cancer-${cancer.id}`,
          group: 'terms',
          label: localized,
          meta: ui.colCancer,
          dotColor: sysTheme.accent,
          run: () => {
            onSelectQuery(cancer.name);
            onClose();
          },
        });
      }
      for (const entry of LAYMAN_SYNONYMS) {
        const cancerNames = entry.cancerIds
          .map((id) => {
            const c = kb.cancers[id];
            return c ? getLocalizedCancerName(c, lang) : undefined;
          })
          .filter((name): name is string => Boolean(name));
        const firstTheme = entry.cancerIds[0]
          ? getSystemTheme(getCancerScreeningMeta(entry.cancerIds[0], lang)?.bodySystem)
          : null;
        for (const term of entry.terms) {
          if (!normalizeQuery(term).includes(q)) continue;
          pushTerm(term, cancerNames.slice(0, 2).join(' · '), firstTheme?.accent);
        }
      }
    }

    const actions: Array<PaletteItem & { keywords: string }> = [
      {
        id: 'act-sample',
        group: 'actions',
        label: ui.actSample,
        meta: ui.actSampleMeta,
        icon: 'sample',
        keywords: '示例 演示 报告 sample demo',
        run: () => {
          onClose();
          onLoadSample();
        },
      },
      {
        id: 'act-upload',
        group: 'actions',
        label: ui.actUpload,
        meta: 'Excel / CSV / TXT',
        icon: 'upload',
        keywords: '上传 报告 excel csv txt 文件 upload',
        run: () => {
          onClose();
          onUploadReport();
        },
      },
      {
        id: 'act-sheet',
        group: 'actions',
        label: ui.actSheet,
        meta: ui.actSheetMeta,
        icon: 'sheet',
        keywords: '清单 沟通单 就医 sheet 打印 doctor',
        run: () => {
          onClose();
          onOpenSheet();
        },
      },
      {
        id: 'act-guide',
        group: 'actions',
        label: ui.actGuide,
        meta: ui.actGuideMeta,
        icon: 'guide',
        keywords: '指南 怎么看 报告解读 名词 snp rs 基因型 guide how to read',
        run: () => {
          onClose();
          onOpenGuide();
        },
      },
      {
        id: 'act-print',
        group: 'actions',
        label: ui.actPrint,
        meta: ui.actPrintMeta,
        icon: 'print',
        keywords: '打印 pdf 保存 导出 print',
        run: () => {
          onClose();
          onPrintSheet();
        },
      },
    ];

    for (const action of actions) {
      if (!q || normalizeQuery(`${action.label} ${action.keywords}`).includes(q)) out.push(action);
    }

    return out.slice(0, 24);
  }, [query, kb, lang, ui, onSelectQuery, onClose, onLoadSample, onUploadReport, onOpenSheet, onOpenGuide, onPrintSheet]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    itemRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (items.length > 0) setActiveIndex((prev) => (prev + 1) % items.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (items.length > 0) setActiveIndex((prev) => (prev <= 0 ? items.length - 1 : prev - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      items[activeIndex]?.run();
    }
  };

  const renderIcon = (item: PaletteItem) => {
    switch (item.icon) {
      case 'sample':
        return (
          <span className="inline-flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-[8px] bg-[#E0F2FE] text-[#0284C7]">
            <FlaskConical className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
        );
      case 'upload':
        return (
          <span className="inline-flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-[8px] bg-[#E0E7FF] text-[#4F46E5]">
            <Upload className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
        );
      case 'sheet':
        return (
          <span className="inline-flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-[8px] bg-[#CCFBF1] text-[#0D9488]">
            <ClipboardList className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
        );
      case 'guide':
        return (
          <span className="inline-flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-[8px] bg-[#FEF3C7] text-[#D97706]">
            <BookOpen className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
        );
      case 'print':
        return (
          <span className="inline-flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-[8px] bg-[#F1F5F9] text-[#475569]">
            <Printer className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
        );
      default:
        return (
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: item.dotColor ?? '#0284C7' }}
            aria-hidden="true"
          />
        );
    }
  };

  const groups: Array<{ key: PaletteGroup; title: string }> = [
    { key: 'terms', title: ui.paletteGroupTerms },
    { key: 'actions', title: ui.paletteGroupActions },
  ];

  let flatCursor = 0;

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={ui.paletteTitle}
          className="no-print fixed inset-0 z-[9999] flex items-start justify-center px-4 pt-[14vh]"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-[6px]"
          />

          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -4 }}
            transition={{ duration: 0.18, ease: EASINGS.smoothOut }}
            className="relative z-10 w-full max-w-[580px] overflow-hidden rounded-[22px] bg-white/92 shadow-[0_28px_72px_-16px_rgba(15,23,42,0.22),0_0_0_1px_rgba(15,23,42,0.06)] backdrop-blur-2xl"
          >
            <div className="flex h-13 items-center gap-3 border-b border-slate-100 px-4.5">
              <Search className="h-4.5 w-4.5 shrink-0 text-[#0071E3]" strokeWidth={2} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={ui.palettePlaceholder}
                aria-label={ui.palettePlaceholder}
                spellCheck={false}
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent text-[14.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Esc"
                className="shrink-0 rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[11.5px] font-medium text-[#64748B] transition-colors hover:bg-[#E2E8F0] hover:text-[#0F172A]"
              >
                Esc
              </button>
            </div>

            <div className="max-h-[56vh] overflow-y-auto p-2">
              {items.length === 0 ? (
                <div className="px-4 py-12 text-center text-[13px] text-[#94A3B8]">{ui.paletteEmpty}</div>
              ) : (
                groups.map(({ key, title }) => {
                  const groupItems = items.filter((item) => item.group === key);
                  if (groupItems.length === 0) return null;
                  return (
                    <div key={key} className="mb-2 last:mb-0">
                      <div className="px-3 pb-1 pt-2 text-[11px] font-semibold text-[#94A3B8]">
                        {title}
                      </div>
                      {groupItems.map((item) => {
                        const idx = flatCursor++;
                        const active = idx === activeIndex;
                        return (
                          <button
                            key={item.id}
                            ref={(el) => {
                              itemRefs.current[idx] = el;
                            }}
                            type="button"
                            onClick={item.run}
                            onMouseEnter={() => setActiveIndex(idx)}
                            className={`flex w-full items-center justify-between gap-3 rounded-[12px] px-3 py-2 text-left transition-colors ${
                              active ? 'bg-[#0071E3]/[0.08]' : 'hover:bg-slate-100/70'
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              {renderIcon(item)}
                              <span
                                className={`truncate text-[13.5px] ${
                                  active ? 'font-semibold text-[#0071E3]' : 'font-medium text-[#0F172A]'
                                }`}
                              >
                                {item.label}
                              </span>
                            </span>
                            {item.meta && (
                              <span className="max-w-[190px] shrink-0 truncate text-[12px] text-[#94A3B8]">
                                {item.meta}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 bg-[#F8FAFC]/85 px-4.5 py-2.5 text-[11.5px] text-[#64748B]">
              <span className="font-mono">{ui.paletteFooterHint}</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span>{ui.paletteOffline}</span>
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
