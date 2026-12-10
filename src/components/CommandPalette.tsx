import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Check,
  FileSpreadsheet,
  FileText,
  Globe,
  Home,
  LayoutGrid,
  Printer,
  Search,
  SlidersHorizontal,
  FlaskConical,
} from 'lucide-react';
import type { UIStrings } from '../i18n/ui';
import { getLocalizedCancerName, LOCALE_LIST, type LocaleCode } from '../i18n/locales';
import type { AppMode, KnowledgeBase, Language } from '../types/knowledge';
import { EASINGS } from '../lib/motion';
import { getAutocompleteSuggestions, normalizeQuery } from '../utils/search';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  kb: KnowledgeBase;
  ui: UIStrings;
  lang: Language;
  onSelectQuery: (query: string) => void;
  onChangeMode: (mode: AppMode) => void;
  onResetHome: () => void;
  onSelectLang: (lang: LocaleCode) => void;
  onExportA4Pdf: () => void;
  onTriggerExcelUpload: () => void;
  onLoadSampleBatch: () => void;
}

interface PaletteItem {
  id: string;
  group: 'loci' | 'actions' | 'cancers';
  label: string;
  meta?: string;
  badge?: string;
  mono?: boolean;
  icon?: 'lang' | 'pdf' | 'excel' | 'sample' | 'home' | 'catalog' | 'report' | 'methods';
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  kb,
  ui,
  lang,
  onSelectQuery,
  onChangeMode,
  onResetHome,
  onSelectLang,
  onExportA4Pdf,
  onTriggerExcelUpload,
  onLoadSampleBatch,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [langPickerOpen, setLangPickerOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setLangPickerOpen(false);
      const id = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        if (langPickerOpen) {
          setLangPickerOpen(false);
          setActiveIndex(0);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, langPickerOpen, onClose]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim();
    const ql = normalizeQuery(q);
    const out: PaletteItem[] = [];

    // 1. Loci & Genes (when typing)
    if (q) {
      const hits = getAutocompleteSuggestions(kb, q, ui, 8, lang).filter(
        (s) => s.kind !== 'cancer'
      );
      for (const hit of hits) {
        out.push({
          id: `locus-${hit.kind}-${hit.value}`,
          group: 'loci',
          label: hit.label,
          meta: hit.subtitle,
          badge: hit.kind === 'rsid' ? ui.suggestionTypeRsid : ui.suggestionTypeGene,
          mono: true,
          run: () => {
            onSelectQuery(hit.value);
            onClose();
          },
        });
      }
    }

    // 2. Quick Actions
    const actions: Array<PaletteItem & { keywords: string }> = [
      {
        id: 'act-lang',
        group: 'actions',
        label: ui.cmdActionToggleLang,
        badge: lang.toUpperCase(),
        icon: 'lang',
        keywords: 'lang language toggle zh zh-tw en ja ko es fr de ru pt 中文 简体 繁体 繁體 英文 日语 韩语 语言 切换',
        run: () => {
          setQuery('');
          setActiveIndex(0);
          setLangPickerOpen(true);
        },
      },
      {
        id: 'act-pdf',
        group: 'actions',
        label: ui.cmdActionExportPdf,
        badge: 'A4 PDF',
        icon: 'pdf',
        keywords: 'pdf print export report a4 导出 打印 报告',
        run: () => {
          onClose();
          onExportA4Pdf();
        },
      },
      {
        id: 'act-excel',
        group: 'actions',
        label: ui.cmdActionUploadExcel,
        badge: '.XLSX',
        icon: 'excel',
        keywords: 'excel xlsx csv upload batch import 上传 批量 表格',
        run: () => {
          onClose();
          onTriggerExcelUpload();
        },
      },
      {
        id: 'act-sample',
        group: 'actions',
        label: ui.cmdActionLoadSample,
        badge: 'DEMO',
        icon: 'sample',
        keywords: 'sample demo 示例 演示 数据',
        run: () => {
          onLoadSampleBatch();
          onClose();
        },
      },
      {
        id: 'act-hero',
        group: 'actions',
        label: ui.cmdActionGoHero,
        icon: 'home',
        keywords: 'home hero search reset 首页 极简 检索',
        run: () => {
          onResetHome();
          onClose();
        },
      },
      {
        id: 'act-catalog',
        group: 'actions',
        label: ui.cmdActionGoCatalog,
        badge: '25',
        icon: 'catalog',
        keywords: 'catalog cancers 25 panels 目录 癌种 面板',
        run: () => {
          onChangeMode('catalog');
          onClose();
        },
      },
      {
        id: 'act-report',
        group: 'actions',
        label: ui.cmdActionGoReport,
        icon: 'report',
        keywords: 'report proofing a4 studio 报告 校样',
        run: () => {
          onChangeMode('batch');
          onClose();
        },
      },
      {
        id: 'act-methods',
        group: 'actions',
        label: ui.cmdActionGoMethods,
        badge: 'QC',
        icon: 'methods',
        keywords: 'qc methods vcf dp gq vaf gatk grch38 hg38 chip hard filter 质控 方法学 校验',
        run: () => {
          onChangeMode('methods');
          onClose();
        },
      },
    ];

    for (const act of actions) {
      if (!ql || normalizeQuery(act.label + ' ' + act.keywords).includes(ql)) {
        out.push(act);
      }
    }

    // 3. 25 Cancer Panels (indexed 01–25)
    const cancers = Object.values(kb.cancers);
    cancers.forEach((c, idx) => {
      const indexTag = String(idx + 1).padStart(2, '0');
      const localized = getLocalizedCancerName(c, lang);
      const hay = normalizeQuery(`${localized} ${c.nameZh} ${c.nameEn} ${c.id} ${indexTag}`);
      if (!ql || hay.includes(ql)) {
        out.push({
          id: `cancer-${c.id}`,
          group: 'cancers',
          label: localized,
          meta: lang === 'en' ? undefined : c.nameEn,
          badge: indexTag,
          run: () => {
            onSelectQuery(c.name);
            onClose();
          },
        });
      }
    });

    return out;
  }, [
    query,
    kb,
    ui,
    lang,
    onSelectQuery,
    onClose,
    onExportA4Pdf,
    onTriggerExcelUpload,
    onLoadSampleBatch,
    onResetHome,
    onChangeMode,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    itemRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const visibleCount = langPickerOpen ? LOCALE_LIST.length : items.length;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (visibleCount > 0) setActiveIndex((prev) => (prev + 1) % visibleCount);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (visibleCount > 0) {
        setActiveIndex((prev) => (prev <= 0 ? visibleCount - 1 : prev - 1));
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (langPickerOpen) {
        const picked = LOCALE_LIST[activeIndex];
        if (picked) {
          onSelectLang(picked.code);
          onClose();
        }
      } else {
        items[activeIndex]?.run();
      }
    }
  };

