import { useEffect, useMemo, useRef, useState } from 'react';
import type { DragEvent, FormEvent, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  LayoutGrid,
  Plus,
  Printer,
  Search,
  SlidersHorizontal,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type {
  BatchMatchResult,
  CancerEntry,
  KnowledgeBase,
  MatchedCancerGroup,
  RiskLevel,
} from '../types/knowledge';
import { getLocalizedCancerName, type LocaleCode } from '../i18n/locales';
import { EASINGS, SPRINGS } from '../lib/motion';
import { RollingNumber } from '../components/RollingNumber';
import { RiskSpectrum, orToSpectrum } from '../ui/Editorial';
import { getLocusVisualMeta } from '../utils/locusMetrics';
import {
  BODY_SYSTEMS,
  SELF_CHECK_TRIGGERS,
  getCancerScreeningMeta,
  getLocalizedLifestyleMeta,
  type BodySystem,
  type CancerScreeningMeta,
  type LifestyleTrigger,
} from './cancerScreeningMeta';
import { getRiskToneMeta, splitParagraphs } from './laymanFormatter';
import { getBodySystemLabel, getConsumerUI, getTriggerShortLabel } from './consumerI18n';
import { getSystemTheme, SYSTEM_THEMES } from './systemTheme';

export interface ConsumerReport {
  title: string;
  match: BatchMatchResult;
  source: 'import' | 'paste' | 'sample';
}

export interface ConsumerFocus {
  label: string;
  cancerIds: string[];
  matchedTerms: string[];
}

interface ConsumerHomeStageProps {
  kb: KnowledgeBase;
  lang: LocaleCode;
  searchValue: string;
  onChangeSearch: (value: string) => void;
  onSubmitSearch: (query: string) => void;
  onOpenSample: () => void;
  onUploadFile: (file: File) => void;
  onPickFile: () => void;
  onOpenPalette: () => void;
  onOpenSheet: () => void;
  onPrintSheet: () => void;
  onOpenDetail: (cancerId: string) => void;
  onAddToSheet: (cancerIds: string[]) => void;
  onToggleSheet: (cancerId: string) => void;
  sheetIds: string[];
  isParsing: boolean;
  importError: string | null;
  report: ConsumerReport | null;
  focus: ConsumerFocus | null;
  onClearReport: () => void;
}

type SexFilter = 'all' | 'male' | 'female';
type AgeBand = 'under35' | '35to49' | '50plus';
type CategoryFilter = 'all' | BodySystem;

const FORMAT_TAGS = ['.xlsx', '.xls', '.csv', '.txt', '.tsv'];

interface HomeRow {
  cancer: CancerEntry;
  meta: CancerScreeningMeta | null;
  group: MatchedCancerGroup | null;
  reason: string | null;
}

function normalize(value: string): string {
  return value.toLowerCase().replace(/\s+/g, '');
}

/** Start age of a screening recommendation across all 10 supported locales. */
function audienceStartAge(meta: CancerScreeningMeta | null): number | null {
  const audience = meta?.screeningAction.audience ?? '';
  const ages = Array.from(
    audience.matchAll(
      /(?:age\s+|a partir dos\s+|desde los\s+|dès\s+|ab\s+|с\s+)?(\d{1,2})\s*(?:[～~\-–—〜]\s*\d{1,2}\s*)?(?:岁|歲|歳|세|\+|años|ans|Jahren|лет|anos)/gi
    )
  )
    .map((match) => Number(match[1]))
    .filter((value) => value >= 10 && value <= 90);
  if (ages.length === 0) return null;
  return Math.min(...ages);
}

function cleanSignal(text: string): string {
  return text.replace(/^\s*(?:[0-9]{1,2}|[一二三四五六七八九十]{1,2})\s*[.、)）]\s*/, '');
}

function riskLevelOf(group: MatchedCancerGroup): RiskLevel {
  if (group.increasedCount > 0) return 'increased';
  if (group.decreasedCount > 0) return 'decreased';
  if (group.normalCount > 0) return 'normal';
  return 'unannotated';
}

/**
 * Public workbench — Apple Health / Modern Precision Clinical aesthetic:
 * cool luminous canvas, soft floating cards, color-coded anatomical system grammar,
 * and effortless scanning hierarchy.
 */
