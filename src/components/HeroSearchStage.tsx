import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  FileSpreadsheet,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import type { UIStrings } from '../i18n/ui';
import { getLocalizedCancerName, type LocaleCode } from '../i18n/locales';
import type { CancerEntry, KnowledgeBase, LocusEntry } from '../types/knowledge';
import { EASINGS, SPRINGS } from '../lib/motion';
import { RollingNumber } from './RollingNumber';
import { Eyebrow, GenomeRuler } from '../ui/Editorial';
import {
  formatAncestryLabel,
  getCitationUrl,
  getLocusVisualMeta,
  type LocusVisualMeta,
} from '../utils/locusMetrics';
import {
  detectGenotypeFileFormat,
  extractRsidsFromText,
  GRCH38_CHR_LEN,
  GRCH38_CHR_ORDER,
  parseCi95,
  parseCuratedPValue,
  type ParsedPValue,
} from '../utils/locusConsole';
import { normalizeQuery } from '../utils/search';

interface HeroSearchStageProps {
  kb: KnowledgeBase;
  ui: UIStrings;
  lang: LocaleCode;
  query: string;
  selectedCancerId: string;
  reportRsids: Set<string>;
  batchSummary?: {
    matchedCount: number;
    highRiskCount: number;
    cancersCount: number;
  } | null;
  onSelectCancerId: (id: string) => void;
  onChangeQuery: (val: string) => void;
  onSubmitSearch: (query: string) => void;
  onUploadExcel: (file: File) => void;
  onOpenCommandPalette: () => void;
  onToggleReportRsid: (rsid: string) => void;
  onBatchAddReportRsids?: (rsids: string[]) => void;
  onOpenProofingStudio: () => void;
}

interface ConsoleRow {
  locus: LocusEntry;
  primaryCancer: CancerEntry;
  gene: string;
  referenceGenotype: string;
  meta: LocusVisualMeta;
  parsedP: ParsedPValue | null;
  ciRange: [number, number] | null;
}

type SortKey = 'p' | 'or' | 'pos';
type InputTab = 'editor' | 'file';
type SigFilter = 'all' | 'gw';
type DirFilter = 'all' | 'risk' | 'protective';

const DEFAULT_SAMPLE_RSIDS = [
  'rs1805007',
  'rs36600',
  'rs78378222',
  'rs4488809',
  'rs6983267',
];

const RSID_TOKEN_RE = /^rs\d{3,10}$/i;
const DEFAULT_VISIBLE_ROWS = 25;