  const renderIcon = (icon?: PaletteItem['icon']) => {
    switch (icon) {
      case 'lang':
        return <Globe className="h-3.5 w-3.5 text-[#6B7280]" strokeWidth={1.65} />;
      case 'pdf':
        return <Printer className="h-3.5 w-3.5 text-[#6B7280]" strokeWidth={1.65} />;
      case 'excel':
        return <FileSpreadsheet className="h-3.5 w-3.5 text-[#6B7280]" strokeWidth={1.65} />;
      case 'sample':
        return <FlaskConical className="h-3.5 w-3.5 text-[#111113]" strokeWidth={1.65} />;
      case 'home':
        return <Home className="h-3.5 w-3.5 text-[#6B7280]" strokeWidth={1.65} />;
      case 'catalog':
        return <LayoutGrid className="h-3.5 w-3.5 text-[#6B7280]" strokeWidth={1.65} />;
      case 'report':
        return <FileText className="h-3.5 w-3.5 text-[#6B7280]" strokeWidth={1.65} />;
      case 'methods':
        return <SlidersHorizontal className="h-3.5 w-3.5 text-[#6B7280]" strokeWidth={1.65} />;
      default:
        return null;
    }
  };

  const groups: Array<{ key: PaletteItem['group']; title: string }> = [
    { key: 'loci', title: ui.cmdGroupLoci },
    { key: 'actions', title: ui.cmdGroupActions },
    { key: 'cancers', title: ui.cmdGroupCancers },
  ];

  let flatCursor = 0;

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={ui.openCommandPalette}
          className="no-print fixed inset-0 z-[9999] flex items-start justify-center px-4 pt-[14vh]"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-[4px]"
          />

