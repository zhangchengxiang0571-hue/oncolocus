import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react';
import type { UIStrings } from '../i18n/ui';
import { getLocalizedCancerName, type LocaleCode } from '../i18n/locales';
import type { CancerEntry, KnowledgeBase, LocusEntry } from '../types/knowledge';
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

const DEFAULT_SAMPLE_RSIDS = [
  'rs1805007',
  'rs36600',
  'rs78378222',
  'rs4488809',
  'rs10069690',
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
  onOpenProofingStudio,
}: HeroSearchStageProps) {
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

  const [sortKey, setSortKey] = useState<SortKey>('p');
  const [sortDir, setSortDir] = useState<1 | -1>(1);
  const [showAllRows, setShowAllRows] = useState(false);
  const [expandedRsid, setExpandedRsid] = useState<string | null>(null);
  const [hoveredRsid, setHoveredRsid] = useState<string | null>(null);
  const [drawnKey, setDrawnKey] = useState(1);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [searchMs, setSearchMs] = useState<string>('0.8');

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLOListElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const statusTimerRef = useRef<number | null>(null);

  const say = useCallback((msg: string) => {
    setStatusMsg(msg);
    if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMsg(null);
    }, 2600);
  }, []);

  // Reset pagination & expanded row when cancer tab changes
  useEffect(() => {
    setShowAllRows(false);
    setExpandedRsid(null);
  }, [selectedCancerId]);

  // Parse editor lines for gutter validation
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

  // Execute local lookup against kb.loci & CURATED_LOCUS_META (no silent truncation)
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

  // Sort rows with missing values always placed last
  const sortedRows = useMemo(() => {
    const copy = [...rows];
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
  }, [rows, sortKey, sortDir]);

  const visibleRows = useMemo(
    () => (showAllRows ? sortedRows : sortedRows.slice(0, DEFAULT_VISIBLE_ROWS)),
    [sortedRows, showAllRows]
  );

  const leadRow = useMemo(() => {
    const withP = rows.filter((r) => r.parsedP !== null);
    if (withP.length === 0) return rows[0] ?? null;
    return withP.sort((a, b) => (b.parsedP?.negLog10 ?? 0) - (a.parsedP?.negLog10 ?? 0))[0];
  }, [rows]);

  const genomeWideCount = useMemo(
    () => rows.filter((r) => (r.parsedP?.negLog10 ?? 0) >= 7.3).length,
    [rows]
  );

  const inReportCount = useMemo(
    () => rows.filter((r) => reportRsids.has(r.locus.rsid.toLowerCase())).length,
    [rows, reportRsids]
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

    // If user typed a single cancer or gene keyword (no rsIDs), route to full SearchResults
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

  const handleCopyText = (text: string, label?: string) => {
    void navigator.clipboard?.writeText(text);
    say(`${ui.consoleStatusCopied} ${label ?? text}`);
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
    handleCopyText([header, ...body].join('\n'), `${sortedRows.length} TSV`);
  };

  const handleToggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 1 ? -1 : 1));
    } else {
      setSortKey(key);
      setSortDir(1);
    }
  };

  // Micro-Manhattan geometry (computed from full rows)
  const manhattanLayout = useMemo(() => {
    const W = 1200;
    const H = 96;
    const base = 74;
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

    const maxNegLog = Math.max(20, ...rows.map((r) => r.parsedP?.negLog10 ?? 0), 18);
    const yFor = (val: number) => base - (Math.min(val, maxNegLog) / maxNegLog) * (base - top);

    return { W, H, base, offsets, yFor, gwY: yFor(7.3) };
  }, [rows]);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    };
  }, []);

  return (
    <main className="locus-console-scope relative mx-auto min-h-screen w-full max-w-[1440px] px-5 pb-16 pt-20 sm:px-7 sm:pt-24">
      {/* 1. Asymmetric Editorial Intro */}
      <section className="grid grid-cols-1 gap-y-6 border-b border-black/[0.09] pb-9 pt-6 lg:grid-cols-12 lg:gap-x-7">
        <div className="lg:col-span-7">
          <h1 className="text-balance text-[34px] font-semibold leading-[1.06] tracking-[-0.03em] text-[#111113] sm:text-[42px]">
            {ui.homeTitle}
          </h1>
          <p className="mt-3.5 max-w-[50ch] text-pretty text-[14px] leading-[1.6] text-[#4E4F55]">
            {ui.homeSubtitle}
          </p>
        </div>

        <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-1.5 self-end text-[12px] lg:col-span-4 lg:col-start-9">
          <dt className="text-[#6E6F76]">{ui.consoleMetaLoci}</dt>
          <dd className="text-right font-mono text-[11.5px] tabular-nums text-[#111113]">
            {kb.meta.totalUniqueRsids.toLocaleString()} rsIDs
          </dd>
          <dt className="text-[#6E6F76]">{ui.consoleMetaAssocs}</dt>
          <dd className="text-right font-mono text-[11.5px] tabular-nums text-[#111113]">
            {kb.meta.totalAssociations.toLocaleString()}
          </dd>
          <dt className="text-[#6E6F76]">{ui.consoleMetaCancers}</dt>
          <dd className="text-right font-mono text-[11.5px] tabular-nums text-[#111113]">
            {kb.meta.totalCancers}
          </dd>
          <dt className="text-[#6E6F76]">{ui.consoleMetaRef}</dt>
          <dd className="text-right font-mono text-[11.5px] text-[#111113]">
            GRCh38 · {kb.meta.version}
          </dd>
        </dl>
      </section>

      {/* 2. Dual-Pane Input Zone */}
      <section className="grid grid-cols-1 border-b border-black/[0.09] lg:grid-cols-12 lg:gap-x-7">
        {/* Left Pane: File Import */}
        <div className="border-b border-black/[0.09] py-7 lg:col-span-5 lg:border-b-0 lg:border-r lg:pr-7">
          <div className="mb-3.5 flex items-baseline justify-between">
            <h2 className="text-[13px] font-semibold tracking-[-0.005em] text-[#111113]">
              {ui.consoleFileTitle}
            </h2>
            <span className="font-mono text-[11px] text-[#6E6F76]">≤ 200 MB</span>
          </div>

          <label
            className={`lc-drop block w-full ${isDragOver ? 'is-over' : ''}`}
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
              className="lc-ico absolute left-[22px] top-[22px] text-[#6E6F76] transition-all duration-500"
              width="18"
              height="18"
              viewBox="0 0 18 18"
              aria-hidden="true"
            >
              <path
                d="M9 12V2.5M5.5 6 9 2.5 12.5 6M2.5 11v4.5h13V11"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.1"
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
            <span className="text-[15px] font-medium tracking-[-0.01em] text-[#111113]">
              {isDragOver ? (
                ui.consoleDropRelease
              ) : (
                <>
                  {ui.consoleDropPrefix}{' '}
                  <u className="decoration-black/20 underline-offset-4">{ui.consoleDropBrowse}</u>
                </>
              )}
            </span>
            <span className="text-[12px] text-[#6E6F76]">{ui.consoleDropSub}</span>
          </label>

          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
            {['Excel .xlsx', 'VCF 4.2', '23andMe', 'TSV / CSV'].map((fmt) => (
              <span
                key={fmt}
                className="rounded-[2px] border border-black/[0.09] px-1.5 py-1 font-mono text-[10.5px] leading-none text-[#4E4F55]"
              >
                {fmt}
              </span>
            ))}
            {batchSummary && (
              <button
                type="button"
                onClick={onOpenProofingStudio}
                className="ml-auto font-mono text-[11px] text-[#111113] underline decoration-black/25 underline-offset-4 hover:decoration-black"
              >
                {ui.consoleOpenA4Studio(batchSummary.matchedCount)}
              </button>
            )}
          </div>

          {fileState && (
            <div className="mt-4 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-t border-black/[0.09] pt-3 text-[12px]">
              <span className="truncate font-mono text-[#111113]">{fileState.name}</span>
              <span className="font-mono text-[11px] text-[#6E6F76]">{fileState.sizeLabel}</span>
              <span className="relative col-span-2 h-px overflow-hidden bg-black/[0.09]">
                <i
                  className="absolute inset-0 origin-left bg-[#111113] transition-transform duration-700"
                  style={{ transform: `scaleX(${fileState.progress})` }}
                />
              </span>
              <span className="col-span-2 text-[11.5px] text-[#6E6F76]">{fileState.detail}</span>
            </div>
          )}
        </div>

        {/* Right Pane: IDE Query Editor */}
        <div className="py-7 lg:col-span-7">
          <div className="mb-3.5 flex items-baseline justify-between">
            <h2 className="text-[13px] font-semibold tracking-[-0.005em] text-[#111113]">
              {ui.consoleEditorTitle}
            </h2>
            <span className="font-mono text-[11px] text-[#6E6F76]">{ui.consoleEditorHint}</span>
          </div>

          <div className="overflow-hidden rounded-[4px] border border-black/[0.18] bg-white transition-colors focus-within:border-[#111113]">
            {/* Tab Bar */}
            <div className="flex h-[30px] items-stretch border-b border-black/[0.09] font-mono text-[11px] text-[#6E6F76]">
              <span className="relative flex items-center border-r border-black/[0.09] bg-white px-3 text-[#111113]">
                query.rsid
              </span>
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
                className="px-2.5 hover:text-[#111113]"
              >
                {ui.consoleEditorSample}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditorText('');
                  onChangeQuery('');
                }}
                className="px-2 hover:text-[#111113]"
              >
                {ui.consoleEditorClear}
              </button>
              <button
                type="button"
                onClick={onOpenCommandPalette}
                className="ml-auto flex items-center gap-2 px-3 hover:text-[#111113]"
              >
                <span>
                  Ln {cursorPos.ln}, Col {cursorPos.col}
                </span>
                <span className="hidden rounded-[2px] border border-black/[0.12] px-1 py-0.5 text-[10px] sm:inline">
                  ⌘K
                </span>
              </button>
            </div>

            {/* Gutter + Textarea */}
            <div className="grid h-[172px] grid-cols-[44px_1fr] overflow-hidden">
              <ol
                ref={gutterRef}
                aria-hidden="true"
                className="m-0 select-none overflow-hidden border-r border-black/[0.09] bg-[#FAFAF8] py-3 pr-2.5 text-right font-mono text-[12px] leading-[20px] text-[#6E6F76]"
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
                            ? 'font-medium text-[#111113]'
                            : st === 'ok'
                              ? 'text-[#4E4F55]'
                              : ''
                      }`}
                    >
                      {idx + 1}
                      {st === 'bad' && (
                        <span
                          aria-hidden="true"
                          className="absolute -right-[10px] bottom-1 top-1 w-px bg-[#C2362B]"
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
                placeholder="rs1805007"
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
                className="h-full w-full resize-none whitespace-pre border-0 bg-transparent px-3.5 py-3 font-mono text-[12.5px] leading-[20px] text-[#111113] caret-[#C2362B] outline-none placeholder:text-[#6E6F76]"
              />
            </div>

            {/* Editor Footer */}
            <div className="flex h-[44px] items-center gap-4 border-t border-black/[0.09] pl-3.5 pr-1.5 text-[12px] text-[#6E6F76]">
              <span>
                <b className="font-mono font-medium text-[#111113]">
                  {editorParse.validRsids.length}
                </b>{' '}
                {ui.consoleEditorValidUnit}
              </span>
              {editorParse.badLines > 0 && (
                <span className="text-[#C2362B]">
                  <b className="font-mono font-medium">{editorParse.badLines}</b>{' '}
                  {editorParse.hasKeyword
                    ? ui.consoleEditorKeywordHint
                    : ui.consoleEditorInvalidHint}
                </span>
              )}
              <button
                type="button"
                disabled={!editorText.trim()}
                onClick={handleRunLookup}
                className="ml-auto inline-flex h-[32px] items-center gap-2.5 rounded-[3px] bg-[#111113] pl-3.5 pr-2 text-[12.5px] font-medium text-[#FAFAF8] transition-colors hover:bg-[#2A2A2E] disabled:cursor-not-allowed disabled:bg-black/15 disabled:text-[#6E6F76]"
              >
                <span>{ui.consoleEditorLookupBtn}</span>
                <kbd className="rounded-[2px] border border-white/20 px-1.5 py-0.5 font-mono text-[10.5px] leading-none text-white/75">
                  ⌘ ↵
                </kbd>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Lead Signal Readout */}
      <section className="grid grid-cols-1 items-end gap-y-6 pt-10 lg:grid-cols-12 lg:gap-x-7">
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1 text-[12px] text-[#6E6F76]">
            <span>{ui.consoleLeadSignal}</span>
            {leadRow && (
              <>
                <span className="font-mono text-[#111113]">{leadRow.locus.rsid}</span>
                <em className="italic text-[#111113]">{leadRow.gene}</em>
                <span>
                  {getLocalizedCancerName(leadRow.primaryCancer, lang)}
                  {leadRow.meta.evidence ? ` · OR ${leadRow.meta.effectOr.toFixed(2)}` : ''}
                </span>
              </>
            )}
          </div>

          <div
            style={{ fontFamily: 'var(--font-sans)', fontVariantNumeric: 'tabular-nums' }}
            className="mt-1.5 flex items-start font-light leading-[0.9] tracking-[-0.04em] text-[#111113] text-[60px] sm:text-[84px] lg:text-[100px]"
          >
            {leadRow?.parsedP ? (
              <>
                <span className="mr-3 mt-3 text-[15px] font-medium italic tracking-normal text-[#6E6F76]">
                  P
                </span>
                <span>{leadRow.parsedP.mantissa.toFixed(1)}</span>
                <span className="mx-[0.06em] self-center text-[0.6em] font-extralight text-[#6E6F76]">
                  ×
                </span>
                <span>10</span>
                <sup className="ml-[0.04em] text-[0.46em] font-normal leading-none tracking-[-0.02em]">
                  {String(leadRow.parsedP.exp).replace('-', '−')}
                </sup>
              </>
            ) : leadRow ? (
              <span className="pt-3 text-[36px] font-normal tracking-[-0.02em] text-[#111113]">
                {leadRow.locus.rsid}
              </span>
            ) : (
              <span className="pt-3 text-[24px] font-normal tracking-normal text-[#6E6F76]">
                {ui.consoleNoHits}
              </span>
            )}
          </div>
        </div>

        <dl className="grid grid-cols-3 border-black/[0.09] lg:col-span-5 lg:col-start-8 lg:border-l">
          <div className="pb-1.5 lg:pl-5">
            <dt className="mb-2.5 text-[11.5px] text-[#6E6F76]">{ui.consoleKpiHitQuery}</dt>
            <dd className="text-[26px] font-normal leading-none tracking-[-0.025em] tabular-nums text-[#111113] sm:text-[30px]">
              {rows.length}
              <small className="ml-1 text-[13px] tracking-normal text-[#6E6F76]">
                / {requestedCount}
              </small>
            </dd>
          </div>
          <div className="border-l border-black/[0.09] pb-1.5 pl-4 lg:pl-5">
            <dt className="mb-2.5 text-[11.5px] text-[#6E6F76]">{ui.consoleKpiGenomeWide}</dt>
            <dd className="text-[26px] font-normal leading-none tracking-[-0.025em] tabular-nums text-[#111113] sm:text-[30px]">
              {genomeWideCount}
              <small className="ml-1 text-[13px] tracking-normal text-[#6E6F76]">
                {ui.consoleKpiLociUnit}
              </small>
            </dd>
          </div>
          <div className="border-l border-black/[0.09] pb-1.5 pl-4 lg:pl-5">
            <dt className="mb-2.5 text-[11.5px] text-[#6E6F76]">{ui.consoleKpiInReport}</dt>
            <dd className="text-[26px] font-normal leading-none tracking-[-0.025em] tabular-nums text-[#111113] sm:text-[30px]">
              {inReportCount}
              <small className="ml-1 text-[13px] tracking-normal text-[#6E6F76]">
                / {rows.length}
              </small>
            </dd>
          </div>
        </dl>
      </section>

      {/* 4. Micro-Manhattan Genome Strip */}
      <figure
        key={`manhattan-${drawnKey}`}
        className="lc-drawn mt-8 w-full overflow-hidden"
        aria-label={ui.consoleManhattanAria}
      >
        <svg
          viewBox={`0 0 ${manhattanLayout.W} ${manhattanLayout.H}`}
          className="block h-[96px] w-full overflow-visible"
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
                  opacity={idx % 2 ? 0.11 : 0.06}
                />
                {showLabel && (
                  <text
                    x={x + w / 2}
                    y={manhattanLayout.base + 16}
                    textAnchor="middle"
                    className="fill-[#6E6F76] font-mono text-[9.5px]"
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
            className="fill-[#6E6F76] font-mono text-[9.5px]"
          >
            5×10⁻⁸
          </text>

          {rows.map((r, idx) => {
            const chrOffset = manhattanLayout.offsets[r.meta.chromosome];
            if (!chrOffset) return null;
            const cx = chrOffset.x + r.meta.armPosition * chrOffset.w;
            const cy = manhattanLayout.yFor(r.parsedP?.negLog10 ?? 3.5);
            const isHot = hoveredRsid === r.locus.rsid;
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
                <line
                  className="lc-rise"
                  x1={cx}
                  x2={cx}
                  y1={manhattanLayout.base}
                  y2={cy}
                  stroke={strokeColor}
                  strokeWidth={isHot ? 1.5 : 1}
                />
                <rect
                  x={cx - 3}
                  y={cy - 3}
                  width={6}
                  height={6}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={1}
                />
                <text
                  x={cx + 8}
                  y={cy + 3.5}
                  className={`fill-[#111113] font-mono text-[10px] font-medium transition-opacity duration-200 ${
                    isHot ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  {r.locus.rsid} · {r.gene}
                </text>
              </g>
            );
          })}
        </svg>
      </figure>

      {/* 5. Hairline Cancer Filter Strip */}
      <div className="no-scrollbar mt-5 flex items-center gap-1 overflow-x-auto border-b border-black/[0.09] pb-px">
        <button
          type="button"
          onClick={() => onSelectCancerId('all')}
          className={`relative shrink-0 whitespace-nowrap px-3.5 py-2 text-[12px] transition-colors ${
            selectedCancerId === 'all'
              ? 'font-semibold text-[#111113]'
              : 'text-[#6E6F76] hover:text-[#111113]'
          }`}
        >
          {ui.workbenchAllFilter}
          {selectedCancerId === 'all' && (
            <span className="absolute inset-x-3 bottom-0 h-[1.5px] bg-[#111113]" />
          )}
        </button>
        {cancers.map((c) => {
          const active = selectedCancerId === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectCancerId(c.id)}
              className={`relative shrink-0 whitespace-nowrap px-3 py-2 text-[12px] transition-colors ${
                active ? 'font-semibold text-[#111113]' : 'text-[#6E6F76] hover:text-[#111113]'
              }`}
            >
              {getLocalizedCancerName(c, lang)}
              {active && <span className="absolute inset-x-2.5 bottom-0 h-[1.5px] bg-[#111113]" />}
            </button>
          );
        })}
      </div>

      {/* 6. Results Table */}
      <section key={`table-${drawnKey}`} className="lc-drawn mt-6 overflow-x-auto">
        <div className="flex items-baseline gap-4 pb-3">
          <h2 className="text-[13px] font-semibold text-[#111113]">{ui.consoleResultsTitle}</h2>
          <span className="font-mono text-[11px] text-[#6E6F76]">
            {ui.consoleResultsCount(sortedRows.length, misses.length)}
          </span>
          <div className="ml-auto flex gap-1">
            <button
              type="button"
              onClick={handleCopyTsv}
              className="rounded-[3px] px-2.5 py-1 text-[12px] text-[#4E4F55] transition-colors hover:bg-[#F3F3F0] hover:text-[#111113]"
            >
              {ui.consoleCopyTsv}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-[3px] px-2.5 py-1 text-[12px] text-[#4E4F55] transition-colors hover:bg-[#F3F3F0] hover:text-[#111113]"
            >
              {ui.consolePrint}
            </button>
          </div>
        </div>

        <table className="w-full min-w-[1060px] border-collapse text-[12.5px]">
          <thead>
            <tr className="border-b border-[#111113] text-left text-[11px] font-normal text-[#6E6F76]">
              <th className="w-8 pb-2.5 pl-2.5 font-normal" />
              <th className="pb-2.5 pr-3 font-normal">{ui.consoleColRsidTrait}</th>
              <th className="pb-2.5 pr-3 font-normal">{ui.consoleColGeneBand}</th>
              <th className="pb-2.5 pr-3 font-normal">
                <button
                  type="button"
                  onClick={() => handleToggleSort('pos')}
                  className="inline-flex items-center gap-1 hover:text-[#111113]"
                >
                  <span>{ui.consoleColPos}</span>
                  {sortKey === 'pos' &&
                    (sortDir > 0 ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    ))}
                </button>
              </th>
              <th className="pb-2.5 pr-3 font-normal">{ui.consoleColAlleles}</th>
              <th className="pb-2.5 pr-3 text-right font-normal">
                <button
                  type="button"
                  onClick={() => handleToggleSort('p')}
                  className="inline-flex items-center gap-1 hover:text-[#111113]"
                >
                  <span>
                    P · −log<sub>10</sub>
                  </span>
                  {sortKey === 'p' &&
                    (sortDir > 0 ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    ))}
                </button>
              </th>
              <th className="pb-2.5 pr-3 text-right font-normal">
                <button
                  type="button"
                  onClick={() => handleToggleSort('or')}
                  className="inline-flex items-center gap-1 hover:text-[#111113]"
                >
                  <span>OR · 95% CI</span>
                  {sortKey === 'or' &&
                    (sortDir > 0 ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    ))}
                </button>
              </th>
              <th className="w-24 pb-2.5 pr-2 text-right font-normal">{ui.consoleColReport}</th>
              <th className="w-7 pb-2.5" />
            </tr>
          </thead>

          <tbody>
            {visibleRows.map((r, idx) => {
              const isOpen = expandedRsid === r.locus.rsid;
              const isHot = hoveredRsid === r.locus.rsid;
              const inReport = reportRsids.has(r.locus.rsid.toLowerCase());
              const isRisk = r.meta.effectOr >= 1;
              const ev = r.meta.evidence;
              const citationUrl = getCitationUrl(ev?.citation);

              const ideoW = 64;
              const cenX = r.meta.centromerePos * ideoW;
              const armX = r.meta.armPosition * ideoW;

              const pW = 84;
              const pFill = r.parsedP ? Math.min(r.parsedP.negLog10 / 25, 1) * pW : 0;
              const pThr = (7.3 / 25) * pW;

              const fW = 104;
              const lo = Math.log(0.65);
              const hi = Math.log(3.5);
              const mapOr = (v: number) =>
                Math.max(2, Math.min(fW - 2, ((Math.log(v) - lo) / (hi - lo)) * fW));

              return (
                <Fragment key={r.locus.rsid}>
                  <tr
                    tabIndex={0}
                    aria-expanded={isOpen}
                    onMouseEnter={() => setHoveredRsid(r.locus.rsid)}
                    onMouseLeave={() => setHoveredRsid(null)}
                    onClick={() => setExpandedRsid(isOpen ? null : r.locus.rsid)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setExpandedRsid(isOpen ? null : r.locus.rsid);
                      }
                    }}
                    className={`cursor-pointer border-b border-black/[0.08] transition-colors ${
                      isOpen || isHot ? 'bg-[#F3F3F0]' : 'hover:bg-[#F3F3F0]'
                    }`}
                  >
                    <td className="py-3.5 pl-2.5 font-mono text-[10.5px] text-[#6E6F76]">
                      {String(idx + 1).padStart(2, '0')}
                    </td>

                    <td className="whitespace-nowrap py-3.5 pr-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyText(r.locus.rsid);
                        }}
                        title={ui.consoleCopyRsidTitle}
                        className="border-b border-dotted border-transparent font-mono text-[13px] font-medium tracking-[-0.01em] text-[#111113] hover:border-black/30"
                      >
                        {r.locus.rsid}
                      </button>
                      <span className="mt-0.5 block text-[11.5px] text-[#6E6F76]">
                        {getLocalizedCancerName(r.primaryCancer, lang)}
                      </span>
                    </td>

                    <td className="whitespace-nowrap py-3.5 pr-3">
                      <span className="text-[13px] font-medium italic text-[#111113]">{r.gene}</span>
                      <span className="mt-0.5 block font-mono text-[11px] text-[#6E6F76]">
                        {r.meta.cytoband || '—'}
                      </span>
                    </td>

                    <td className="whitespace-nowrap py-3.5 pr-3">
                      <div className="flex items-center gap-2.5">
                        {r.meta.hasVerifiedCytoband ? (
                          <svg width={ideoW} height={10} aria-hidden="true" className="shrink-0">
                            <rect
                              x={0.5}
                              y={2.5}
                              width={Math.max(4, cenX - 1.5)}
                              height={5}
                              rx={2.5}
                              fill="none"
                              stroke="rgba(17,17,19,0.22)"
                            />
                            <rect
                              x={cenX + 1}
                              y={2.5}
                              width={Math.max(4, ideoW - cenX - 1.5)}
                              height={5}
                              rx={2.5}
                              fill="none"
                              stroke="rgba(17,17,19,0.22)"
                            />
                            <line
                              x1={armX}
                              x2={armX}
                              y1={0}
                              y2={10}
                              stroke={isRisk ? '#C2362B' : '#111113'}
                              strokeWidth={1.5}
                            />
                          </svg>
                        ) : (
                          <span className="w-[64px] font-mono text-[11px] text-[#6E6F76]">—</span>
                        )}
                        <span className="font-mono text-[11.5px] text-[#4E4F55]">
                          {r.meta.chromosome ? `chr${r.meta.chromosome}` : '—'}
                        </span>
                      </div>
                    </td>

                    <td className="whitespace-nowrap py-3.5 pr-3 font-mono text-[12.5px] text-[#6E6F76]">
                      {ev ? (
                        <>
                          {ev.nonEffectAllele} ›{' '}
                          <span
                            className={`font-medium underline decoration-1 underline-offset-[3px] ${
                              isRisk ? 'text-[#C2362B]' : 'text-[#111113]'
                            }`}
                          >
                            {ev.effectAllele}
                          </span>
                        </>
                      ) : (
                        <span className="text-[#4E4F55]">{r.referenceGenotype}</span>
                      )}
                    </td>

                    <td className="whitespace-nowrap py-3.5 pr-3 text-right font-mono text-[12.5px]">
                      {r.parsedP ? (
                        <div className="inline-flex items-center gap-3">
                          <span>
                            {r.parsedP.isUpperBound ? '< ' : ''}
                            {r.parsedP.mantissa.toFixed(1)}×10
                            <sup className="ml-px text-[0.72em]">
                              {String(r.parsedP.exp).replace('-', '−')}
                            </sup>
                          </span>
                          <svg width={pW} height={9} aria-hidden="true" className="overflow-visible">
                            <line
                              x1={0}
                              x2={pW}
                              y1={4.5}
                              y2={4.5}
                              stroke="rgba(17,17,19,0.18)"
                            />
                            <rect
                              className="lc-grow"
                              style={{ ['--i' as string]: Math.min(idx, 12) }}
                              x={0}
                              y={3}
                              width={pFill}
                              height={3}
                              fill="#111113"
                            />
                            <line x1={pThr} x2={pThr} y1={0} y2={9} stroke="#111113" />
                          </svg>
                        </div>
                      ) : (
                        <span className="text-[#6E6F76]">—</span>
                      )}
                    </td>

                    <td className="whitespace-nowrap py-3.5 pr-3 text-right font-mono text-[12.5px]">
                      {ev ? (
                        <div className="inline-flex items-center gap-3">
                          <span>
                            {r.meta.effectOr.toFixed(2)}
                            <span className="ml-1.5 text-[11px] text-[#6E6F76]">{ev.ci95}</span>
                          </span>
                          <svg width={fW} height={11} aria-hidden="true" className="overflow-visible">
                            <line
                              x1={0}
                              x2={fW}
                              y1={5.5}
                              y2={5.5}
                              stroke="rgba(17,17,19,0.12)"
                            />
                            <line
                              x1={mapOr(1)}
                              x2={mapOr(1)}
                              y1={0}
                              y2={11}
                              stroke="#6E6F76"
                              strokeDasharray="1.5 2"
                            />
                            {r.ciRange && (
                              <line
                                className="lc-grow"
                                style={{ ['--i' as string]: Math.min(idx, 12) }}
                                x1={mapOr(r.ciRange[0])}
                                x2={mapOr(r.ciRange[1])}
                                y1={5.5}
                                y2={5.5}
                                stroke={isRisk ? '#C2362B' : '#111113'}
                                strokeWidth={1}
                              />
                            )}
                            <rect
                              x={mapOr(r.meta.effectOr) - 2.5}
                              y={3}
                              width={5}
                              height={5}
                              fill={isRisk ? '#C2362B' : '#111113'}
                            />
                          </svg>
                        </div>
                      ) : (
                        <span className="text-[#6E6F76]">—</span>
                      )}
                    </td>

                    <td className="whitespace-nowrap py-3.5 pr-2 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleReportRsid(r.locus.rsid);
                        }}
                        className={`rounded-[3px] border px-2 py-1 font-mono text-[11px] transition-colors ${
                          inReport
                            ? 'border-[#111113] bg-[#111113] text-[#FAFAF8]'
                            : 'border-black/[0.15] bg-white text-[#4E4F55] hover:border-[#111113] hover:text-[#111113]'
                        }`}
                      >
                        {inReport ? ui.consoleReportAdded : ui.consoleReportAdd}
                      </button>
                    </td>

                    <td className="py-3.5 pr-2 text-right text-[#6E6F76]">
                      <ChevronRight
                        className={`inline h-3.5 w-3.5 transition-transform duration-300 ${
                          isOpen ? 'rotate-90 text-[#111113]' : ''
                        }`}
                      />
                    </td>
                  </tr>

                  {isOpen && (
                    <tr className="border-b border-black/[0.08] bg-[#F3F3F0]">
                      <td colSpan={9} className="pb-5 pl-11 pr-4 pt-2">
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                          <dl className="grid grid-cols-2 gap-x-5 gap-y-3.5 sm:grid-cols-4 lg:col-span-7">
                            <div>
                              <dt className="mb-0.5 text-[11px] text-[#6E6F76]">
                                {ui.consoleDetailCohort}
                              </dt>
                              <dd className="text-[12.5px] text-[#111113]">
                                {ev ? formatAncestryLabel(ev.ancestry, lang) : '—'}
                              </dd>
                            </div>
                            <div>
                              <dt className="mb-0.5 text-[11px] text-[#6E6F76]">
                                {ui.consoleDetailCitation}
                              </dt>
                              <dd className="font-mono text-[12px] text-[#111113]">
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
                              <dt className="mb-0.5 text-[11px] text-[#6E6F76]">
                                {ui.consoleDetailRefGeno}
                              </dt>
                              <dd className="font-mono text-[12px] text-[#111113]">
                                {r.referenceGenotype}
                              </dd>
                            </div>
                            <div>
                              <dt className="mb-0.5 text-[11px] text-[#6E6F76]">−log₁₀ P</dt>
                              <dd className="font-mono text-[12px] text-[#111113]">
                                {r.parsedP ? r.parsedP.negLog10.toFixed(2) : '—'}
                              </dd>
                            </div>
                          </dl>

                          <div className="border-black/[0.15] lg:col-span-5 lg:border-l lg:pl-5">
                            <p className="mb-3 max-w-[52ch] text-[12.5px] leading-[1.6] text-[#4E4F55]">
                              {ev?.scopeNote ||
                                ui.consoleDetailFallbackNote(r.locus.associations.length)}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => onSubmitSearch(r.locus.rsid)}
                                className="rounded-[3px] border border-black/[0.2] bg-white px-2.5 py-1 text-[12px] text-[#111113] transition-colors hover:border-[#111113]"
                              >
                                {ui.consoleDetailMonograph}
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleReportRsid(r.locus.rsid)}
                                className="rounded-[3px] border border-black/[0.2] bg-white px-2.5 py-1 text-[12px] text-[#111113] transition-colors hover:border-[#111113]"
                              >
                                {inReport ? ui.consoleDetailRemoveA4 : ui.consoleDetailAddA4}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCopyText(r.locus.rsid)}
                                className="rounded-[3px] border border-black/[0.2] bg-white px-2.5 py-1 text-[12px] text-[#111113] transition-colors hover:border-[#111113]"
                              >
                                {ui.consoleDetailCopyRsid}
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}

            {misses.map((m) => (
              <tr key={m} className="border-b border-dashed border-black/[0.12] text-[#6E6F76]">
                <td className="py-3 pl-2.5 font-mono text-[10.5px]">—</td>
                <td className="py-3 pr-3">
                  <span className="font-mono text-[13px] line-through decoration-black/25">{m}</span>
                  <span className="mt-0.5 block text-[11.5px]">{ui.consoleUnindexedTitle}</span>
                </td>
                <td colSpan={7} className="py-3 text-[12px]">
                  {ui.consoleUnindexedBody}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Expand / Collapse toggle when > 25 rows */}
        {sortedRows.length > DEFAULT_VISIBLE_ROWS && (
          <div className="mt-3 flex justify-start border-b border-black/[0.08] pb-3">
            <button
              type="button"
              onClick={() => setShowAllRows((prev) => !prev)}
              className="rounded-[3px] border border-black/[0.18] bg-white px-3 py-1.5 font-mono text-[11.5px] text-[#111113] transition-colors hover:border-[#111113] hover:bg-[#F3F3F0]"
            >
              {showAllRows
                ? ui.consoleCollapseRows
                : ui.consoleExpandAllRows(sortedRows.length)}
            </button>
          </div>
        )}

        {/* Legend */}
        <div className="mt-4 flex flex-wrap items-center gap-x-7 gap-y-2 pb-10 text-[11.5px] text-[#6E6F76]">
          <span className="inline-flex items-center gap-2">
            <i className="h-[9px] w-[9px] rounded-[1px] bg-[#C2362B]" />
            {ui.consoleLegendRisk}
          </span>
          <span className="inline-flex items-center gap-2">
            <i className="h-[9px] w-[9px] rounded-[1px] bg-[#111113]" />
            {ui.consoleLegendProtective}
          </span>
          <span className="inline-flex items-center gap-2">
            <i className="w-3.5 border-t border-dashed border-[#111113]" />
            {ui.consoleLegendGw}
          </span>
        </div>
      </section>

      {/* 7. Bottom IDE Status Bar */}
      <footer
        role="status"
        className="no-print -mx-5 mt-4 flex h-[32px] items-center gap-5 border-t border-black/[0.09] px-5 font-mono text-[11px] text-[#6E6F76] sm:-mx-7 sm:px-7"
      >
        <span className="text-[#111113]">{statusMsg ?? ui.consoleStatusReady}</span>
        <div className="ml-auto flex items-center gap-5">
          <span>
            {editorParse.lines.length} {ui.consoleStatusLines}
          </span>
          <span className="hidden sm:inline">
            {ui.consoleStatusQuery} {searchMs} ms
          </span>
          <span className="hidden sm:inline">UTF-8</span>
          <span>GRCh38</span>
        </div>
      </footer>
    </main>
  );
}