export function ConsumerHomeStage({
  kb,
  lang,
  searchValue,
  onChangeSearch,
  onSubmitSearch,
  onOpenSample,
  onUploadFile,
  onPickFile,
  onOpenPalette,
  onOpenSheet,
  onPrintSheet,
  onOpenDetail,
  onAddToSheet,
  onToggleSheet,
  sheetIds,
  isParsing,
  importError,
  report,
  focus,
  onClearReport,
}: ConsumerHomeStageProps) {
  const ui = getConsumerUI(lang);
  const [inputTab, setInputTab] = useState<'editor' | 'file'>('editor');
  const [dragActive, setDragActive] = useState(false);
  const [sexFilter, setSexFilter] = useState<SexFilter>('all');
  const [ageBand, setAgeBand] = useState<AgeBand | null>(null);
  const [triggers, setTriggers] = useState<LifestyleTrigger[]>([]);
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [listQuery, setListQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [scrollState, setScrollState] = useState({ left: false, right: false });
  const [leftScrolled, setLeftScrolled] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);
  const lastAgeIndexRef = useRef(0);

  const sexOptions: Array<{ id: SexFilter; label: string }> = [
    { id: 'all', label: ui.sexAll },
    { id: 'male', label: ui.sexMale },
    { id: 'female', label: ui.sexFemale },
  ];
  const ageOptions: Array<{ id: AgeBand; label: string; max: number }> = [
    { id: 'under35', label: ui.ageUnder35, max: 35 },
    { id: '35to49', label: ui.age35to49, max: 49 },
    { id: '50plus', label: ui.age50plus, max: 99 },
  ];

  useEffect(() => {
    const element = stripRef.current;
    if (!element) return undefined;
    const update = () => {
      setScrollState({
        left: element.scrollLeft > 4,
        right: element.scrollLeft + element.clientWidth < element.scrollWidth - 4,
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [lang]);

  const cancerCount = Object.keys(kb.cancers).length;
  const activeFilters = sexFilter !== 'all' || ageBand !== null || triggers.length > 0;

  const resetFilters = () => {
    setSexFilter('all');
    setAgeBand(null);
    setTriggers([]);
  };

  const toggleTrigger = (trigger: LifestyleTrigger) => {
    setTriggers((previous) =>
      previous.includes(trigger) ? previous.filter((item) => item !== trigger) : [...previous, trigger]
    );
  };

  const sexAllowed = (cancer: CancerEntry) => {
    if (sexFilter === 'male' && cancer.applicableSex === 'female') return false;
    if (sexFilter === 'female' && cancer.applicableSex === 'male') return false;
    return true;
  };

  const matchesQuery = (cancer: CancerEntry, meta: CancerScreeningMeta | null, q: string) => {
    if (!q) return true;
    const localized = getLocalizedCancerName(cancer, lang);
    const hay = normalize(
      `${localized} ${cancer.name} ${cancer.nameEn} ${cancer.id} ${meta?.oneLiner ?? ''} ${meta?.screeningAction.exam ?? ''}`
    );
    return hay.includes(q);
  };

  const rows = useMemo<HomeRow[]>(() => {
    const q = normalize(listQuery);
    const ageMax = ageBand ? ageOptions.find((option) => option.id === ageBand)?.max ?? 99 : 99;
    const metaOf = (cancerId: string) => getCancerScreeningMeta(cancerId, lang);

    if (report) {
      return report.match.matchedCancers
        .map<HomeRow>((group) => ({
          cancer: group.cancer,
          meta: metaOf(group.cancer.id),
          group,
          reason: null,
        }))
        .filter((row) => sexAllowed(row.cancer))
        .filter((row) => category === 'all' || row.meta?.bodySystem === category)
        .filter((row) => {
          if (!ageBand) return true;
          const startAge = audienceStartAge(row.meta);
          return startAge === null || startAge <= ageMax;
        })
        .filter((row) => {
          if (triggers.length === 0) return true;
          return triggers.some((trigger) => row.meta?.lifestyleTriggers.includes(trigger));
        })
        .filter((row) => matchesQuery(row.cancer, row.meta, q))
        .sort((a, b) => (b.group?.increasedCount ?? 0) - (a.group?.increasedCount ?? 0));
    }

    const focusSet = focus ? new Set(focus.cancerIds) : null;
    const base = Object.values(kb.cancers).filter((cancer) => !focusSet || focusSet.has(cancer.id));

    return base
      .filter((cancer) => sexAllowed(cancer))
      .filter((cancer) => category === 'all' || metaOf(cancer.id)?.bodySystem === category)
      .filter((cancer) => {
        if (!ageBand) return true;
        const startAge = audienceStartAge(metaOf(cancer.id));
        return startAge === null || startAge <= ageMax;
      })
      .filter((cancer) => {
        if (triggers.length === 0) return true;
        const meta = metaOf(cancer.id);
        return triggers.some((trigger) => meta?.lifestyleTriggers.includes(trigger));
      })
      .filter((cancer) => matchesQuery(cancer, metaOf(cancer.id), q))
      .map<HomeRow>((cancer) => {
        const meta = metaOf(cancer.id);
        const matchedTrigger = triggers.find((trigger) => meta?.lifestyleTriggers.includes(trigger));
        const startAge = audienceStartAge(meta);
        const reason = matchedTrigger
          ? ui.reasonTrigger(getTriggerShortLabel(matchedTrigger, lang))
          : startAge !== null
            ? ui.reasonAge(startAge)
            : ui.reasonDefault;
        return { cancer, meta, group: null, reason };
      })
      .sort((a, b) => {
        const hits = (row: HomeRow) =>
          triggers.filter((trigger) => row.meta?.lifestyleTriggers.includes(trigger)).length;
        return hits(b) - hits(a);
      });
  }, [report, focus, kb, lang, listQuery, sexFilter, category, ageBand, triggers]);

  const attentionCount = report
    ? report.match.matchedCancers.filter((group) => group.increasedCount > 0).length
    : 0;

  const reportIds = report ? report.match.matchedCancers.map((group) => group.cancer.id) : [];
  const inSheetCount = report
    ? reportIds.filter((id) => sheetIds.includes(id)).length
    : rows.filter((row) => sheetIds.includes(row.cancer.id)).length;

  const distinctExams = new Set(rows.map((row) => row.meta?.screeningAction.exam).filter(Boolean)).size;

  const systemDistribution = useMemo(() => {
    const counts = new Map<BodySystem, number>();
    for (const row of rows) {
      const sys = row.meta?.bodySystem;
      if (sys) counts.set(sys, (counts.get(sys) ?? 0) + 1);
    }
    return BODY_SYSTEMS.map((sys) => ({
      id: sys.id,
      count: counts.get(sys.id) ?? 0,
      theme: SYSTEM_THEMES[sys.id],
    })).filter((entry) => entry.count > 0);
  }, [rows]);

  const kpis = report
    ? [
        { label: ui.kpiMatched, value: report.match.matchedCancers.length, suffix: ui.unitItems, dot: '#0284C7' },
        { label: ui.kpiAttention, value: attentionCount, suffix: ui.unitItems, dot: attentionCount > 0 ? '#E11D48' : '#10B981' },
        { label: ui.kpiInSheet, value: inSheetCount, suffix: ui.unitItems, dot: '#0071E3' },
      ]
    : [
        { label: ui.kpiCoreExams, value: distinctExams, suffix: ui.unitKinds, dot: '#0D9488' },
        { label: ui.kpiInSheet, value: inSheetCount, suffix: ui.unitItems, dot: '#0071E3' },
      ];

  const headline = report
    ? attentionCount > 0
      ? ui.headlineReportFound(attentionCount)
      : ui.headlineReportNone
    : focus
      ? ui.headlineFocus(focus.label, rows.length)
      : activeFilters
        ? ui.headlineFiltered(rows.length)
        : ui.headlineDefault(rows.length);

  const subline = report
    ? ui.sublineReport
    : focus
      ? ui.sublineFocus
      : activeFilters
        ? ui.sublineFiltered
        : ui.sublineDefault;

  const addable = rows.map((row) => row.cancer.id).filter((id) => !sheetIds.includes(id));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const value = searchValue.trim();
    if (value) onSubmitSearch(value);
  };

  const handleEditorKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      const value = searchValue.trim();
      if (value) onSubmitSearch(value);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) onUploadFile(file);
  };

  const scrollStrip = (delta: number) => {
    stripRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const toggleRow = (cancerId: string) => {
    setExpandedId((previous) => (previous === cancerId ? null : cancerId));
  };

  return (
    <main className="relative mx-auto flex min-h-screen w-full max-w-[1400px] flex-col px-5 pb-14 pt-20 sm:px-7 sm:pt-24 lg:h-screen lg:overflow-hidden lg:pb-0">
      {/* Apple Health Precision Header */}
      <header className="rise-in shrink-0 pb-1 text-[#0F172A]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/85 px-3 py-1 text-[11.5px] font-medium text-[#475569] shadow-[0_1px_3px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.05]">
            <Sparkles className="h-3.5 w-3.5 text-[#0071E3]" strokeWidth={2} />
            <span className="truncate">{ui.folioTagline}</span>
          </div>
          <span className="hidden shrink-0 items-center gap-2 rounded-full bg-emerald-500/[0.1] px-3 py-1 text-[11.5px] font-medium text-emerald-700 ring-1 ring-emerald-600/15 sm:inline-flex">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="offline-dot-breathe absolute inline-flex h-full w-full rounded-full bg-emerald-500" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            {ui.statOffline} · {ui.statNoUpload}
          </span>
        </div>

        <div className="mt-3 min-w-0">
          <h1 className="text-[30px] font-semibold tracking-[-0.03em] text-[#0F172A] sm:text-[38px] xl:text-[42px] leading-[1.12]">
            {ui.homeTitle}
          </h1>
          <p className="mt-1.5 max-w-[66ch] text-pretty text-[14.5px] leading-[1.6] text-[#475569]">
            {ui.homeSubtitle}
          </p>
        </div>
      </header>

      <div className="mt-2 grid grid-cols-1 items-start gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-[352px_minmax(0,1fr)] lg:items-stretch xl:grid-cols-[372px_minmax(0,1fr)]">
        {/* LEFT RAIL — 3 distinct Apple Health floating cards */}
        <div className="relative min-w-0 lg:h-full lg:min-h-0">
          <ScrollEdgeBlurTop visible={leftScrolled} />
          <aside
            onScroll={(event) => setLeftScrolled(event.currentTarget.scrollTop > 4)}
            className={`no-scrollbar space-y-4 lg:h-full lg:overflow-y-auto lg:overscroll-contain lg:pb-8 lg:pr-1 lg:pt-3 ${leftScrolled ? 'scroll-mask-top' : ''}`}
          >
          {/* Card 1: Search / Paste / Upload */}
          <section className="companion-panel rise-in overflow-hidden rounded-[20px] p-3.5" style={{ ['--i' as string]: 1 }}>
            <div
              role="tablist"
              aria-label={ui.tabSearchPaste}
              className="relative grid grid-cols-2 overflow-hidden rounded-[12px] bg-[#F1F5F9] p-1"
            >
              <span
                aria-hidden="true"
                style={{ transform: `translate3d(${inputTab === 'editor' ? 0 : 100}%, 0, 0)` }}
                className="seg-thumb pointer-events-none absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-[9px] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.1)]"
              />
              <button
                type="button"
                role="tab"
                aria-selected={inputTab === 'editor'}
                onClick={() => setInputTab('editor')}
                className={`relative z-10 rounded-[9px] px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  inputTab === 'editor' ? 'text-[#0F172A]' : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {ui.tabSearchPaste}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={inputTab === 'file'}
                onClick={() => setInputTab('file')}
                className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-[9px] px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  inputTab === 'file' ? 'text-[#0F172A]' : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <Upload className="h-3.5 w-3.5" strokeWidth={1.9} />
                <span>{ui.tabUpload}</span>
              </button>
            </div>

            {inputTab === 'editor' ? (
              <form onSubmit={handleSubmit} className="mt-3">
                <div className="flex items-center justify-between px-1 text-[12px] text-[#64748B]">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={onOpenSample}
                      className="font-medium text-[#0071E3] transition-colors hover:text-[#005BB5]"
                    >
                      {ui.btnSampleReport}
                    </button>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <button type="button" onClick={() => onChangeSearch('')} className="hover:text-[#0F172A]">
                      {ui.btnClear}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenPalette}
                    aria-label={ui.dockSearchTooltip}
                    className="inline-flex items-center gap-1 text-[#64748B] hover:text-[#0F172A]"
                  >
                    <kbd className="rounded-[6px] bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px] leading-none text-[#475569]">
                      ⌘K
                    </kbd>
                  </button>
                </div>

                <textarea
                  value={searchValue}
                  onChange={(event) => onChangeSearch(event.target.value)}
                  onKeyDown={handleEditorKeyDown}
                  spellCheck={false}
                  aria-label={ui.searchPlaceholder}
                  placeholder={ui.searchPlaceholder}
                  className="mt-2.5 h-[126px] w-full resize-none rounded-[13px] bg-[#F8FAFC] px-3.5 py-3 text-[13.5px] leading-[1.65] text-[#0F172A] ring-1 ring-inset ring-slate-900/[0.05] transition-all placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
                />

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {ui.quickTerms.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        onChangeSearch(term);
                        onSubmitSearch(term);
                      }}
                      className="inline-flex h-7 items-center rounded-full bg-[#F1F5F9] px-3 text-[11.5px] font-medium text-[#475569] transition-colors hover:bg-[#E0F2FE] hover:text-[#0369A1]"
                    >
                      {term}
                    </button>
                  ))}
                </div>

                <motion.button
                  type="submit"
                  whileTap={searchValue.trim() ? { scale: 0.985 } : undefined}
                  transition={SPRINGS.tactile}
                  disabled={!searchValue.trim()}
                  className={`mt-3.5 inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-[12px] text-[13.5px] font-medium transition-all ${
                    searchValue.trim()
                      ? 'btn-health-primary'
                      : 'bg-[#F1F5F9] text-[#94A3B8]'
                  }`}
                >
                  {ui.btnStartAnalyze}
                  <span className={`font-mono text-[11px] ${searchValue.trim() ? 'text-white/75' : 'text-[#94A3B8]'}`}>
                    ⌘↵
                  </span>
                </motion.button>
              </form>
            ) : (
              <div className="mt-3">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={onPickFile}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onPickFile();
                    }
                  }}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  className={`flex min-h-[146px] cursor-pointer flex-col items-center justify-center rounded-[14px] border-2 border-dashed px-4 py-5 text-center transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]/30 ${
                    dragActive
                      ? 'border-[#0071E3] bg-[#F0F7FF]'
                      : 'border-slate-200 bg-[#F8FAFC] hover:border-[#0071E3]/50 hover:bg-[#F0F7FF]/50'
                  }`}
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#E0F2FE] text-[#0284C7]">
                    <Upload className="h-4.5 w-4.5" strokeWidth={1.9} />
                  </span>
                  <p className="mt-3 text-[13px] font-semibold text-[#0F172A]">{ui.dropTitle}</p>
                  <p className="mt-1 text-[11.5px] text-[#64748B]">{ui.dropSubtitle}</p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                  {FORMAT_TAGS.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[#F1F5F9] px-2 py-0.5 font-mono text-[10.5px] text-[#64748B]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {isParsing && (
                  <div className="mt-3">
                    <div className="h-[3px] w-full overflow-hidden rounded-full bg-slate-100">
                      <motion.div
                        className="h-full w-1/3 rounded-full bg-[#0071E3]"
                        animate={{ x: ['-120%', '320%'] }}
                        transition={{ repeat: Infinity, duration: 1.1, ease: 'linear' }}
                      />
                    </div>
                    <p className="mt-1.5 text-center text-[11.5px] text-[#475569]">{ui.parsingText}</p>
                  </div>
                )}

                {importError && (
                  <div className="mt-3">
                    <p className="rounded-[10px] bg-rose-50 px-3 py-2 text-[11.5px] leading-[1.6] text-rose-700 ring-1 ring-rose-200/70">
                      {importError}
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Card 2: Profile Filters */}
          <section className="companion-panel rise-in rounded-[20px] p-4" style={{ ['--i' as string]: 2 }}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-[9px] bg-[#E0F2FE] text-[#0284C7]">
                  <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
                <h2 className="text-[13.5px] font-semibold text-[#0F172A]">{ui.filterTitle}</h2>
              </div>
              {activeFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[11px] font-medium text-[#0071E3] transition-colors hover:bg-[#E0F2FE]"
                >
                  {ui.btnReset}
                </button>
              )}
            </div>

            <div className="mt-3.5">
              <p className="text-[11.5px] font-medium text-[#64748B]">{ui.labelSex}</p>
              <div className="relative mt-1.5 grid grid-cols-3 overflow-hidden rounded-[11px] bg-[#F1F5F9] p-1">
                <span
                  aria-hidden="true"
                  style={{ transform: `translate3d(${Math.max(0, sexOptions.findIndex((o) => o.id === sexFilter)) * 100}%, 0, 0)` }}
                  className="seg-thumb pointer-events-none absolute bottom-1 left-1 top-1 w-[calc((100%-8px)/3)] rounded-[8px] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.1)]"
                />
                {sexOptions.map((option) => {
                  const active = sexFilter === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSexFilter(option.id)}
                      className={`relative z-10 h-7 rounded-[8px] text-[12px] font-medium transition-colors ${
                        active ? 'text-[#0F172A]' : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3.5">
              <p className="text-[11.5px] font-medium text-[#64748B]">{ui.labelAge}</p>
              <div className="relative mt-1.5 grid grid-cols-3 overflow-hidden rounded-[11px] bg-[#F1F5F9] p-1">
                {(() => {
                  const activeAgeIndex = ageBand !== null ? ageOptions.findIndex((o) => o.id === ageBand) : -1;
                  if (activeAgeIndex >= 0) lastAgeIndexRef.current = activeAgeIndex;
                  return (
                    <span
                      aria-hidden="true"
                      style={{
                        transform: `translate3d(${lastAgeIndexRef.current * 100}%, 0, 0)`,
                        opacity: ageBand !== null ? 1 : 0,
                      }}
                      className="seg-thumb pointer-events-none absolute bottom-1 left-1 top-1 w-[calc((100%-8px)/3)] rounded-[8px] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.1)]"
                    />
                  );
                })()}
                {ageOptions.map((option) => {
                  const active = ageBand === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setAgeBand((previous) => (previous === option.id ? null : option.id))}
                      className={`relative z-10 h-7 rounded-[8px] text-[11.5px] font-medium transition-colors ${
                        active ? 'text-[#0F172A]' : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3.5">
              <p className="text-[11.5px] font-medium text-[#64748B]">{ui.labelHabits}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SELF_CHECK_TRIGGERS.map((trigger) => {
                  const active = triggers.includes(trigger);
                  return (
                    <motion.button
                      key={trigger}
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      transition={SPRINGS.tactile}
                      onClick={() => toggleTrigger(trigger)}
                      title={getLocalizedLifestyleMeta(trigger, lang).label}
                      className={`inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[11.5px] font-medium transition-all ${
                        active
                          ? 'bg-[#0071E3] text-white shadow-[0_2px_8px_-2px_rgba(0,113,227,0.45)]'
                          : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0] hover:text-[#0F172A]'
                      }`}
                    >
                      {active && <X className="h-2.5 w-2.5" strokeWidth={2.6} />}
                      {getTriggerShortLabel(trigger, lang)}
                    </motion.button>
                  );
                })}
              </div>
              {report && (
                <p className="mt-2.5 text-[11px] leading-[1.6] text-[#94A3B8]">{ui.filterReportHint}</p>
              )}
            </div>
          </section>

          {/* Card 3: Doctor Discussion Sheet */}
          <section
            className="companion-panel rise-in rounded-[20px] bg-gradient-to-br from-white via-white to-[#F0F7FF]/70 p-4"
            style={{ ['--i' as string]: 3 }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-[9px] bg-[#CCFBF1] text-[#0D9488]">
                  <ClipboardList className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
                <h2 className="text-[13.5px] font-semibold text-[#0F172A]">{ui.sheetCardTitle}</h2>
              </div>
              <span className="inline-flex items-baseline rounded-full bg-[#E0F2FE] px-2.5 py-0.5 font-mono text-[13px] font-semibold tabular-nums text-[#0369A1]">
                <RollingNumber value={sheetIds.length} minDigits={2} />
                <span className="ml-1 text-[11px] font-normal text-[#0284C7]">{ui.countSuffix}</span>
              </span>
            </div>

            {addable.length > 0 && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.985 }}
                transition={SPRINGS.tactile}
                onClick={() => onAddToSheet(addable)}
                className="mt-3.5 inline-flex h-[38px] w-full items-center justify-center gap-1.5 rounded-[11px] bg-[#F1F5F9] text-[12.5px] font-medium text-[#0F172A] transition-colors hover:bg-[#E2E8F0]"
              >
                <Plus className="h-3.5 w-3.5 text-[#0071E3]" strokeWidth={2.2} />
                {ui.btnAddAllCurrent}
              </motion.button>
            )}

            {sheetIds.length > 0 ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.985 }}
                transition={SPRINGS.tactile}
                onClick={onOpenSheet}
                className="btn-health-primary mt-2 inline-flex h-[40px] w-full items-center justify-center gap-1.5 rounded-[11px] text-[13px] font-medium"
              >
                {ui.btnOpenSheet(sheetIds.length)}
              </motion.button>
            ) : (
              <p className="mt-2.5 text-[12px] leading-[1.6] text-[#64748B]">{ui.sheetCardHint}</p>
            )}
          </section>
          </aside>
        </div>

        {/* RIGHT CANVAS — fixed filter rail + scrollable content with sticky list toolbar */}
        <div className="relative min-w-0 lg:flex lg:h-full lg:min-h-0 lg:flex-col lg:pt-3">
          <AnimatePresence initial={false}>
            {(report || focus) && (
              <motion.div
                key="status-bar"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: EASINGS.smoothOut }}
                className="overflow-hidden"
              >
                <div className="companion-panel mb-3.5 flex flex-wrap items-center justify-between gap-2 rounded-[14px] px-4 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5 text-[12.5px]">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${report ? 'bg-[#0071E3]' : 'bg-[#0D9488]'}`}
                      aria-hidden="true"
                    />
                    <span className="truncate font-semibold text-[#0F172A]">
                      {report ? report.title : `${focus?.label}`}
                    </span>
                    <span className="shrink-0 rounded-full bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11px] text-[#475569]">
                      {report
                        ? ui.statusMeta(report.match.matchedUniqueRsids, report.match.matchedCancers.length)
                        : `${focus?.cancerIds.length ?? 0}`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onClearReport}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[11.5px] font-medium text-[#475569] transition-colors hover:bg-[#E2E8F0] hover:text-[#0F172A]"
                  >
                    {ui.statusClear}
                    <X className="h-3 w-3" strokeWidth={2} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Apple Health Color-Coded Body System Pill Strip */}
          <div className="relative mb-4">
            {scrollState.left && (
              <div className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center bg-gradient-to-r from-[#F4F6FA] via-[#F4F6FA]/95 to-transparent pr-6">
                <button
                  type="button"
                  onClick={() => scrollStrip(-320)}
                  aria-label={ui.ariaScrollLeft}
                  className="pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#334155] shadow-sm ring-1 ring-slate-900/[0.08] transition-colors hover:text-[#0F172A]"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.9} />
                </button>
              </div>
            )}

            <div
              ref={stripRef}
              onScroll={() => {
                const element = stripRef.current;
                if (!element) return;
                setScrollState({
                  left: element.scrollLeft > 4,
                  right: element.scrollLeft + element.clientWidth < element.scrollWidth - 4,
                });
              }}
              className="no-scrollbar flex items-center gap-2 overflow-x-auto py-1"
            >
              <button
                type="button"
                onClick={() => setCategory('all')}
                className={`relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-medium transition-all ${
                  category === 'all'
                    ? 'bg-[#0F172A] text-white shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)]'
                    : 'bg-white/85 text-[#475569] shadow-[0_1px_2px_rgba(15,23,42,0.05)] ring-1 ring-slate-900/[0.05] hover:bg-white hover:text-[#0F172A]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{ui.allSystems}</span>
              </button>

              {BODY_SYSTEMS.map((system) => {
                const active = category === system.id;
                const theme = SYSTEM_THEMES[system.id];
                const Icon = theme.icon;
                return (
                  <button
                    key={system.id}
                    type="button"
                    onClick={() => setCategory(system.id)}
                    style={
                      active
                        ? {
                            backgroundColor: '#FFFFFF',
                            color: theme.ink,
                            boxShadow: `0 6px 18px -6px ${theme.accent}40, 0 0 0 1.5px ${theme.accent}`,
                          }
                        : undefined
                    }
                    className={`relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-2 pr-3.5 text-[13px] font-medium transition-all ${
                      active
                        ? ''
                        : 'bg-white/85 text-[#475569] shadow-[0_1px_2px_rgba(15,23,42,0.05)] ring-1 ring-slate-900/[0.05] hover:bg-white hover:text-[#0F172A]'
                    }`}
                  >
                    <span
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors"
                      style={{
                        backgroundColor: active ? theme.accent : theme.softBg,
                        color: active ? '#FFFFFF' : theme.accent,
                      }}
                    >
                      <Icon className="h-3.5 w-3.5" strokeWidth={2.1} />
                    </span>
                    <span>{getBodySystemLabel(system.id, lang)}</span>
                  </button>
                );
              })}
            </div>

            {scrollState.right && (
              <div className="pointer-events-none absolute inset-y-0 right-0 z-10 flex items-center bg-gradient-to-l from-[#F4F6FA] via-[#F4F6FA]/95 to-transparent pl-6">
                <button
                  type="button"
                  onClick={() => scrollStrip(320)}
                  aria-label={ui.ariaScrollRight}
                  className="pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#334155] shadow-sm ring-1 ring-slate-900/[0.08] transition-colors hover:text-[#0F172A]"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={1.9} />
                </button>
              </div>
            )}
          </div>

          <div className="no-scrollbar min-w-0 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:pb-10 lg:pr-1">
          {/* Apple Health Hero Overview Summary Card */}
          <section
            className={`companion-panel rise-in overflow-hidden rounded-[22px] ${
              report && attentionCount > 0
                ? 'bg-gradient-to-br from-white via-white to-[#FFF1F2]/75'
                : 'bg-gradient-to-br from-white via-white to-[#EFF6FF]/80'
            }`}
            style={{ ['--i' as string]: 2 }}
          >
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 px-6 py-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-[12px]">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      report && attentionCount > 0
                        ? 'bg-rose-100/90 text-rose-700'
                        : 'bg-[#E0F2FE] text-[#0369A1]'
                    }`}
                  >
                    {report ? ui.overviewLabelReport : focus ? ui.overviewLabelSearch : ui.overviewLabelDefault}
                  </span>
                  <span className="text-[#64748B]">{ui.kbBadge(cancerCount)}</span>
                </div>
                <p className="mt-2.5 text-[21px] font-semibold leading-[1.3] tracking-[-0.02em] text-[#0F172A]">
                  {headline}
                </p>
                <p className="mt-1 text-[13.5px] leading-[1.65] text-[#64748B]">{subline}</p>
              </div>

              <dl className={`grid gap-2.5 ${kpis.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                {kpis.map((kpi) => (
                  <div
                    key={kpi.label}
                    className="min-w-[84px] rounded-[14px] bg-white/90 px-3.5 py-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] ring-1 ring-slate-900/[0.05]"
                  >
                    <dt className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B]">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: kpi.dot }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{kpi.label}</span>
                    </dt>
                    <dd className="mt-1 inline-flex items-baseline font-mono text-[22px] font-semibold leading-none tabular-nums text-[#0F172A]">
                      <RollingNumber value={kpi.value} minDigits={1} />
                      {kpi.suffix && (
                        <small className="ml-1 text-[11px] font-normal text-[#64748B]">{kpi.suffix}</small>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Proportional 6-system composition bar */}
            {systemDistribution.length > 0 && (
              <div className="border-t border-slate-900/[0.04] bg-white/60 px-6 py-2.5">
                <div className="flex h-[6px] w-full gap-1 overflow-hidden rounded-full bg-slate-100">
                  {systemDistribution.map((entry) => (
                    <motion.div
                      key={entry.id}
                      layout
                      transition={SPRINGS.warm}
                      title={`${getBodySystemLabel(entry.id, lang)}: ${entry.count}`}
                      style={{
                        flexGrow: entry.count,
                        backgroundColor: entry.theme.accent,
                      }}
                      className="h-full rounded-full opacity-85"
                    />
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Floating Cancer Screening List Card */}
          <section className="companion-panel mt-4 rounded-[22px]">
            {/* Sticky Integrated Toolbar + Desktop Column Labels */}
            <div className="sticky top-0 z-20 rounded-t-[22px] bg-white shadow-[0_1px_0_rgba(15,23,42,0.06)] print:static print:shadow-none">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <h2 className="text-[14px] font-semibold text-[#0F172A]">
                    {report ? ui.listTitleReport : ui.listTitleDefault}
                  </h2>
                  <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#475569]">
                    {rows.length} {ui.unitItems}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex h-8.5 w-[200px] items-center gap-2 rounded-full bg-[#F1F5F9] px-3 transition-all focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0071E3]/25">
                    <Search className="h-3.5 w-3.5 shrink-0 text-[#64748B]" strokeWidth={1.8} />
                    <input
                      type="text"
                      value={listQuery}
                      onChange={(event) => setListQuery(event.target.value)}
                      placeholder={ui.listSearchPlaceholder}
                      aria-label={ui.listSearchPlaceholder}
                      className="w-full bg-transparent text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={onPrintSheet}
                    title={ui.btnPrint}
                    className="inline-flex h-8.5 items-center gap-1.5 rounded-full bg-[#F1F5F9] px-3 text-[12px] font-medium text-[#0F172A] transition-colors hover:bg-[#E2E8F0]"
                  >
                    <Printer className="h-3.5 w-3.5 text-[#475569]" strokeWidth={1.9} />
                    {ui.btnPrint}
                  </button>
                </div>
              </div>

              {/* Column labels (desktop) */}
              <div className="hidden grid-cols-[44px_minmax(0,1.15fr)_minmax(0,0.9fr)_minmax(0,0.85fr)_122px] gap-x-3 border-b border-slate-100 bg-[#F8FAFC] px-5 py-2 text-[11px] font-medium text-[#64748B] lg:grid">
                <span />
                <span>{ui.colCancer}</span>
                <span>{ui.colExam}</span>
                <span>{report ? ui.colAttention : ui.colReason}</span>
                <span className="text-right">{ui.colAction}</span>
              </div>
            </div>

            {rows.length === 0 ? (
              <div className="flex flex-col items-center gap-2.5 rounded-b-[22px] py-16 text-center">
                <p className="text-[13.5px] text-[#64748B]">{ui.emptyListText}</p>
                <button
                  type="button"
                  onClick={() => {
                    resetFilters();
                    setCategory('all');
                    setListQuery('');
                  }}
                  className="rounded-full bg-[#E0F2FE] px-3.5 py-1.5 text-[12px] font-medium text-[#0369A1] transition-colors hover:bg-[#BAE6FD]"
                >
                  {ui.btnClearFilters}
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 overflow-hidden rounded-b-[22px]">
                {rows.map((row) => {
                  const expanded = expandedId === row.cancer.id;
                  const added = sheetIds.includes(row.cancer.id);
                  const displayName = getLocalizedCancerName(row.cancer, lang);
                  const theme = getSystemTheme(row.meta?.bodySystem);
                  const SystemIcon = theme.icon;

                  return (
                    <div key={row.cancer.id}>
                      <div
                        onClick={() => toggleRow(row.cancer.id)}
                        className={`group relative grid cursor-pointer grid-cols-[40px_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 px-5 py-4 transition-colors duration-150 lg:grid-cols-[44px_minmax(0,1.15fr)_minmax(0,0.9fr)_minmax(0,0.85fr)_122px] lg:items-center ${
                          expanded ? 'bg-[#F8FAFC]' : 'hover:bg-[#F8FAFC]/80'
                        }`}
                      >
                        {/* System-colored icon tile */}
                        <span
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] transition-transform duration-200 group-hover:scale-105"
                          style={{ backgroundColor: theme.softBg, color: theme.accent }}
                        >
                          <SystemIcon className="h-4 w-4" strokeWidth={2} />
                        </span>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[15px] font-semibold text-[#0F172A]">{displayName}</span>
                            {row.cancer.applicableSex !== 'both' && (
                              <span
                                className="rounded-full px-2 py-0.5 text-[10.5px] font-medium"
                                style={{
                                  backgroundColor:
                                    row.cancer.applicableSex === 'female' ? '#FCE7F3' : '#E0E7FF',
                                  color:
                                    row.cancer.applicableSex === 'female' ? '#BE185D' : '#4338CA',
                                }}
                              >
                                {row.cancer.applicableSex === 'female' ? ui.sexFemale : ui.sexMale}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-[12.5px] leading-[1.55] text-[#64748B]">
                            {row.meta?.oneLiner ?? row.cancer.overview}
                          </p>
                        </div>

                        <div className="col-span-3 min-w-0 lg:col-span-1">
                          <p className="truncate text-[12.5px] font-medium text-[#0F172A]">
                            {row.meta?.screeningAction.exam ?? '—'}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-[11.5px] text-[#94A3B8]">
                            {row.meta?.screeningAction.audience ?? '—'}
                          </p>
                        </div>

                        <div className="col-span-3 min-w-0 lg:col-span-1">
                          {row.group ? (
                            <RiskCell group={row.group} lang={lang} />
                          ) : (
                            <span className="inline-flex rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[11.5px] font-medium text-[#475569]">
                              {row.reason}
                            </span>
                          )}
                        </div>

                        <div className="col-span-3 flex items-center justify-between gap-2 lg:col-span-1 lg:justify-end">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              onToggleSheet(row.cancer.id);
                            }}
                            className={`inline-flex h-8 min-w-[78px] items-center justify-center gap-1 rounded-full px-3 text-[12px] font-medium transition-all ${
                              added
                                ? 'bg-[#E0F2FE] text-[#0369A1] ring-1 ring-[#BAE6FD]'
                                : 'bg-[#F1F5F9] text-[#0F172A] hover:bg-[#0071E3] hover:text-white'
                            }`}
                          >
                            {added ? (
                              <>
                                <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
                                {ui.btnAdded}
                              </>
                            ) : (
                              ui.btnAdd
                            )}
                          </button>
                          <button
                            type="button"
                            aria-expanded={expanded}
                            aria-label={displayName}
                            onClick={(event) => {
                              event.stopPropagation();
                              toggleRow(row.cancer.id);
                            }}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#94A3B8] transition-colors hover:bg-slate-200/60 hover:text-[#0F172A]"
                          >
                            <ChevronRight
                              className={`h-4 w-4 transition-transform duration-200 ${
                                expanded ? 'rotate-90 text-[#0071E3]' : ''
                              }`}
                              strokeWidth={1.9}
                            />
                          </button>
                        </div>
                      </div>

                      <AnimatePresence initial={false}>
                        {expanded && (
                          <motion.div
                            key={`panel-${row.cancer.id}`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22, ease: EASINGS.smoothOut }}
                            className="overflow-hidden"
                          >
                            <RowPanel
                              row={row}
                              lang={lang}
                              added={added}
                              onOpenDetail={onOpenDetail}
                              onToggleSheet={onToggleSheet}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <footer className="mt-5 flex flex-col items-start justify-between gap-2 px-2 py-3 text-[11.5px] text-[#64748B] sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#E11D48]" aria-hidden="true" />
                {ui.footerAttention}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#0284C7]" aria-hidden="true" />
                {ui.footerRoutine}
              </span>
              <span aria-hidden="true" className="h-3 w-px bg-slate-300" />
              <span>{ui.footerDisclaimer}</span>
            </div>
            <span className="font-medium text-emerald-700">{ui.footerOffline}</span>
          </footer>
          </div>
        </div>
      </div>
    </main>
  );
}

function ScrollEdgeBlurTop({ visible }: { visible: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`scroll-edge-blur-top hidden lg:block ${visible ? 'opacity-100' : 'opacity-0'}`}
    >
      <div className="seb-layer seb-1" />
      <div className="seb-layer seb-2" />
      <div className="seb-layer seb-3" />
      <div className="seb-layer seb-4" />
      <div className="seb-layer seb-5" />
      <div className="seb-layer seb-6" />
      <div className="seb-scrim" />
    </div>
  );
}

function RiskCell({ group, lang }: { group: MatchedCancerGroup; lang: LocaleCode }) {
  const level = riskLevelOf(group);
  const tone = getRiskToneMeta(level, lang);
  const markers = group.loci.slice(0, 8).map((item) => ({
    position: orToSpectrum(
      getLocusVisualMeta(item.rsid, group.cancer.id).evidence?.effectOr ?? null,
      item.riskLevel
    ),
    level: item.riskLevel,
  }));

  return (
    <div className="max-w-[144px]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: tone.color }} aria-hidden="true" />
          <span className="text-[12px] font-semibold text-[#0F172A]">{tone.shortLabel}</span>
        </div>
        <span className="font-jet text-[10.5px] tabular-nums text-[#64748B]">
          {group.increasedCount}/{group.loci.length}
        </span>
      </div>
      <div className="mt-1">
        <RiskSpectrum markers={markers} tone="cool" compact />
      </div>
    </div>
  );
}

function RowPanel({
  row,
  lang,
  added,
  onOpenDetail,
  onToggleSheet,
}: {
  row: HomeRow;
  lang: LocaleCode;
  added: boolean;
  onOpenDetail: (cancerId: string) => void;
  onToggleSheet: (cancerId: string) => void;
}) {
  const ui = getConsumerUI(lang);
  const { cancer, meta, group } = row;
  const signals = splitParagraphs(cancer.symptoms)
    .map(cleanSignal)
    .filter((signal) => signal.length > 0)
    .slice(0, 3);
  const triggerAdvice = (meta?.lifestyleTriggers ?? [])
    .slice(0, 3)
    .map((trigger) => getLocalizedLifestyleMeta(trigger, lang));

  return (
    <div className="border-t border-slate-100 bg-[#F8FAFC] px-5 py-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-[14px] bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/[0.04]">
            <p className="text-[11px] font-semibold text-[#0284C7]">{ui.recommendedScreening}</p>
            <p className="mt-1.5 text-[12.5px] font-semibold leading-[1.55] text-[#0F172A]">
              {meta?.screeningAction.exam ?? '—'}
            </p>
            <p className="mt-1 text-[11.5px] leading-[1.6] text-[#64748B]">
              {meta?.screeningAction.audience ?? '—'}
            </p>
          </div>

          <div className="rounded-[14px] bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/[0.04]">
            <p className="text-[11px] font-semibold text-[#0D9488]">{ui.cardEtiology}</p>
            {triggerAdvice.length > 0 ? (
              <ul className="mt-1.5 space-y-1.5">
                {triggerAdvice.map((item) => (
                  <li key={item.id} className="text-[11.5px] leading-[1.6] text-[#475569]">
                    <span className="font-semibold text-[#0F172A]">{item.label}</span>
                    <span className="text-slate-300"> · </span>
                    {item.advice}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1.5 text-[11.5px] leading-[1.6] text-[#64748B]">{ui.noTriggerAdvice}</p>
            )}
          </div>

          <div className="rounded-[14px] bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/[0.04]">
            <p className="text-[11px] font-semibold text-[#D97706]">{ui.cardSymptoms}</p>
            <ul className="mt-1.5 space-y-1.5">
              {signals.map((signal, index) => (
                <li key={`${cancer.id}-signal-${index}`} className="flex gap-1.5 text-[11.5px] leading-[1.6] text-[#475569]">
                  <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                  <span>{signal}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-[14px] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/[0.04]">
          <p className="text-[12.5px] leading-[1.7] text-[#475569]">
            {meta?.oneLiner ?? cancer.overview}
          </p>
          <div className="mt-3.5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenDetail(cancer.id)}
              className="inline-flex h-8 items-center rounded-full bg-[#F1F5F9] px-3.5 text-[12px] font-medium text-[#0F172A] transition-colors hover:bg-[#E2E8F0]"
            >
              {ui.btnViewDetail}
            </button>
            <button
              type="button"
              onClick={() => onToggleSheet(cancer.id)}
              className={`inline-flex h-8 items-center rounded-full px-3.5 text-[12px] font-medium transition-all ${
                added
                  ? 'bg-slate-100 text-[#64748B] hover:bg-slate-200 hover:text-[#0F172A]'
                  : 'bg-[#0071E3] text-white shadow-sm hover:bg-[#0077ED]'
              }`}
            >
              {added ? ui.btnRemoveFromSheet : ui.btnAddToSheet}
            </button>
          </div>
        </div>
      </div>

      {group && <ProfessionalLoci group={group} ui={ui} />}
    </div>
  );
}

function ProfessionalLoci({ group, ui }: { group: MatchedCancerGroup; ui: ReturnType<typeof getConsumerUI> }) {
  return (
    <details className="group mt-4 rounded-[14px] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/[0.04]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[12px] font-medium text-[#475569] [&::-webkit-details-marker]:hidden">
        <span>{ui.appendixHeader}</span>
        <span className="font-mono text-[12px] text-[#94A3B8] group-open:hidden">+</span>
        <span className="hidden font-mono text-[12px] text-[#94A3B8] group-open:inline">−</span>
      </summary>
      <div className="mt-2.5 overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 text-[10.5px] uppercase tracking-[0.06em] text-[#94A3B8]">
              <th className="py-1.5 pr-2 font-medium">{ui.thLocus}</th>
              <th className="py-1.5 pr-2 font-medium">{ui.thGene}</th>
              <th className="py-1.5 pr-2 font-medium">{ui.thResult}</th>
              <th className="py-1.5 pr-2 font-medium">{ui.thRef}</th>
              <th className="py-1.5 pr-2 font-medium">{ui.thOr}</th>
              <th className="py-1.5 pr-2 font-medium">P</th>
              <th className="py-1.5 font-medium">{ui.references}</th>
            </tr>
          </thead>
          <tbody>
            {group.loci.map((item) => {
              const evidence = getLocusVisualMeta(item.rsid, group.cancer.id).evidence;
              return (
                <tr
                  key={`${group.cancer.id}-${item.rsid}`}
                  className="border-b border-slate-100 align-top text-[11.5px] text-[#475569]"
                >
                  <td className="py-1.5 pr-2 font-mono text-[#0F172A]">{item.rsid}</td>
                  <td className="py-1.5 pr-2">{item.gene}</td>
                  <td className="py-1.5 pr-2 font-mono">{item.sampleGenotype}</td>
                  <td className="py-1.5 pr-2 font-mono">{item.referenceGenotype}</td>
                  <td className="py-1.5 pr-2 font-mono">
                    {evidence ? `${evidence.effectOr.toFixed(2)} (${evidence.ci95})` : '—'}
                  </td>
                  <td className="py-1.5 pr-2 font-mono">{evidence?.pValue ?? '—'}</td>
                  <td className="py-1.5 font-mono">{evidence?.citation ?? '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </details>
  );
}