          {/* Centered Icy-White Frosted Glass Command Palette */}
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -4 }}
            transition={{ duration: 0.18, ease: EASINGS.smoothOut }}
            className="frosted-ice-glass relative z-10 w-full max-w-[580px] overflow-hidden rounded-[12px] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.18)]"
          >
            {/* Input Bar */}
            <div className="flex h-12 items-center gap-2.5 border-b border-black/[0.08] px-4">
              <Search className="h-4 w-4 shrink-0 text-[#6B7280]" strokeWidth={1.65} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={ui.cmdPlaceholder}
                aria-label={ui.cmdPlaceholder}
                spellCheck={false}
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent text-[14px] text-[#0F1115] placeholder:text-[#9CA3AF] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => (langPickerOpen ? setLangPickerOpen(false) : onClose())}
                aria-label={ui.drawerClose}
                className="shrink-0 rounded-[6px] border border-black/[0.08] bg-[#F7F7F8] px-2 py-0.5 font-sans text-[12px] font-medium tracking-[0.01em] text-[#52525B] transition-colors hover:border-black/20 hover:bg-[#EFEFF1] hover:text-[#0F1115]"
              >
                Esc
              </button>
            </div>

            {/* Results List or Inline 10-Language Picker */}
            <div className="max-h-[56vh] overflow-y-auto py-2">
              {langPickerOpen ? (
                <div>
                  <div className="flex items-center justify-between px-4 pb-1.5 pt-1">
                    <span className="font-sans text-[12px] font-medium tracking-[0.04em] text-[#71717A]">
                      {ui.cmdActionToggleLang}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLangPickerOpen(false)}
                      className="rounded-[5px] px-1.5 py-0.5 font-sans text-[12px] font-medium text-[#111113] transition-colors hover:bg-black/[0.06]"
                    >
                      Esc
                    </button>
                  </div>
                  {LOCALE_LIST.map((item, idx) => {
                    const active = idx === activeIndex;
                    const current = item.code === lang;
                    return (
                      <button
                        key={item.code}
                        ref={(el) => {
                          itemRefs.current[idx] = el;
                        }}
                        type="button"
                        onClick={() => {
                          onSelectLang(item.code);
                          onClose();
                        }}
                        onMouseEnter={() => setActiveIndex(idx)}
                        className={`flex w-full items-center justify-between gap-3 px-4 py-2 text-left transition-colors ${
                          active ? 'bg-[#F7F7F8]' : 'hover:bg-[#F7F7F8]/60'
                        }`}
                      >
                        <span className="text-[13.5px] font-medium text-[#0F1115]">
                          {item.nativeLabel}
                        </span>
                        <span className="flex items-center gap-2">
                          <span className="rounded-[4px] border border-black/[0.08] bg-[#F7F7F8] px-1.5 py-0.5 font-mono text-[12px] uppercase text-[#6B7280]">
                            {item.code}
                          </span>
                          {current && (
                            <Check className="h-3.5 w-3.5 text-[#111113]" strokeWidth={2.2} />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : items.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-[#9CA3AF]">
                  {ui.cmdEmpty}
                </div>
              ) : (
                groups.map(({ key, title }) => {
                  const groupItems = items.filter((it) => it.group === key);
                  if (groupItems.length === 0) return null;

                  return (
                    <div key={key} className="mb-2 last:mb-0">
                      <div className="px-4 pb-1 pt-1.5 font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-[#9CA3AF]">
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
                            className={`flex w-full items-center justify-between gap-3 px-4 py-2 text-left transition-colors ${
                              active ? 'bg-[#F7F7F8]' : 'hover:bg-[#F7F7F8]/60'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              {item.icon ? (
                                renderIcon(item.icon)
                              ) : item.badge ? (
                                <span
                                  className={`shrink-0 rounded-[4px] border px-1.5 py-0.5 font-mono text-[12px] tabular-nums ${
                                    item.group === 'cancers'
                                      ? 'border-black/[0.08] bg-[#F7F7F8] text-[#6B7280]'
                                      : 'border-black/[0.14] bg-[#111113] text-white'
                                  }`}
                                >
                                  {item.badge}
                                </span>
                              ) : null}

                              <span
                                className={`truncate text-[13px] ${
                                  active ? 'font-medium text-[#0F1115]' : 'text-[#0F1115]/90'
                                } ${item.mono ? 'font-mono' : ''}`}
                              >
                                {item.label}
                              </span>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              {item.meta && (
                                <span className="max-w-[200px] truncate text-xs text-[#9CA3AF]">
                                  {item.meta}
                                </span>
                              )}
                              {item.icon && item.badge && (
                                <span className="rounded-[4px] border border-black/[0.08] bg-[#F7F7F8] px-1.5 py-0.5 font-mono text-[12px] text-[#6B7280]">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex items-center justify-between border-t border-black/[0.08] bg-white/45 px-4 py-2 font-mono text-[12px] text-[#6B7280]">
              <span>{ui.cmdFooterNav}</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                <span>{ui.cmdOfflineTag}</span>
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