export function HeroSearchStage({
  kb,
  ui,
  lang,
  query,
  selectedCancerId,
  reportRsids,
  batchSummary,
  onSelectCancerId,
  onChangeQuery,
  onSubmitSearch,
  onUploadExcel,
  onOpenCommandPalette,
  onToggleReportRsid,
  onBatchAddReportRsids,
  onOpenProofingStudio,
}: HeroSearchStageProps) {
  const [inputTab, setInputTab] = useState<InputTab>('editor');
  const [editorText, setEditorText] = useState<string>(() =>
    query.trim() ? query : DEFAULT_SAMPLE_RSIDS.join('\n')
  );
  const [activeQueryText, setActiveQueryText] = useState<string>(() =>
    query.trim() ? query : DEFAULT_SAMPLE_RSIDS.join('\n')
  );
  const [cursorPos, setCursorPos] = useState({ ln: 1, col: 1 });
  const [isDragOver, setIsDragOver] = useState(false);
  const [fileState, setFileState] = useState<{
    name: string;
    sizeLabel: string;
    progress: number;
    detail: string;
  } | null>(null);

  const [sigFilter, setSigFilter] = useState<SigFilter>('all');
  const [dirFilter, setDirFilter] = useState<DirFilter>('all');
  const [tableFilter, setTableFilter] = useState('');
  const [showManhattan, setShowManhattan] = useState(true);

  const [sortKey, setSortKey] = useState<SortKey>('p');
  const [sortDir, setSortDir] = useState<1 | -1>(1);
  const [showAllRows, setShowAllRows] = useState(false);
  const [expandedRsid, setExpandedRsid] = useState<string | null>(null);
  const [hoveredRsid, setHoveredRsid] = useState<string | null>(null);
  const [drawnKey, setDrawnKey] = useState(1);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [searchMs, setSearchMs] = useState<string>('0.8');
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const reduced = useReducedMotion();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLOListElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const filterScrollRef = useRef<HTMLDivElement>(null);
  const statusTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const updateFilterScroll = useCallback(() => {
    const el = filterScrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateFilterScroll();
    window.addEventListener('resize', updateFilterScroll);
    return () => window.removeEventListener('resize', updateFilterScroll);
  }, [updateFilterScroll, lang]);

  const scrollFilterBy = (delta: number) => {
    filterScrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const say = useCallback((msg: string) => {
    setStatusMsg(msg);
    if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMsg(null);
    }, 2600);
  }, []);

  useEffect(() => {
    setExpandedRsid(null);
  }, [sigFilter, dirFilter, tableFilter]);

  useEffect(() => {
    setShowAllRows(false);
    setExpandedRsid(null);
    const container = filterScrollRef.current;
    if (!container) return;
    const activeBtn = container.querySelector<HTMLElement>(
      `[data-cancer-tab="${CSS.escape(selectedCancerId)}"]`
    );
    if (activeBtn) {
      activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
      window.requestAnimationFrame(updateFilterScroll);
    }
  }, [selectedCancerId, updateFilterScroll]);

  const editorParse = useMemo(() => {
    const lines = editorText.split('\n');
    const seen = new Set<string>();
    const ordered: string[] = [];
    let badLines = 0;

    const lineStates = lines.map((line) => {
      const toks = line
        .split(/[\s,，;；|、]+/)
        .map((t) => t.trim())
        .filter(Boolean);
      if (toks.length === 0) return 'empty' as const;
      const allRs = toks.every((t) => RSID_TOKEN_RE.test(t));
      if (allRs) {
        toks.forEach((t) => {
          const lower = t.toLowerCase();
          if (!seen.has(lower)) {
            seen.add(lower);
            ordered.push(lower);
          }
        });
        return 'ok' as const;
      }
      badLines += 1;
      return 'bad' as const;
    });

    return {
      lines,
      lineStates,
      validRsids: ordered,
      badLines,
      hasKeyword: lines.some((l) => l.trim().length > 0) && ordered.length === 0,
    };
  }, [editorText]);

  const { rows, misses, requestedCount } = useMemo(() => {
    const tokens = activeQueryText
      .split(/[\s,，;；|、]+/)
      .map((t) => t.trim())
      .filter(Boolean);

    const rsids = Array.from(
      new Set(tokens.filter((t) => RSID_TOKEN_RE.test(t)).map((t) => t.toLowerCase()))
    );

    const matched: ConsoleRow[] = [];
    const unmatched: string[] = [];

    if (rsids.length > 0 && selectedCancerId === 'all') {
      for (const id of rsids) {
        const locus = kb.loci[id];
        if (!locus) {
          unmatched.push(id);
          continue;
        }
        const assoc = locus.associations[0];
        if (!assoc) continue;
        const primaryCancer = kb.cancers[assoc.cancerId];
        if (!primaryCancer) continue;

        const meta = getLocusVisualMeta(locus, assoc.cancerId);
        matched.push({
          locus,
          primaryCancer,
          gene: assoc.gene,
          referenceGenotype: assoc.referenceGenotype,
          meta,
          parsedP: parseCuratedPValue(meta.evidence?.pValue),
          ciRange: parseCi95(meta.evidence?.ci95),
        });
      }
    } else {
      const qNorm = rsids.length === 0 ? normalizeQuery(activeQueryText) : '';
      const pool = Object.values(kb.loci);
      for (const locus of pool) {
        const assoc =
          selectedCancerId !== 'all'
            ? locus.associations.find((a) => a.cancerId === selectedCancerId)
            : locus.associations[0];
        if (!assoc) continue;
        const primaryCancer = kb.cancers[assoc.cancerId];
        if (!primaryCancer) continue;
        if (qNorm) {
          const hay = normalizeQuery(
            `${locus.rsid} ${locus.genes.join(' ')} ${assoc.cancerName} ${primaryCancer.nameEn} ${primaryCancer.nameZh}`
          );
          if (!hay.includes(qNorm)) continue;
        }
        const meta = getLocusVisualMeta(locus, assoc.cancerId);
        matched.push({
          locus,
          primaryCancer,
          gene: assoc.gene,
          referenceGenotype: assoc.referenceGenotype,
          meta,
          parsedP: parseCuratedPValue(meta.evidence?.pValue),
          ciRange: parseCi95(meta.evidence?.ci95),
        });
      }
    }

    return {
      rows: matched,
      misses: unmatched,
      requestedCount: rsids.length && selectedCancerId === 'all' ? rsids.length : matched.length,
    };
  }, [activeQueryText, kb, selectedCancerId]);

  const hasActiveSignalFilters =
    sigFilter !== 'all' || dirFilter !== 'all' || tableFilter.trim().length > 0;

  const filteredRows = useMemo(() => {
    const tf = normalizeQuery(tableFilter);
    return rows.filter((r) => {
      if (sigFilter === 'gw' && (r.parsedP?.negLog10 ?? 0) < 7.3) return false;
      if (dirFilter === 'risk' && (!r.meta.evidence || r.meta.effectOr <= 1)) return false;
      if (dirFilter === 'protective' && (!r.meta.evidence || r.meta.effectOr >= 1)) return false;
      if (tf) {
        const hay = normalizeQuery(
          `${r.locus.rsid} ${r.gene} ${r.meta.cytoband ?? ''} ${getLocalizedCancerName(r.primaryCancer, lang)} ${r.primaryCancer.nameEn}`
        );
        if (!hay.includes(tf)) return false;
      }
      return true;
    });
  }, [rows, sigFilter, dirFilter, tableFilter, lang]);

  const sortedRows = useMemo(() => {
    const copy = [...filteredRows];
    copy.sort((a, b) => {
      if (sortKey === 'p') {
        const hasA = a.parsedP !== null;
        const hasB = b.parsedP !== null;
        if (hasA !== hasB) return hasA ? -1 : 1;
        if (!hasA && !hasB) return 0;
        return (b.parsedP!.negLog10 - a.parsedP!.negLog10) * sortDir;
      }
      if (sortKey === 'or') {
        const hasA = a.meta.evidence !== null;
        const hasB = b.meta.evidence !== null;
        if (hasA !== hasB) return hasA ? -1 : 1;
        if (!hasA && !hasB) return 0;
        return (a.meta.effectOr - b.meta.effectOr) * sortDir;
      }
      const hasA = Boolean(a.meta.chromosome);
      const hasB = Boolean(b.meta.chromosome);
      if (hasA !== hasB) return hasA ? -1 : 1;
      if (!hasA && !hasB) return 0;
      const chrVal = (c: string) => (c === 'X' ? 23 : parseInt(c, 10) || 99);
      const posA = chrVal(a.meta.chromosome) * 100 + a.meta.armPosition;
      const posB = chrVal(b.meta.chromosome) * 100 + b.meta.armPosition;
      return (posA - posB) * sortDir;
    });
    return copy;
  }, [filteredRows, sortKey, sortDir]);

  const visibleRows = useMemo(
    () => (showAllRows ? sortedRows : sortedRows.slice(0, DEFAULT_VISIBLE_ROWS)),
    [sortedRows, showAllRows]
  );

  const leadRow = useMemo(() => {
    const withP = filteredRows.filter((r) => r.parsedP !== null);
    if (withP.length === 0) return filteredRows[0] ?? null;
    return withP.sort((a, b) => (b.parsedP?.negLog10 ?? 0) - (a.parsedP?.negLog10 ?? 0))[0];
  }, [filteredRows]);

  const genomeWideCount = useMemo(
    () => rows.filter((r) => (r.parsedP?.negLog10 ?? 0) >= 7.3).length,
    [rows]
  );

  const inReportCount = useMemo(
    () => filteredRows.filter((r) => reportRsids.has(r.locus.rsid.toLowerCase())).length,
    [filteredRows, reportRsids]
  );

  const unaddedFilteredRsids = useMemo(
    () =>
      filteredRows
        .map((r) => r.locus.rsid)
        .filter((id) => !reportRsids.has(id.toLowerCase())),
    [filteredRows, reportRsids]
  );

  const cancers = useMemo(() => Object.values(kb.cancers), [kb.cancers]);

  const syncCursor = () => {
    const el = textareaRef.current;
    if (!el) return;
    const before = el.value.slice(0, el.selectionStart).split('\n');
    setCursorPos({ ln: before.length, col: (before[before.length - 1]?.length ?? 0) + 1 });
  };

  const handleRunLookup = () => {
    const t0 = performance.now();
    const trimmed = editorText.trim();
    if (!trimmed) return;

    if (editorParse.hasKeyword) {
      onSubmitSearch(trimmed);
      return;
    }

    onSelectCancerId('all');
    setShowAllRows(false);
    setExpandedRsid(null);
    setActiveQueryText(editorText);
    onChangeQuery(editorParse.validRsids.join(' '));
    setDrawnKey((k) => k + 1);
    const ms = Math.max(0.2, performance.now() - t0).toFixed(1);
    setSearchMs(ms);
    say(ui.consoleStatusDone(editorParse.validRsids.length));
  };

  const handleIngestFile = (file: File) => {
    setInputTab('file');
    const sizeLabel =
      file.size > 1048576
        ? `${(file.size / 1048576).toFixed(1)} MB`
        : `${(file.size / 1024).toFixed(1)} KB`;
    setFileState({
      name: file.name,
      sizeLabel,
      progress: 0.35,
      detail: ui.consoleFileReading,
    });

    if (/\.(xlsx|xls|csv)$/i.test(file.name)) {
      onUploadExcel(file);
    }

    if (/\.(xlsx|xls)$/i.test(file.name)) {
      setFileState({
        name: file.name,
        sizeLabel,
        progress: 1,
        detail: ui.consoleFileExcelLoaded,
      });
      say(file.name);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const ids = extractRsidsFromText(content);
      const fmt = detectGenotypeFileFormat(content, file.name);
      setFileState({
        name: file.name,
        sizeLabel,
        progress: 1,
        detail: ui.consoleFileExtracted(fmt, ids.length),
      });
      if (ids.length > 0) {
        const nextText = ids.slice(0, 200).join('\n');
        onSelectCancerId('all');
        setShowAllRows(false);
        setExpandedRsid(null);
        setEditorText(nextText);
        setActiveQueryText(nextText);
        setDrawnKey((k) => k + 1);
      }
      say(`${ui.consoleImportedPrefix} ${file.name}`);
    };
    reader.readAsText(file.slice(0, 50 * 1048576));
  };

  const handleCopyText = (text: string, label?: string, feedbackKey?: string) => {
    void navigator.clipboard?.writeText(text);
    say(`${ui.consoleStatusCopied} ${label ?? text}`);
    const key = feedbackKey ?? text;
    setCopiedKey(key);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKey((cur) => (cur === key ? null : cur));
    }, 1500);
  };

  const handleCopyTsv = () => {
    const header = 'rsid\tgene\tcancer\tcytoband\talleles\teaf\tp_value\tor\tci95';
    const body = sortedRows.map((r) =>
      [
        r.locus.rsid,
        r.gene,
        getLocalizedCancerName(r.primaryCancer, lang),
        r.meta.cytoband || '—',
        r.meta.evidence
          ? `${r.meta.evidence.nonEffectAllele}>${r.meta.evidence.effectAllele}`
          : r.referenceGenotype,
        r.meta.mafLabel,
        r.meta.evidence?.pValue ?? '—',
        r.meta.evidence ? r.meta.effectOr.toFixed(2) : '—',
        r.meta.evidence?.ci95 ?? '—',
      ].join('\t')
    );
    handleCopyText([header, ...body].join('\n'), `${sortedRows.length} TSV`, 'tsv');
  };

  const handleToggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 1 ? -1 : 1));
    } else {
      setSortKey(key);
      setSortDir(1);
    }
  };

  const handleBatchAdd = () => {
    if (unaddedFilteredRsids.length === 0) return;
    if (onBatchAddReportRsids) {
      onBatchAddReportRsids(unaddedFilteredRsids);
    } else {
      unaddedFilteredRsids.forEach((id) => onToggleReportRsid(id));
    }
  };

  const resetFilters = () => {
    setSigFilter('all');
    setDirFilter('all');
    setTableFilter('');
  };

  const manhattanLayout = useMemo(() => {
    const W = 1040;
    const H = 84;
    const base = 62;
    const top = 8;
    const gap = 2;
    const totalLen = GRCH38_CHR_ORDER.reduce((acc, c) => acc + GRCH38_CHR_LEN[c], 0);
    const unit = (W - gap * (GRCH38_CHR_ORDER.length - 1)) / totalLen;

    const offsets: Record<string, { x: number; w: number }> = {};
    let x = 0;
    GRCH38_CHR_ORDER.forEach((chr) => {
      const w = GRCH38_CHR_LEN[chr] * unit;
      offsets[chr] = { x, w };
      x += w + gap;
    });

    const maxNegLog = Math.max(20, ...filteredRows.map((r) => r.parsedP?.negLog10 ?? 0), 18);
    const yFor = (val: number) => base - (Math.min(val, maxNegLog) / maxNegLog) * (base - top);

    return { W, H, base, offsets, yFor, gwY: yFor(7.3) };
  }, [filteredRows]);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const totalReportItems = batchSummary?.matchedCount ?? reportRsids.size;

  return (
    <main className="locus-console-scope relative mx-auto flex min-h-screen w-full max-w-[1380px] flex-col px-5 pb-14 pt-20 sm:px-7 sm:pt-24 lg:h-screen lg:overflow-hidden lg:pb-0 print:h-auto print:overflow-visible print:px-0 print:pb-0 print:pt-0">
      {/* 1. Instrument Masthead — editorial title, monumental readouts, live GRCh38 karyotype */}
      <header className="rise-in shrink-0 pt-1 text-[#111113]">
        <div className="flex items-center justify-between gap-4 text-[#71717A]">
          <span className="mono-caps truncate">
            {ui.brandName.toLowerCase() === 'oncolocus'
              ? `OncoLocus — Vol. ${kb.meta.version}`
              : `OncoLocus · ${ui.brandName} — Vol. ${kb.meta.version}`}
          </span>
          <span className="mono-caps hidden shrink-0 items-center gap-2 sm:flex">
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="offline-dot-breathe absolute inline-flex h-full w-full rounded-full bg-[#10B981]" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            </span>
            GRCh38 / hg38 · Offline
          </span>
        </div>

        <div className="mt-3 grid items-end gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <h1 className="display-serif text-[32px] text-[#0B0C0E] sm:text-[42px] xl:text-[50px]">
              {ui.homeTitle}
            </h1>
            <p className="mt-3 max-w-[64ch] text-pretty text-[14px] leading-[1.6] text-[#52525B]">
              {ui.homeSubtitle}
            </p>
          </div>

          <dl className="grid grid-cols-3 border-l border-black/[0.1]">
            {(
              [
                [ui.consoleMetaLoci, kb.meta.totalUniqueRsids.toLocaleString()],
                [ui.consoleMetaAssocs, kb.meta.totalAssociations.toLocaleString()],
                [ui.consoleMetaCancers, String(kb.meta.totalCancers)],
              ] as const
            ).map(([label, value], i) => (
              <div key={label} className={`px-4 sm:px-5 ${i > 0 ? 'border-l border-black/[0.1]' : ''}`}>
                <dt className="mono-caps whitespace-nowrap text-[#8B8B93]">{label}</dt>
                <dd className="font-jet mt-2 text-[24px] font-light leading-none tracking-[-0.04em] tabular-nums text-[#0B0C0E] sm:text-[30px]">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="no-print mt-5 hidden md:block">
          <GenomeRuler
            pins={filteredRows
              .filter((r) => Boolean(r.meta.chromosome))
              .slice(0, 80)
              .map((r) => ({
                id: r.locus.rsid,
                chromosome: r.meta.chromosome,
                position: r.meta.armPosition,
                risk: Boolean(r.meta.evidence) && r.meta.effectOr >= 1,
              }))}
            activeId={hoveredRsid ?? expandedRsid}
            onPinHover={setHoveredRsid}
          />
        </div>
        <div className="folio-rule mt-2 md:mt-1" />
      </header>

      {/* 2. Unified Two-Column Researcher Workbench: Architectural Left Rail + Independently Scrollable Right Canvas */}
      <div className="mt-2 grid grid-cols-1 items-start gap-7 lg:min-h-0 lg:flex-1 lg:grid-cols-[348px_minmax(0,1fr)] lg:items-stretch xl:grid-cols-[368px_minmax(0,1fr)] print:mt-4 print:block">
        {/* LEFT RAIL: Architectural hairline column */}
        <div className="no-print relative min-w-0 lg:h-full lg:min-h-0">
        <aside
          className="space-y-6 lg:h-full lg:overflow-y-auto lg:overscroll-contain lg:border-r lg:border-black/[0.08] lg:pb-8 lg:pr-6 lg:pt-3 no-scrollbar"
          onDragEnter={(e) => {
            e.preventDefault();
            setInputTab('file');
            setIsDragOver(true);
          }}
        >
          {/* § 01 Query Input Chassis */}
          <div className="rise-in" style={{ ['--i' as string]: 1 }}>
            <Eyebrow index="01" className="mb-2.5">
              {ui.consoleTabEditor} / {ui.consoleTabFile}
            </Eyebrow>
            <section className="instrument-panel overflow-hidden rounded-[10px]">
            <div
              role="tablist"
              className="relative grid grid-cols-2 overflow-hidden border-b border-black/[0.07] bg-[#F4F4F5] p-1"
            >
              <span
                aria-hidden="true"
                className="seg-thumb pointer-events-none absolute bottom-1 left-1 top-1 w-[calc((100%-8px)/2)] rounded-[7px] bg-white shadow-[0_1px_3px_rgba(17,17,19,0.08),0_0_0_0.5px_rgba(17,17,19,0.06)]"
                style={{
                  transform: `translate3d(${inputTab === 'file' ? '100%' : '0%'}, 0, 0)`,
                }}
              />
              <button
                type="button"
                role="tab"
                aria-selected={inputTab === 'editor'}
                onClick={() => setInputTab('editor')}
                className={`relative z-10 rounded-[7px] px-3 py-1.5 text-[13px] font-medium transition-colors duration-200 ${
                  inputTab === 'editor'
                    ? 'text-[#111113]'
                    : 'text-[#6B7280] hover:text-[#111113]'
                }`}
              >
                {ui.consoleTabEditor}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={inputTab === 'file'}
                onClick={() => setInputTab('file')}
                className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-[7px] px-3 py-1.5 text-[13px] font-medium transition-colors duration-200 ${
                  inputTab === 'file'
                    ? 'text-[#111113]'
                    : 'text-[#6B7280] hover:text-[#111113]'
                }`}
              >
                <Upload className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span>{ui.consoleTabFile}</span>
              </button>
            </div>

            <AnimatePresence mode="wait" initial={false}>
            {inputTab === 'editor' ? (
              <motion.div
                key="research-tab-editor"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -3 }}
                transition={{ duration: 0.16, ease: EASINGS.smoothOut }}
              >
                {/* Compact Editor Toolbar */}
                <div className="flex items-center justify-between border-b border-black/[0.08] px-3 py-2 text-[12px] text-[#52525B]">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        const sample = DEFAULT_SAMPLE_RSIDS.join('\n');
                        onSelectCancerId('all');
                        setShowAllRows(false);
                        setExpandedRsid(null);
                        setEditorText(sample);
                        setActiveQueryText(sample);
                        setDrawnKey((k) => k + 1);
                      }}
                      className="font-medium text-[#111113] underline decoration-black/20 underline-offset-4 hover:decoration-black"
                    >
                      {ui.consoleEditorSample}
                    </button>
                    <span aria-hidden="true" className="text-black/15">
                      |
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditorText('');
                        onChangeQuery('');
                      }}
                      className="hover:text-[#111113]"
                    >
                      {ui.consoleEditorClear}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenCommandPalette}
                    className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[#52525B] hover:text-[#111113]"
                  >
                    <span>
                      Ln {cursorPos.ln}:{cursorPos.col}
                    </span>
                    <kbd className="rounded-[4px] border border-black/[0.12] bg-[#F7F7F8] px-1.5 py-0.5 text-[11px] leading-none text-[#111113]">
                      ⌘K
                    </kbd>
                  </button>
                </div>

                {/* Line-numbered Monospace Query Area */}
                <div className="grid h-[196px] grid-cols-[40px_1fr] overflow-hidden">
                  <ol
                    ref={gutterRef}
                    aria-hidden="true"
                    className="m-0 select-none overflow-hidden border-r border-black/[0.08] bg-[#FAFAFA] py-3 pr-2.5 text-right font-mono text-[12px] leading-[22px] text-[#71717A]"
                  >
                    {editorParse.lines.map((_, idx) => {
                      const st = editorParse.lineStates[idx];
                      const isCur = idx === cursorPos.ln - 1;
                      return (
                        <li
                          key={idx}
                          className={`relative ${
                            st === 'bad'
                              ? 'text-[#C2362B]'
                              : isCur
                                ? 'font-semibold text-[#111113]'
                                : st === 'ok'
                                  ? 'text-[#52525B]'
                                  : ''
                          }`}
                        >
                          {idx + 1}
                          {st === 'bad' && (
                            <span
                              aria-hidden="true"
                              className="absolute -right-[10px] bottom-1 top-1 w-[2px] bg-[#C2362B]"
                            />
                          )}
                        </li>
                      );
                    })}
                  </ol>

                  <textarea
                    ref={textareaRef}
                    value={editorText}
                    spellCheck={false}
                    autoComplete="off"
                    aria-label={ui.consoleEditorAria}
                    placeholder={`rs1805007\nrs78378222\nTP53 / ${kb.cancers.lung_cancer ? getLocalizedCancerName(kb.cancers.lung_cancer, lang) : 'Lung Cancer'}`}
                    onChange={(e) => {
                      setEditorText(e.target.value);
                      syncCursor();
                    }}
                    onKeyUp={syncCursor}
                    onClick={syncCursor}
                    onScroll={() => {
                      if (gutterRef.current && textareaRef.current) {
                        gutterRef.current.scrollTop = textareaRef.current.scrollTop;
                      }
                    }}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                        e.preventDefault();
                        handleRunLookup();
                      }
                    }}
                    className="h-full w-full resize-none whitespace-pre border-0 bg-transparent px-3 py-3 font-mono text-[13.5px] leading-[22px] text-[#111113] caret-[#C2362B] outline-none placeholder:text-[#9CA3AF]"
                  />
                </div>

                {/* Editor Footer + Primary Lookup Action */}
                <div className="space-y-2.5 border-t border-black/[0.08] bg-[#FAFAFA]/70 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#52525B]">
                    <span>
                      <b className="font-mono font-semibold text-[#111113]">
                        {editorParse.validRsids.length}
                      </b>{' '}
                      {ui.consoleEditorValidUnit}
                    </span>
                    {editorParse.badLines > 0 && (
                      <span className="text-[#C2362B]">
                        <b className="font-mono font-semibold">{editorParse.badLines}</b>{' '}
                        {editorParse.hasKeyword
                          ? ui.consoleEditorKeywordHint
                          : ui.consoleEditorInvalidHint}
                      </span>
                    )}
                  </div>
                  <motion.button
                    type="button"
                    whileTap={editorText.trim() ? { scale: 0.985 } : undefined}
                    transition={SPRINGS.tactile}
                    disabled={!editorText.trim()}
                    onClick={handleRunLookup}
                    className="btn-black-sheen flex h-[38px] w-full items-center justify-center gap-2 rounded-[8px] px-4 text-[13.5px] font-medium disabled:cursor-not-allowed disabled:bg-black/15 disabled:text-[#71717A] disabled:shadow-none"
                  >
                    <span>{ui.consoleEditorLookupBtn}</span>
                    <kbd className="rounded-[4px] border border-white/25 bg-white/10 px-1.5 py-0.5 font-mono text-[11px] leading-none text-white/85">
                      ⌘ ↵
                    </kbd>
                  </motion.button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="research-tab-file"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -3 }}
                transition={{ duration: 0.16, ease: EASINGS.smoothOut }}
                className="p-3.5"
              >
                <label
                  className={`lc-drop block w-full rounded-[6px] bg-[#FAFAFA] ${
                    isDragOver ? 'is-over' : ''
                  }`}
                  onDragEnter={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    setIsDragOver(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragOver(false);
                    const f = e.dataTransfer.files?.[0];
                    if (f) handleIngestFile(f);
                  }}
                >
                  <span className="lc-mark lc-tl" aria-hidden="true" />
                  <span className="lc-mark lc-tr" aria-hidden="true" />
                  <span className="lc-mark lc-bl" aria-hidden="true" />
                  <span className="lc-mark lc-br" aria-hidden="true" />
                  <svg
                    className="lc-ico absolute left-[18px] top-[18px] text-[#52525B] transition-all duration-300"
                    width="20"
                    height="20"
                    viewBox="0 0 18 18"
                    aria-hidden="true"
                  >
                    <path
                      d="M9 12V2.5M5.5 6 9 2.5 12.5 6M2.5 11v4.5h13V11"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.25"
                    />
                  </svg>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls,.csv,.vcf,.txt,.tsv"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleIngestFile(f);
                      e.target.value = '';
                    }}
                  />
                  <span className="text-[14.5px] font-medium tracking-[-0.01em] text-[#111113]">
                    {isDragOver ? (
                      ui.consoleDropRelease
                    ) : (
                      <>
                        {ui.consoleDropPrefix}{' '}
                        <u className="decoration-black/25 underline-offset-4">
                          {ui.consoleDropBrowse}
                        </u>
                      </>
                    )}
                  </span>
                  <span className="text-[12.5px] leading-[1.5] text-[#52525B]">
                    {ui.consoleDropSub}
                  </span>
                </label>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {['Excel .xlsx', 'VCF 4.2', '23andMe', 'TSV / CSV'].map((fmt) => (
                    <span
                      key={fmt}
                      className="rounded-[4px] border border-black/[0.1] bg-white px-2 py-1 font-mono text-[12px] leading-none text-[#52525B]"
                    >
                      {fmt}
                    </span>
                  ))}
                </div>

                {fileState && (
                  <div className="mt-3.5 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 border-t border-black/[0.08] pt-3 text-[12.5px]">
                    <span className="truncate font-mono font-medium text-[#111113]">
                      {fileState.name}
                    </span>
                    <span className="font-mono text-[#71717A]">{fileState.sizeLabel}</span>
                    <span className="relative col-span-2 h-[2px] overflow-hidden bg-black/[0.08]">
                      <i
                        className="absolute inset-0 origin-left bg-[#111113] transition-transform duration-700"
                        style={{ transform: `scaleX(${fileState.progress})` }}
                      />
                    </span>
                    <span className="col-span-2 text-[#52525B]">{fileState.detail}</span>
                  </div>
                )}
              </motion.div>
            )}
            </AnimatePresence>
          </section>
          </div>

          {/* § 02 Researcher Signal Filters — Open Architectural Section */}
          <section className="rise-in border-t border-black/[0.08] pt-5" style={{ ['--i' as string]: 2 }}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <Eyebrow index="02" rule={false}>
                {ui.consoleFilterTitle}
              </Eyebrow>
              {hasActiveSignalFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="font-mono text-[11px] font-medium text-[#111113] underline decoration-black/25 underline-offset-4 transition-colors hover:decoration-black"
                >
                  {ui.consoleResetFilters}
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {/* Significance Filter — GPU-composited sliding thumb */}
              <div className="relative grid grid-cols-2 overflow-hidden rounded-[9px] border border-black/[0.08] bg-[#F4F4F5] p-1">
                <span
                  aria-hidden="true"
                  className="seg-thumb pointer-events-none absolute bottom-1 left-1 top-1 w-[calc((100%-8px)/2)] rounded-[7px] bg-[#111113] shadow-[0_2px_6px_-2px_rgba(17,17,19,0.45)]"
                  style={{
                    transform: `translate3d(${sigFilter === 'gw' ? '100%' : '0%'}, 0, 0)`,
                  }}
                />
                {(
                  [
                    { key: 'all', label: ui.consoleFilterSigAll, mono: false },
                    { key: 'gw', label: ui.consoleFilterSigGw, mono: true },
                  ] as const
                ).map((opt) => {
                  const active = sigFilter === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setSigFilter(opt.key)}
                      className={`relative z-10 rounded-[7px] px-2.5 py-1.5 text-[12.5px] font-medium transition-colors duration-200 ${
                        opt.mono ? 'font-mono' : ''
                      } ${active ? 'text-white' : 'text-[#52525B] hover:text-[#111113]'}`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {/* Effect Direction Filter — GPU-composited sliding thumb */}
              <div className="relative grid grid-cols-3 overflow-hidden rounded-[9px] border border-black/[0.08] bg-[#F4F4F5] p-1">
                <span
                  aria-hidden="true"
                  className="seg-thumb pointer-events-none absolute bottom-1 left-1 top-1 w-[calc((100%-8px)/3)] rounded-[7px] bg-[#111113] shadow-[0_2px_6px_-2px_rgba(17,17,19,0.45)]"
                  style={{
                    transform: `translate3d(${
                      dirFilter === 'all' ? '0%' : dirFilter === 'risk' ? '100%' : '200%'
                    }, 0, 0)`,
                  }}
                />
                {(
                  [
                    { key: 'all', label: ui.consoleFilterDirAll },
                    { key: 'risk', label: ui.consoleFilterDirRisk },
                    { key: 'protective', label: ui.consoleFilterDirProt },
                  ] as const
                ).map((opt) => {
                  const active = dirFilter === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setDirFilter(opt.key)}
                      className={`relative z-10 whitespace-nowrap rounded-[7px] px-1.5 py-1.5 text-[12px] font-medium transition-colors duration-200 ${
                        active ? 'text-white' : 'text-[#52525B] hover:text-[#111113]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* § 03 A4 Report Queue — Open Architectural Section */}
          <section className="rise-in border-t border-black/[0.08] pt-5" style={{ ['--i' as string]: 3 }}>
            <div className="flex items-baseline justify-between gap-2">
              <Eyebrow index="03" rule={false}>
                {ui.consoleKpiInReport}
              </Eyebrow>
              <span className="inline-flex items-baseline font-mono text-[18px] font-medium tabular-nums text-[#111113]">
                <RollingNumber value={totalReportItems} minDigits={2} />
                <span className="ml-1 text-[11.5px] font-normal text-[#71717A]">
                  {ui.consoleKpiLociUnit}
                </span>
              </span>
            </div>

            <div className="mt-3 flex flex-col gap-2">
              {unaddedFilteredRsids.length > 0 && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  transition={SPRINGS.tactile}
                  onClick={handleBatchAdd}
                  className="inline-flex h-[36px] w-full items-center justify-center gap-1.5 rounded-[8px] border border-black/[0.12] bg-white px-3 text-[13px] font-medium text-[#111113] transition-colors hover:border-[#111113]/40 hover:bg-[#F7F8FA]"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>{ui.consoleBatchAddVisible(unaddedFilteredRsids.length)}</span>
                </motion.button>
              )}

              {totalReportItems > 0 && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  transition={SPRINGS.tactile}
                  onClick={onOpenProofingStudio}
                  className="btn-black-sheen inline-flex h-[36px] w-full items-center justify-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" strokeWidth={1.8} />
                  <span>{ui.consoleOpenA4Studio(totalReportItems)}</span>
                </motion.button>
              )}
            </div>
          </section>
        </aside>
        </div>

        {/* RIGHT CANVAS: Fixed Cancer Strip + Scrollable Signal Card & Sticky-Header Table */}
        <div className="relative min-w-0 lg:flex lg:h-full lg:min-h-0 lg:flex-col lg:pt-3">
          {/* 2.1 Hairline Cancer Filter Strip (Fixed above scroll pane) */}
          <div className="no-print relative mb-4 shrink-0">
            {canScrollLeft && (
              <div className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center bg-gradient-to-r from-white via-white/95 to-transparent pr-6">
                <button
                  type="button"
                  onClick={() => scrollFilterBy(-320)}
                  aria-label="Scroll cancer tabs left"
                  className="pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.1] bg-white text-[#3F3F46] shadow-xs transition-colors hover:border-black/25 hover:text-[#111113]"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            )}

            <motion.div
              layoutScroll
              ref={filterScrollRef}
              onScroll={updateFilterScroll}
              className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-black/[0.09] pb-px"
            >
              <button
                type="button"
                data-cancer-tab="all"
                onClick={() => onSelectCancerId('all')}
                className={`relative shrink-0 whitespace-nowrap px-3.5 py-2.5 text-[13.5px] transition-colors duration-150 ${
                  selectedCancerId === 'all'
                    ? 'font-semibold text-[#111113]'
                    : 'text-[#6B7280] hover:text-[#111113]'
                }`}
              >
                <span>{ui.workbenchAllFilter}</span>
                {selectedCancerId === 'all' && (
                  <motion.div
                    layoutId="cancer-tab-underline"
                    transition={SPRINGS.layout}
                    className="absolute inset-x-2.5 bottom-0 h-[2px] rounded-full bg-[#111113]"
                  />
                )}
              </button>
              {cancers.map((c) => {
                const active = selectedCancerId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    data-cancer-tab={c.id}
                    onClick={() => onSelectCancerId(c.id)}
                    className={`relative shrink-0 whitespace-nowrap px-3.5 py-2.5 text-[13.5px] transition-colors duration-150 ${
                      active ? 'font-semibold text-[#111113]' : 'text-[#6B7280] hover:text-[#111113]'
                    }`}
                  >
                    <span>{getLocalizedCancerName(c, lang)}</span>
                    {active && (
                      <motion.div
                        layoutId="cancer-tab-underline"
                        transition={SPRINGS.layout}
                        className="absolute inset-x-2.5 bottom-0 h-[2px] rounded-full bg-[#111113]"
                      />
                    )}
                  </button>
                );
              })}
            </motion.div>

            {canScrollRight && (
              <div className="pointer-events-none absolute inset-y-0 right-0 z-10 flex items-center bg-gradient-to-l from-white via-white/95 to-transparent pl-6">
                <button
                  type="button"
                  onClick={() => scrollFilterBy(320)}
                  aria-label="Scroll cancer tabs right"
                  className="pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.1] bg-white text-[#3F3F46] shadow-xs transition-colors hover:border-black/25 hover:text-[#111113]"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            )}
          </div>

          <div className="no-scrollbar min-w-0 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:pb-10 lg:pr-1 print:h-auto print:overflow-visible">
          {/* 2.2 Unified Signal Overview & Collapsible Micro-Manhattan Data Plate */}
          <section className="instrument-panel rise-in overflow-hidden rounded-[10px] border-t-[2px] border-t-[#111113]" style={{ ['--i' as string]: 2 }}>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 px-5 py-5">
              {/* Lead Signal */}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] text-[#52525B]">
                  <span className="mono-caps text-[#71717A]">{ui.consoleLeadSignal}</span>
                  {leadRow && (
                    <>
                      <span aria-hidden="true" className="h-3.5 w-px bg-black/[0.12]" />
                      <span className="font-mono font-semibold text-[#111113]">
                        {leadRow.locus.rsid}
                      </span>
                      <em className="font-medium italic text-[#111113]">{leadRow.gene}</em>
                      <span className="text-[#52525B]">
                        {getLocalizedCancerName(leadRow.primaryCancer, lang)}
                        {leadRow.meta.evidence ? (
                          <span className="font-mono tabular-nums">
                            {' '}
                            · OR {leadRow.meta.effectOr.toFixed(2)}
                          </span>
                        ) : null}
                      </span>
                    </>
                  )}
                </div>

                <motion.div
                  key={`${selectedCancerId}|${leadRow?.locus.rsid ?? 'empty'}|${leadRow?.meta.evidence ? 'ev' : 'na'}`}
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.16, ease: EASINGS.smoothOut }}
                  className="mt-1.5 flex min-h-[42px] items-baseline"
                >
                  {leadRow?.parsedP && leadRow.meta.evidence ? (
                    <div
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontVariantNumeric: 'tabular-nums',
                        fontFeatureSettings: '"tnum" 1',
                      }}
                      className="inline-flex items-baseline text-[36px] font-light leading-none tracking-[-0.035em] text-[#111113] sm:text-[44px]"
                    >
                      <span className="mr-2.5 inline-flex items-baseline gap-1 tracking-normal text-[#71717A]">
                        <span className="font-serif-editorial text-[17px] font-normal italic">
                          P
                        </span>
                        <span className="font-sans text-[15px] font-light text-[#A1A1AA]">
                          {leadRow.parsedP.isUpperBound ? '<' : '='}
                        </span>
                      </span>
                      <span className="font-normal">{leadRow.parsedP.mantissa.toFixed(1)}</span>
                      <span className="mx-[0.16em] self-center -translate-y-[0.04em] text-[0.5em] font-extralight text-[#A1A1AA]">
                        ×
                      </span>
                      <span className="font-normal">10</span>
                      <sup className="relative -top-[0.64em] ml-[0.06em] text-[0.44em] font-normal leading-none tracking-[-0.01em] text-[#3F3F46]">
                        {String(leadRow.parsedP.exp).replace('-', '−')}
                      </sup>
                    </div>
                  ) : leadRow ? (
                    <div className="flex items-center gap-3">
                      <span className="font-serif-editorial text-[20px] italic text-[#A1A1AA]">
                        P —
                      </span>
                      <span className="text-[13.5px] text-[#71717A]">
                        {ui.consoleDataUnavailable}
                      </span>
                    </div>
                  ) : (
                    <div className="text-[16px] text-[#71717A]">{ui.consoleNoHits}</div>
                  )}
                </motion.div>
              </div>

              {/* 3 Focused KPIs */}
              <dl className="grid grid-cols-3 gap-x-5 border-t border-black/[0.07] pt-3 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                <div>
                  <dt className="text-[12px] font-medium text-[#71717A]">{ui.consoleKpiHitQuery}</dt>
                  <dd className="mt-1.5 inline-flex items-baseline font-mono text-[22px] font-medium leading-none tabular-nums text-[#111113]">
                    <RollingNumber value={filteredRows.length} minDigits={1} />
                    <small className="ml-1 text-[13px] font-normal text-[#71717A]">
                      / {requestedCount}
                    </small>
                  </dd>
                </div>
                <div className="border-l border-black/[0.08] pl-4">
                  <dt className="text-[12px] font-medium text-[#71717A]">{ui.consoleKpiGenomeWide}</dt>
                  <dd className="mt-1.5 inline-flex items-baseline font-mono text-[22px] font-medium leading-none tabular-nums text-[#111113]">
                    <RollingNumber value={genomeWideCount} minDigits={1} />
                    <small className="ml-1 text-[13px] font-normal text-[#71717A]">
                      {ui.consoleKpiLociUnit}
                    </small>
                  </dd>
                </div>
                <div className="border-l border-black/[0.08] pl-4">
                  <dt className="text-[12px] font-medium text-[#71717A]">{ui.consoleKpiInReport}</dt>
                  <dd className="mt-1.5 inline-flex items-baseline font-mono text-[22px] font-medium leading-none tabular-nums text-[#111113]">
                    <RollingNumber value={inReportCount} minDigits={1} />
                    <small className="ml-1 text-[13px] font-normal text-[#71717A]">
                      / {filteredRows.length}
                    </small>
                  </dd>
                </div>
              </dl>
            </div>

            {/* Collapsible Micro-Manhattan Strip integrated inside the overview card */}
            <AnimatePresence initial={false}>
              {showManhattan && (
                <motion.figure
                  key={`manhattan-${drawnKey}`}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: EASINGS.smoothOut }}
                  className="lc-drawn overflow-hidden border-t border-black/[0.07] bg-[#FCFCFD] px-5 py-3"
                  aria-label={ui.consoleManhattanAria}
                >
                  <svg
                    viewBox={`0 0 ${manhattanLayout.W} ${manhattanLayout.H}`}
                    className="block h-[82px] w-full overflow-visible"
                    preserveAspectRatio="none"
                    role="img"
                  >
                    {GRCH38_CHR_ORDER.map((chr, idx) => {
                      const { x, w } = manhattanLayout.offsets[chr];
                      const showLabel = idx < 12 || idx % 2 === 0 || chr === 'X';
                      return (
                        <g key={chr}>
                          <rect
                            x={x}
                            y={manhattanLayout.base}
                            width={w}
                            height={4}
                            fill="#111113"
                            opacity={idx % 2 ? 0.12 : 0.06}
                          />
                          {showLabel && (
                            <text
                              x={x + w / 2}
                              y={manhattanLayout.base + 16}
                              textAnchor="middle"
                              className="fill-[#52525B] font-mono text-[10.5px]"
                            >
                              {chr}
                            </text>
                          )}
                        </g>
                      );
                    })}

                    <line
                      x1={0}
                      x2={manhattanLayout.W}
                      y1={manhattanLayout.gwY}
                      y2={manhattanLayout.gwY}
                      stroke="#111113"
                      strokeDasharray="2 3"
                      strokeWidth={1}
                      opacity={0.45}
                    />
                    <text
                      x={manhattanLayout.W}
                      y={manhattanLayout.gwY - 5}
                      textAnchor="end"
                      className="fill-[#52525B] font-mono text-[10.5px]"
                    >
                      5×10⁻⁸
                    </text>

                    {filteredRows.map((r, idx) => {
                      const chrOffset = manhattanLayout.offsets[r.meta.chromosome];
                      if (!chrOffset) return null;
                      const cx = chrOffset.x + r.meta.armPosition * chrOffset.w;
                      const cy = manhattanLayout.yFor(r.parsedP?.negLog10 ?? 3.5);
                      const isHot = hoveredRsid === r.locus.rsid || expandedRsid === r.locus.rsid;
                      const isRisk = r.meta.effectOr >= 1;
                      const strokeColor = isHot ? '#C2362B' : '#111113';
                      const fillColor = isHot
                        ? isRisk
                          ? '#C2362B'
                          : '#FAFAF8'
                        : isRisk
                          ? '#111113'
                          : '#FAFAF8';

                      return (
                        <g
                          key={r.locus.rsid}
                          style={{ ['--i' as string]: idx }}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredRsid(r.locus.rsid)}
                          onMouseLeave={() => setHoveredRsid(null)}
                          onClick={() =>
                            setExpandedRsid((cur) => (cur === r.locus.rsid ? null : r.locus.rsid))
                          }
                        >
                          {isHot && (
                            <>
                              <line
                                x1={cx}
                                x2={cx}
                                y1={0}
                                y2={manhattanLayout.base}
                                stroke="#C2362B"
                                strokeOpacity={0.22}
                                strokeDasharray="2 2"
                                strokeWidth={1}
                              />
                              <circle
                                cx={cx}
                                cy={cy}
                                r={9}
                                fill="#C2362B"
                                fillOpacity={0.12}
                              />
                            </>
                          )}
                          <line
                            className="lc-rise"
                            x1={cx}
                            x2={cx}
                            y1={manhattanLayout.base}
                            y2={cy}
                            stroke={strokeColor}
                            strokeWidth={isHot ? 1.8 : 1.1}
                          />
                          <rect
                            x={cx - 3.5}
                            y={cy - 3.5}
                            width={7}
                            height={7}
                            fill={fillColor}
                            stroke={strokeColor}
                            strokeWidth={1.1}
                          />
                          <text
                            x={cx > manhattanLayout.W - 150 ? cx - 9 : cx + 9}
                            y={cy + 4}
                            textAnchor={cx > manhattanLayout.W - 150 ? 'end' : 'start'}
                            className={`fill-[#111113] font-mono text-[11px] font-semibold transition-opacity duration-150 ${
                              isHot ? 'opacity-100' : 'opacity-0'
                            }`}
                          >
                            {r.locus.rsid} · {r.gene}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </motion.figure>
              )}
            </AnimatePresence>
          </section>

          {/* 2.3 High-Legibility Association Table */}
          <section key={`table-${drawnKey}`} className="lc-drawn mt-5">
            {/* Table Toolbar */}
            <div className="flex flex-wrap items-center gap-3 pb-3">
              <div className="flex items-baseline gap-2.5">
                <h2 className="text-[15.5px] font-semibold text-[#111113]">
                  {ui.consoleResultsTitle}
                </h2>
                <span className="font-mono text-[13px] text-[#52525B]">
                  {ui.consoleResultsCount(sortedRows.length, misses.length)}
                </span>
              </div>

              {/* Instant In-Table Filter */}
              <div className="no-print relative ml-auto flex items-center">
                <Search
                  className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#71717A]"
                  strokeWidth={1.8}
                />
                <input
                  type="text"
                  value={tableFilter}
                  onChange={(e) => setTableFilter(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && tableFilter) {
                      e.preventDefault();
                      setTableFilter('');
                    }
                  }}
                  placeholder={ui.consoleQuickFilterPlaceholder}
                  className="h-8 w-48 rounded-[6px] border border-black/[0.12] bg-[#FAFAFA] pl-8 pr-7 text-[13px] text-[#111113] placeholder:text-[#71717A] transition-colors focus:border-[#111113] focus:bg-white focus:outline-none sm:w-56"
                />
                {tableFilter && (
                  <button
                    type="button"
                    onClick={() => setTableFilter('')}
                    aria-label="Clear filter"
                    className="absolute right-2 text-[#71717A] hover:text-[#111113]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="no-print flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowManhattan((prev) => !prev)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-[6px] border px-2.5 text-[13px] transition-colors ${
                    showManhattan
                      ? 'border-black/[0.15] bg-[#F7F7F8] font-medium text-[#111113]'
                      : 'border-transparent text-[#52525B] hover:bg-[#F7F7F8] hover:text-[#111113]'
                  }`}
                >
                  <Activity className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span className="hidden sm:inline">{ui.consoleToggleManhattan}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyTsv}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-[6px] px-2.5 text-[13px] transition-colors ${
                    copiedKey === 'tsv'
                      ? 'bg-[#111113] font-medium text-white'
                      : 'text-[#52525B] hover:bg-[#F7F7F8] hover:text-[#111113]'
                  }`}
                >
                  {copiedKey === 'tsv' && <Check className="h-3.5 w-3.5" strokeWidth={2.1} />}
                  <span>{ui.consoleCopyTsv}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-8 rounded-[6px] px-2.5 text-[13px] text-[#52525B] transition-colors hover:bg-[#F7F7F8] hover:text-[#111113]"
                >
                  {ui.consolePrint}
                </button>
              </div>
            </div>

            {/* Streamlined 6-Column Table — Spacious 14px Typography, Sticky Desktop Header */}
            <div className="overflow-x-auto border-t border-black/[0.14] lg:overflow-x-visible print:overflow-visible">
              <table className="w-full min-w-[660px] table-fixed border-collapse text-[14px] lg:min-w-0 print:min-w-0">
                <colgroup>
                  <col className="w-[38px]" />
                  <col className="w-[21%]" />
                  <col className="w-[22%]" />
                  <col className="w-[18%]" />
                  <col className="w-[21%]" />
                  <col className="w-[114px] print:hidden" />
                </colgroup>
                <thead>
                  <tr className="text-left text-[12.5px] font-medium text-[#52525B]">
                    <th className="bg-white py-2.5 pl-2.5 font-medium shadow-[inset_0_-1px_0_rgba(0,0,0,0.1)] lg:sticky lg:top-0 lg:z-10 print:static print:shadow-none">#</th>
                    <th className="bg-white py-2.5 pr-4 font-medium shadow-[inset_0_-1px_0_rgba(0,0,0,0.1)] lg:sticky lg:top-0 lg:z-10 print:static print:shadow-none">
                      <button
                        type="button"
                        onClick={() => handleToggleSort('pos')}
                        className="inline-flex items-center gap-1 transition-colors hover:text-[#111113]"
                      >
                        <span>{ui.consoleColRsidGene}</span>
                        {sortKey === 'pos' &&
                          (sortDir > 0 ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          ))}
                      </button>
                    </th>
                    <th className="whitespace-nowrap bg-white py-2.5 pr-3 font-medium shadow-[inset_0_-1px_0_rgba(0,0,0,0.1)] lg:sticky lg:top-0 lg:z-10 print:static print:shadow-none">{ui.consoleColTraitAllele}</th>
                    <th className="bg-white py-2.5 pr-4 text-left font-medium shadow-[inset_0_-1px_0_rgba(0,0,0,0.1)] lg:sticky lg:top-0 lg:z-10 print:static print:shadow-none">
                      <button
                        type="button"
                        onClick={() => handleToggleSort('p')}
                        className="inline-flex items-center gap-1 transition-colors hover:text-[#111113]"
                      >
                        <span>
                          P · −log<sub>10</sub>
                        </span>
                        {sortKey === 'p' &&
                          (sortDir > 0 ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          ))}
                      </button>
                    </th>
                    <th className="bg-white py-2.5 pr-4 text-left font-medium shadow-[inset_0_-1px_0_rgba(0,0,0,0.1)] lg:sticky lg:top-0 lg:z-10 print:static print:shadow-none">
                      <button
                        type="button"
                        onClick={() => handleToggleSort('or')}
                        className="inline-flex items-center gap-1 transition-colors hover:text-[#111113]"
                      >
                        <span>OR · 95% CI</span>
                        {sortKey === 'or' &&
                          (sortDir > 0 ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          ))}
                      </button>
                    </th>
                    <th className="bg-white py-2.5 pr-2 text-right font-medium shadow-[inset_0_-1px_0_rgba(0,0,0,0.1)] lg:sticky lg:top-0 lg:z-10 print:hidden print:static print:shadow-none">
                      <div className="inline-flex items-center gap-2">
                        <span className="inline-block min-w-[70px] text-center">
                          {ui.consoleColReport}
                        </span>
                        <span className="inline-block w-4 shrink-0" aria-hidden="true" />
                      </div>
                    </th>
                  </tr>
                </thead>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.tbody
                    key={`${selectedCancerId}|${activeQueryText}|${sigFilter}|${dirFilter}|${tableFilter}|${sortKey}|${sortDir}`}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.12, ease: EASINGS.smoothOut }}
                  >
                    {visibleRows.length === 0 && misses.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-[14px] text-[#71717A]">
                          <p>{hasActiveSignalFilters ? ui.consoleFilteredEmpty : ui.consoleNoHits}</p>
                          {hasActiveSignalFilters && (
                            <button
                              type="button"
                              onClick={resetFilters}
                              className="mt-3 rounded-[6px] border border-black/[0.15] bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#111113] hover:border-[#111113]"
                            >
                              {ui.consoleResetFilters}
                            </button>
                          )}
                        </td>
                      </tr>
                    ) : (
                      visibleRows.map((r, idx) => {
                        const isOpen = expandedRsid === r.locus.rsid;
                        const isHot = hoveredRsid === r.locus.rsid;
                        const inReport = reportRsids.has(r.locus.rsid.toLowerCase());
                        const isRisk = r.meta.effectOr >= 1;
                        const ev = r.meta.evidence;
                        const citationUrl = getCitationUrl(ev?.citation);

                        const ideoW = 88;
                        const cenX = r.meta.centromerePos * ideoW;
                        const armX = r.meta.armPosition * ideoW;

                        const pW = 60;
                        const pFill = r.parsedP ? Math.min(r.parsedP.negLog10 / 25, 1) * pW : 0;
                        const pThr = (7.3 / 25) * pW;

                        const fW = 72;
                        const lo = Math.log(0.65);
                        const hi = Math.log(3.5);
                        const mapOr = (v: number) =>
                          Math.max(2, Math.min(fW - 2, ((Math.log(v) - lo) / (hi - lo)) * fW));

                        return (
                          <Fragment key={r.locus.rsid}>
                            <motion.tr
                              tabIndex={0}
                              aria-expanded={isOpen}
                              initial={
                                reduced
                                  ? { opacity: 0 }
                                  : { opacity: 0, y: 8, filter: 'blur(2px)' }
                              }
                              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                              transition={{
                                duration: 0.22,
                                delay: Math.min(idx, 10) * 0.018,
                                ease: EASINGS.smoothOut,
                              }}
                              onMouseEnter={() => setHoveredRsid(r.locus.rsid)}
                              onMouseLeave={() => setHoveredRsid(null)}
                              onClick={() => setExpandedRsid(isOpen ? null : r.locus.rsid)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setExpandedRsid(isOpen ? null : r.locus.rsid);
                                }
                              }}
                              className={`group cursor-pointer border-b border-black/[0.07] transition-colors duration-150 ${
                                isOpen || isHot ? 'bg-[#F2F4F8]/80' : 'hover:bg-[#F5F7FA]/80'
                              }`}
                            >
                              {/* # */}
                              <td className="relative py-3.5 pl-2.5 align-top font-mono text-[12px] text-[#71717A]">
                                <span
                                  aria-hidden="true"
                                  className={`absolute bottom-1.5 left-0 top-1.5 w-[2px] rounded-full transition-all duration-200 ${
                                    isOpen
                                      ? 'bg-[#111113] opacity-100'
                                      : isHot
                                        ? 'bg-[#111113]/55 opacity-100'
                                        : 'bg-transparent opacity-0'
                                  }`}
                                />
                                {String(idx + 1).padStart(2, '0')}
                              </td>

                              {/* rsID · Gene / Cytoband */}
                              <td className="whitespace-nowrap py-3.5 pr-4 align-top">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCopyText(r.locus.rsid);
                                  }}
                                  title={ui.consoleCopyRsidTitle}
                                  className="group/copy inline-flex items-center gap-1.5 border-b border-dotted border-transparent font-mono text-[14.5px] font-semibold tracking-[-0.01em] text-[#111113] transition-colors hover:border-black/35"
                                >
                                  <span>{r.locus.rsid}</span>
                                  {copiedKey === r.locus.rsid ? (
                                    <Check className="h-3 w-3 text-[#111113]" strokeWidth={2.2} />
                                  ) : (
                                    <Copy className="h-3 w-3 text-[#A1A1AA] opacity-0 transition-opacity duration-150 group-hover/copy:opacity-100 group-hover:opacity-60" strokeWidth={1.8} />
                                  )}
                                </button>
                                <div className="mt-0.5 flex items-center gap-2 text-[13px]">
                                  <span className="font-medium italic text-[#27272A]">{r.gene}</span>
                                  {(r.meta.cytoband || r.meta.chromosome) && (
                                    <span className="font-mono text-[12.5px] text-[#71717A]">
                                      {r.meta.cytoband || `chr${r.meta.chromosome}`}
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* Cancer Trait · Alleles */}
                              <td className="py-3.5 pr-4 align-top">
                                <div className="truncate text-[14px] font-medium text-[#111113]" title={getLocalizedCancerName(r.primaryCancer, lang)}>
                                  {getLocalizedCancerName(r.primaryCancer, lang)}
                                </div>
                                <div className="mt-0.5 font-mono text-[12.5px] text-[#52525B]">
                                  {ev ? (
                                    <>
                                      {ev.nonEffectAllele} ›{' '}
                                      <span
                                        className={`font-semibold underline decoration-1 underline-offset-[3px] ${
                                          isRisk ? 'text-[#C2362B]' : 'text-[#111113]'
                                        }`}
                                      >
                                        {ev.effectAllele}
                                      </span>
                                    </>
                                  ) : (
                                    <span>{r.referenceGenotype}</span>
                                  )}
                                </div>
                              </td>

                              {/* P-value */}
                              <td className="whitespace-nowrap py-3.5 pr-4 text-left align-top font-mono text-[13.5px] text-[#111113]">
                                {r.parsedP ? (
                                  <div className="inline-flex flex-col items-start gap-1.5">
                                    <span className="font-medium">
                                      {r.parsedP.isUpperBound ? '< ' : ''}
                                      {r.parsedP.mantissa.toFixed(1)}×10
                                      <sup className="ml-px text-[0.75em]">
                                        {String(r.parsedP.exp).replace('-', '−')}
                                      </sup>
                                    </span>
                                    <svg
                                      width={pW}
                                      height={8}
                                      aria-hidden="true"
                                      className="overflow-visible"
                                    >
                                      <line
                                        x1={0}
                                        x2={pW}
                                        y1={4}
                                        y2={4}
                                        stroke="rgba(17,17,19,0.16)"
                                      />
                                      <rect
                                        className="lc-grow"
                                        style={{ ['--i' as string]: Math.min(idx, 12) }}
                                        x={0}
                                        y={2.5}
                                        width={pFill}
                                        height={3}
                                        fill="#111113"
                                      />
                                      <line x1={pThr} x2={pThr} y1={0} y2={8} stroke="#111113" />
                                    </svg>
                                  </div>
                                ) : (
                                  <span className="text-[#D4D4D8]">—</span>
                                )}
                              </td>

                              {/* OR · 95% CI */}
                              <td className="whitespace-nowrap py-3.5 pr-4 text-left align-top font-mono">
                                {ev ? (
                                  <div className="inline-flex flex-col items-start gap-1">
                                    <div>
                                      <span
                                        className={`text-[14px] font-semibold ${
                                          isRisk ? 'text-[#C2362B]' : 'text-[#111113]'
                                        }`}
                                      >
                                        {r.meta.effectOr.toFixed(2)}
                                      </span>
                                      <span className="ml-1.5 text-[12.5px] text-[#52525B]">
                                        {ev.ci95}
                                      </span>
                                    </div>
                                    <svg
                                      width={fW}
                                      height={10}
                                      aria-hidden="true"
                                      className="overflow-visible"
                                    >
                                      <line
                                        x1={0}
                                        x2={fW}
                                        y1={5}
                                        y2={5}
                                        stroke="rgba(17,17,19,0.12)"
                                      />
                                      <line
                                        x1={mapOr(1)}
                                        x2={mapOr(1)}
                                        y1={0}
                                        y2={10}
                                        stroke="#71717A"
                                        strokeDasharray="1.5 2"
                                      />
                                      {r.ciRange && (
                                        <line
                                          className="lc-grow"
                                          style={{ ['--i' as string]: Math.min(idx, 12) }}
                                          x1={mapOr(r.ciRange[0])}
                                          x2={mapOr(r.ciRange[1])}
                                          y1={5}
                                          y2={5}
                                          stroke={isRisk ? '#C2362B' : '#111113'}
                                          strokeWidth={1.25}
                                        />
                                      )}
                                      <rect
                                        x={mapOr(r.meta.effectOr) - 2.5}
                                        y={2.5}
                                        width={5}
                                        height={5}
                                        fill={isRisk ? '#C2362B' : '#111113'}
                                      />
                                    </svg>
                                  </div>
                                ) : (
                                  <span className="text-[#D4D4D8]">—</span>
                                )}
                              </td>

                              {/* Report Toggle + Expand Chevron */}
                              <td className="whitespace-nowrap py-3.5 pr-2 text-right align-top print:hidden">
                                <div className="inline-flex items-center gap-2">
                                  <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.94 }}
                                    transition={SPRINGS.tactile}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onToggleReportRsid(r.locus.rsid);
                                    }}
                                    className={`inline-flex min-w-[70px] items-center justify-center rounded-[7px] border px-2 py-1 text-[12px] font-medium transition-colors duration-150 ${
                                      inReport
                                        ? 'border-[#111113] bg-[#111113] text-white shadow-[0_2px_6px_-2px_rgba(17,17,19,0.4)]'
                                        : 'border-black/[0.12] bg-white text-[#3F3F46] hover:border-[#111113] hover:text-[#111113]'
                                    }`}
                                  >
                                    {inReport ? ui.consoleReportAdded : ui.consoleReportAdd}
                                  </motion.button>
                                  <ChevronRight
                                    className={`h-4 w-4 text-[#71717A] transition-transform duration-200 ${
                                      isOpen ? 'rotate-90 text-[#111113]' : ''
                                    }`}
                                  />
                                </div>
                              </td>
                            </motion.tr>

                            {/* Expanded Structured Evidence Panel */}
                            <AnimatePresence initial={false}>
                              {isOpen && (
                                <tr className="border-b border-black/[0.08] bg-[#F7F7F8]">
                                  <td colSpan={6} className="p-0">
                                    <motion.div
                                      initial={{ opacity: 0, height: 0 }}
                                      animate={{ opacity: 1, height: 'auto' }}
                                      exit={{ opacity: 0, height: 0 }}
                                      transition={{ duration: 0.2, ease: EASINGS.smoothOut }}
                                      className="overflow-hidden"
                                    >
                                      <div className="grid grid-cols-1 gap-6 pb-5 pl-11 pr-5 pt-3 xl:grid-cols-12">
                                        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 xl:col-span-7">
                                          <div>
                                            <dt className="mb-1 text-[12px] font-medium text-[#71717A]">
                                              {ui.consoleDetailPosition}
                                            </dt>
                                            <dd className="flex items-center gap-2.5 font-mono text-[13px] text-[#111113]">
                                              {r.meta.hasVerifiedCytoband && (
                                                <svg
                                                  width={ideoW}
                                                  height={12}
                                                  aria-hidden="true"
                                                  className="shrink-0"
                                                >
                                                  <rect
                                                    x={0.5}
                                                    y={3}
                                                    width={Math.max(5, cenX - 1.5)}
                                                    height={6}
                                                    rx={3}
                                                    fill="none"
                                                    stroke="rgba(17,17,19,0.28)"
                                                  />
                                                  <rect
                                                    x={cenX + 1}
                                                    y={3}
                                                    width={Math.max(5, ideoW - cenX - 1.5)}
                                                    height={6}
                                                    rx={3}
                                                    fill="none"
                                                    stroke="rgba(17,17,19,0.28)"
                                                  />
                                                  <line
                                                    x1={armX}
                                                    x2={armX}
                                                    y1={0}
                                                    y2={12}
                                                    stroke={isRisk ? '#C2362B' : '#111113'}
                                                    strokeWidth={1.8}
                                                  />
                                                </svg>
                                              )}
                                              <span>
                                                {r.meta.cytoband ||
                                                  (r.meta.chromosome
                                                    ? `chr${r.meta.chromosome}`
                                                    : '—')}
                                              </span>
                                            </dd>
                                          </div>
                                          <div>
                                            <dt className="mb-1 text-[12px] font-medium text-[#71717A]">
                                              {ui.consoleDetailCohort}
                                            </dt>
                                            <dd className="text-[13.5px] text-[#111113]">
                                              {ev ? formatAncestryLabel(ev.ancestry, lang) : '—'}
                                            </dd>
                                          </div>
                                          <div>
                                            <dt className="mb-1 text-[12px] font-medium text-[#71717A]">
                                              {ui.consoleDetailCitation}
                                            </dt>
                                            <dd className="font-mono text-[13px] text-[#111113]">
                                              {ev?.citation ? (
                                                citationUrl ? (
                                                  <a
                                                    href={citationUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="underline decoration-black/30 underline-offset-2 hover:decoration-black"
                                                  >
                                                    {ev.citation}
                                                  </a>
                                                ) : (
                                                  ev.citation
                                                )
                                              ) : (
                                                '—'
                                              )}
                                            </dd>
                                          </div>
                                          <div>
                                            <dt className="mb-1 text-[12px] font-medium text-[#71717A]">
                                              {ui.consoleDetailRefGeno}
                                            </dt>
                                            <dd className="font-mono text-[13px] text-[#111113]">
                                              {r.referenceGenotype}
                                            </dd>
                                          </div>
                                          <div>
                                            <dt className="mb-1 text-[12px] font-medium text-[#71717A]">
                                              −log₁₀ P
                                            </dt>
                                            <dd className="font-mono text-[13px] text-[#111113]">
                                              {r.parsedP ? r.parsedP.negLog10.toFixed(2) : '—'}
                                            </dd>
                                          </div>
                                        </dl>

                                        <div className="border-black/[0.1] xl:col-span-5 xl:border-l xl:pl-5">
                                          <p className="mb-3.5 text-[13.5px] leading-[1.68] text-[#3F3F46]">
                                            {ev?.scopeNote ||
                                              ui.consoleDetailFallbackNote(
                                                r.locus.associations.length
                                              )}
                                          </p>
                                          <div className="flex flex-wrap gap-2">
                                            <button
                                              type="button"
                                              onClick={() => onSubmitSearch(r.locus.rsid)}
                                              className="rounded-[6px] border border-black/[0.16] bg-white px-3 py-1.5 text-[13px] font-medium text-[#111113] transition-colors hover:border-[#111113]"
                                            >
                                              {ui.consoleDetailMonograph}
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => onToggleReportRsid(r.locus.rsid)}
                                              className="rounded-[6px] border border-black/[0.16] bg-white px-3 py-1.5 text-[13px] font-medium text-[#111113] transition-colors hover:border-[#111113]"
                                            >
                                              {inReport
                                                ? ui.consoleDetailRemoveA4
                                                : ui.consoleDetailAddA4}
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleCopyText(r.locus.rsid)}
                                              className={`inline-flex items-center gap-1.5 rounded-[6px] border px-3 py-1.5 text-[13px] font-medium transition-colors ${
                                                copiedKey === r.locus.rsid
                                                  ? 'border-[#111113] bg-[#111113] text-white'
                                                  : 'border-black/[0.16] bg-white text-[#111113] hover:border-[#111113]'
                                              }`}
                                            >
                                              {copiedKey === r.locus.rsid && (
                                                <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                                              )}
                                              <span>{ui.consoleDetailCopyRsid}</span>
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    </motion.div>
                                  </td>
                                </tr>
                              )}
                            </AnimatePresence>
                          </Fragment>
                        );
                      })
                    )}

                    {misses.map((m) => (
                      <tr
                        key={m}
                        className="border-b border-dashed border-black/[0.12] text-[#71717A]"
                      >
                        <td className="py-3.5 pl-2.5 font-mono text-[12px] text-[#A1A1AA]">—</td>
                        <td className="py-3.5 pr-4">
                          <span className="font-mono text-[14px] line-through decoration-black/25">
                            {m}
                          </span>
                          <span className="mt-0.5 block text-[12.5px]">
                            {ui.consoleUnindexedTitle}
                          </span>
                        </td>
                        <td colSpan={4} className="py-3.5 text-[13.5px]">
                          {ui.consoleUnindexedBody}
                        </td>
                      </tr>
                    ))}
                  </motion.tbody>
                </AnimatePresence>
              </table>
            </div>

            {/* Expand / Collapse toggle when > 25 rows */}
            {sortedRows.length > DEFAULT_VISIBLE_ROWS && (
              <div className="no-print mt-3.5 flex justify-start border-b border-black/[0.08] pb-3.5">
                <button
                  type="button"
                  onClick={() => setShowAllRows((prev) => !prev)}
                  className="rounded-[6px] border border-black/[0.16] bg-white px-3.5 py-1.5 font-mono text-[13px] font-medium text-[#111113] transition-colors hover:border-[#111113] hover:bg-[#F7F7F8]"
                >
                  {showAllRows
                    ? ui.consoleCollapseRows
                    : ui.consoleExpandAllRows(sortedRows.length)}
                </button>
              </div>
            )}

            {/* Legend + Integrated Compact Status Footer */}
            <footer
              role="status"
              className="no-print mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-black/[0.08] pt-3.5 text-[12.5px] text-[#52525B]"
            >
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                <span className="inline-flex items-center gap-2">
                  <i className="h-[9px] w-[9px] rounded-[2px] bg-[#C2362B]" />
                  {ui.consoleLegendRisk}
                </span>
                <span className="inline-flex items-center gap-2">
                  <i className="h-[9px] w-[9px] rounded-[2px] bg-[#111113]" />
                  {ui.consoleLegendProtective}
                </span>
                <span className="inline-flex items-center gap-2">
                  <i className="w-3.5 border-t border-dashed border-[#111113]" />
                  {ui.consoleLegendGw}
                </span>
              </div>

              <div className="flex items-center gap-4 font-mono text-[12px] text-[#71717A]">
                <span className="text-[#111113]">{statusMsg ?? ui.consoleStatusReady}</span>
                <span>
                  {ui.consoleStatusQuery} {searchMs} ms
                </span>
                <span>GRCh38</span>
              </div>
            </footer>
          </section>
        </div>
        </div>
      </div>
    </main>
  );
}
