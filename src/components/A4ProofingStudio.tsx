import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckSquare,
  Download,
  FileDown,
  FileSpreadsheet,
  FileText,
  Printer,
  Ruler,
  Square,
  Upload,
} from 'lucide-react';
import type { UIStrings } from '../i18n/ui';
import { getUIText } from '../i18n/localeDicts';
import { getLocalizedCancerName, LOCALE_LIST, type LocaleCode } from '../i18n/locales';
import type {
  KnowledgeBase,
  ParsedSheet,
  RiskLevel,
  SubjectInfo,
} from '../types/knowledge';
import { SPRINGS } from '../lib/motion';
import {
  buildSampleSheets,
  downloadExcelTemplate,
  exportMatchedDetailsCsv,
  exportMatchedDetailsExcel,
  matchImportedLoci,
  parsePastedLociText,
  parseUploadedWorkbook,
} from '../utils/excel';
import { BatchTraceAccordion } from './BatchTraceAccordion';
import { DelayedTooltip } from './DelayedTooltip';
import { DnaHelix } from '../ui/DnaHelix';
import { CropMarks, Eyebrow } from '../ui/Editorial';
import {
  assessStrandAlignment,
  getLocusVisualMeta,
} from '../utils/locusMetrics';
import { ReportDocument, type ReportVisibleSections } from './ReportDocument';
import {
  readAppendMethodsPref,
  subscribeAppendMethodsPref,
  writeAppendMethodsPref,
} from './pro/methodsData';

interface A4ProofingStudioProps {
  kb: KnowledgeBase;
  ui: UIStrings;
  lang?: LocaleCode;
  fileName: string | null;
  sheets: ParsedSheet[];
  selectedSheets: string[];
  subjectInfo: SubjectInfo;
  externalError?: string | null;
  onResetHome?: () => void;
  onClearExternalError?: () => void;
  onUpdateWorkbook: (
    fileName: string,
    sheets: ParsedSheet[],
    selectedSheets: string[]
  ) => void;
  onUpdateSelectedSheets: (selected: string[]) => void;
  onUpdateSubjectInfo: (info: SubjectInfo) => void;
}

type ZoomMode = 'fit' | '100' | 'spread';
type ExportStage = 'idle' | 'validating' | 'generating' | 'done';

const INPUT_MINIMAL =
  'mt-1 h-8 w-full rounded-[8px] border border-black/[0.08] bg-[#F7F7F8] px-2.5 py-1.5 text-[13px] text-[#0F1115] placeholder:text-[#71717A] transition-[border-color,background-color,box-shadow] duration-150 focus:border-[#111113]/50 focus:bg-white focus:ring-2 focus:ring-black/[0.06] focus:outline-none';

/**
 * v2.0 Light-Gray Dot-Grid A4 Clinical Proofing Studio:
 * - Left 300px frameless control rail (metadata, module toggles, registration hover linkage, export state machine)
 * - Right #F4F4F5 dot-grid lightbox with zoom ruler & pure #FFFFFF 210:297 A4 paper
 */
export function A4ProofingStudio({
  kb,
  ui,
  lang = 'zh',
  fileName,
  sheets,
  selectedSheets,
  subjectInfo,
  externalError,
  onResetHome,
  onClearExternalError,
  onUpdateWorkbook,
  onUpdateSelectedSheets,
  onUpdateSubjectInfo,
}: A4ProofingStudioProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewScrollRef = useRef<HTMLElement>(null);
  const exportTimerRef = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [parseError, setParseError] = useState<string | null>(null);
  const [onlyIncreased, setOnlyIncreased] = useState(false);
  const [uncheckedIds, setUncheckedIds] = useState<Set<string>>(() => new Set());

  const [zoomMode, setZoomMode] = useState<ZoomMode>('fit');
  const [fitScale, setFitScale] = useState(0.86);
  const [showMarginGuides, setShowMarginGuides] = useState(false);
  const [highlightedTarget, setHighlightedTarget] = useState<string | null>(null);
  const [exportStage, setExportStage] = useState<ExportStage>('idle');
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleSections, setVisibleSections] = useState<ReportVisibleSections>(() => ({
    cover: true,
    guide: true,
    summary: true,
    chapters: true,
    methodsAppendix: readAppendMethodsPref(),
  }));

  useEffect(
    () =>
      subscribeAppendMethodsPref((enabled) => {
        setVisibleSections((prev) =>
          prev.methodsAppendix === enabled ? prev : { ...prev, methodsAppendix: enabled }
        );
      }),
    []
  );

  useEffect(() => {
    setUncheckedIds(new Set());
  }, [fileName, sheets, selectedSheets]);

  useEffect(() => {
    return () => {
      if (exportTimerRef.current !== null) window.clearTimeout(exportTimerRef.current);
    };
  }, []);

  const isBuiltInSample = LOCALE_LIST.some(
    (l) => getUIText(l.code).sampleFileName === fileName
  );
  const pastedCountMatch = fileName?.match(
    /^(?:批量粘贴位点 \((\d+) 个 rsID\)|批量貼上位點 \((\d+) 個 rsID\)|Pasted Loci \((\d+) rsIDs\))$/
  );
  const displayFileName = isBuiltInSample
    ? ui.sampleFileName
    : pastedCountMatch
      ? ui.multiRsidFileName(Number(pastedCountMatch[1] || pastedCountMatch[2] || pastedCountMatch[3]))
      : fileName;

  const riskLabels: Record<RiskLevel, string> = useMemo(
    () => ({
      increased: ui.riskIncreased,
      decreased: ui.riskDecreased,
      normal: ui.riskNormal,
      unannotated: ui.riskUnannotated,
    }),
    [ui]
  );

  const matchResult = useMemo(() => {
    if (sheets.length === 0 || selectedSheets.length === 0) return null;
    return matchImportedLoci(sheets, selectedSheets, kb, riskLabels);
  }, [sheets, selectedSheets, kb, riskLabels]);

  const filteredResult = useMemo(() => {
    if (!matchResult) return null;
    const visibleCancers = onlyIncreased
      ? matchResult.matchedCancers.filter((g) => g.increasedCount > 0)
      : matchResult.matchedCancers;
    return {
      ...matchResult,
      matchedCancers: visibleCancers,
      matchedUniqueRsids: new Set(
        visibleCancers.flatMap((g) => g.loci.map((l) => l.rsid.toLowerCase()))
      ).size,
    };
  }, [matchResult, onlyIncreased]);

  const reportResult = useMemo(() => {
    if (!filteredResult) return null;
    const checkedCancers = filteredResult.matchedCancers.filter(
      (g) => !uncheckedIds.has(g.cancer.id)
    );
    return {
      ...filteredResult,
      matchedCancers: checkedCancers,
      matchedUniqueRsids: new Set(
        checkedCancers.flatMap((g) => g.loci.map((l) => l.rsid.toLowerCase()))
      ).size,
    };
  }, [filteredResult, uncheckedIds]);

  const activeError = parseError || externalError;

  const handleFile = async (file: File) => {
    setParseError(null);
    onClearExternalError?.();
    try {
      const parsed = await parseUploadedWorkbook(file);
      const autoSelected = parsed
        .filter((s) => s.detectedRsidCount > 0)
        .map((s) => s.name);
      onUpdateWorkbook(
        file.name,
        parsed,
        autoSelected.length > 0 ? autoSelected : parsed.slice(0, 1).map((s) => s.name)
      );
    } catch (err) {
      setParseError(
        `${ui.parseErrorPrefix}${err instanceof Error ? err.message : String(err)}`
      );
    }
  };

  const handleLoadSample = () => {
    setParseError(null);
    const parsed: ParsedSheet[] = buildSampleSheets(kb, ui);
    const selected = parsed
      .filter((s) => s.detectedRsidCount > 0)
      .map((s) => s.name);
    onUpdateWorkbook(
      ui.sampleFileName,
      parsed,
      selected.length ? selected : parsed.slice(0, 1).map((s) => s.name)
    );
  };

  const pastedPreview = useMemo(() => {
    if (!pasteText.trim()) {
      return {
        count: 0,
        genotypeCount: 0,
        forwardCount: 0,
        palindromicCount: 0,
        reverseCount: 0,
        sheets: [] as ParsedSheet[],
      };
    }
    const parsed = parsePastedLociText(pasteText, ui.pastePanelSheetName);
    const rows = parsed[0]?.rows ?? [];
    let forwardCount = 0;
    let palindromicCount = 0;
    let reverseCount = 0;
    for (const r of rows) {
      if (!r.sampleGenotype) continue;
      const locus = kb.loci[r.rsid.toLowerCase()];
      const primaryAssoc = locus?.associations[0];
      const ev = primaryAssoc ? getLocusVisualMeta(r.rsid, primaryAssoc.cancerId).evidence : null;
      const st = assessStrandAlignment(
        r.sampleGenotype,
        primaryAssoc?.referenceGenotype,
        ev?.effectAllele,
        ev?.nonEffectAllele
      );
      if (st === 'forward_match') forwardCount++;
      else if (st === 'palindromic') palindromicCount++;
      else if (st === 'reverse_complement') reverseCount++;
    }
    return {
      count: rows.length,
      genotypeCount: rows.filter((r) => Boolean(r.sampleGenotype)).length,
      forwardCount,
      palindromicCount,
      reverseCount,
      sheets: parsed,
    };
  }, [pasteText, lang, kb]);

  const handleSubmitPaste = () => {
    if (pastedPreview.count === 0) return;
    setParseError(null);
    onClearExternalError?.();
    const sheetName = pastedPreview.sheets[0].name;
    onUpdateWorkbook(ui.multiRsidFileName(pastedPreview.count), pastedPreview.sheets, [sheetName]);
  };

  const toggleSheet = (name: string) => {
    if (selectedSheets.includes(name)) {
      onUpdateSelectedSheets(selectedSheets.filter((s) => s !== name));
    } else {
      onUpdateSelectedSheets([...selectedSheets, name]);
    }
  };

  const toggleCancerCheck = (cancerId: string) => {
    setUncheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(cancerId)) next.delete(cancerId);
      else next.add(cancerId);
      return next;
    });
  };

  const visibleCancers = filteredResult?.matchedCancers ?? [];
  const checkedVisibleCount = reportResult?.matchedCancers.length ?? 0;
  const allVisibleChecked =
    visibleCancers.length > 0 && checkedVisibleCount === visibleCancers.length;

  const toggleAllVisibleCancers = () => {
    setUncheckedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleChecked) {
        visibleCancers.forEach((g) => next.add(g.cancer.id));
      } else {
        visibleCancers.forEach((g) => next.delete(g.cancer.id));
      }
      return next;
    });
  };

  const handleExportPdf = () => {
    if (exportStage !== 'idle') return;
    if (exportTimerRef.current !== null) window.clearTimeout(exportTimerRef.current);
    setExportStage('validating');
    exportTimerRef.current = window.setTimeout(() => {
      setExportStage('generating');
      exportTimerRef.current = window.setTimeout(() => {
        window.print();
        setExportStage('done');
        exportTimerRef.current = window.setTimeout(() => {
          setExportStage('idle');
        }, 2200);
      }, 240);
    }, 200);
  };

  const scrollToTarget = (domId: string, highlightKey: string) => {
    setHighlightedTarget(highlightKey);
    document.getElementById(domId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const hiddenInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept=".xlsx,.xls,.csv"
      className="hidden"
      onChange={(e) => {
        const f = e.target.files?.[0];
        if (f) void handleFile(f);
        e.target.value = '';
      }}
    />
  );

  const totalPagesEstimate =
    (visibleSections.cover ? 1 : 0) +
    (visibleSections.guide ? 1 : 0) +
    (visibleSections.summary ? 1 : 0) +
    (visibleSections.chapters ? checkedVisibleCount : 0) +
    (visibleSections.methodsAppendix ? 1 : 0);

  useEffect(() => {
    setCurrentPage(1);
    const rootEl = previewScrollRef.current;
    if (!rootEl || typeof IntersectionObserver === 'undefined') return;
    const nodes = Array.from(
      rootEl.querySelectorAll<HTMLElement>(
        '#proofing-sec-cover, #proofing-sec-guide, #proofing-sec-summary, [id^="report-cancer-"], #proofing-sec-methods'
      )
    );
    if (nodes.length === 0) return;

    const useContainerRoot = rootEl.scrollHeight > rootEl.clientHeight + 4;
    const observer = new IntersectionObserver(
      (entries) => {
        let bestIdx = -1;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= bestRatio) {
            const idx = nodes.indexOf(entry.target as HTMLElement);
            if (idx >= 0) {
              bestRatio = entry.intersectionRatio;
              bestIdx = idx;
            }
          }
        }
        if (bestIdx >= 0) {
          setCurrentPage(bestIdx + 1);
        }
      },
      {
        root: useContainerRoot ? rootEl : null,
        rootMargin: '-15% 0px -55% 0px',
        threshold: [0.05, 0.25, 0.5],
      }
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [reportResult, visibleSections, zoomMode]);

  useEffect(() => {
    const el = previewScrollRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const update = () => {
      const available = el.clientWidth - 96;
      if (available > 0) {
        setFitScale(Math.min(0.92, Math.max(0.45, Number((available / 794).toFixed(3)))));
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fileName]);

  const highRiskCount = useMemo(
    () =>
      matchResult?.matchedCancers.reduce((sum, g) => sum + g.increasedCount, 0) ?? 0,
    [matchResult]
  );

  // Empty state before any workbook or loci are collected
  const formatSheetTabName = (name: string): string => {
    if (name === '示例 · 完整位点表' || name === 'Sample · Full') return ui.sampleSheetFull;
    if (name === '示例 · 仅 rsID' || name === 'Sample · rsID only') return ui.sampleSheetOnly;
    if (name === '说明' || name === 'Notes') return ui.sampleSheetNotes;
    return name;
  };

  if (!fileName) {
    return (
      <main className="mx-auto max-w-[960px] px-5 pb-20 pt-24 sm:px-8 sm:pt-28">
        {hiddenInput}

        {/* Editorial Swiss Masthead — aligned with CatalogView & ReportDocument */}
        <header className="rise-in pb-7 text-[#111113]">
          <Eyebrow index="STUDIO" className="mb-3">
            {ui.proofingPlateCaption}
          </Eyebrow>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="display-serif text-[34px] text-[#0B0C0E] sm:text-[46px]">
                {ui.batchTitle}
              </h1>
              <p className="mt-2.5 max-w-[56ch] text-[14.5px] leading-[1.65] text-[#52525B]">
                {ui.batchSubtitle}
              </p>
            </div>
            <div className="shrink-0 border-l border-black/[0.1] pl-4 font-jet text-[11.5px] text-[#71717A]">
              ISO 216 · A4
              <div className="mt-0.5 text-[#111113]">210 × 297 mm</div>
            </div>
          </div>
          <div className="folio-rule mt-6" />
        </header>

        {/* Dual Functional Intake Channels: File Import (Left) + Direct Paste (Right) */}
        <div className="mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
          {/* Left: File Import Workbench */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const dropped = e.dataTransfer.files?.[0];
              if (dropped) void handleFile(dropped);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`instrument-panel rise-in group flex cursor-pointer flex-col justify-between rounded-[12px] p-6 transition-[border-color,background-color,box-shadow,transform] duration-200 ${
              dragging
                ? '!border-[#111113] !bg-[#F4F4F5] shadow-[0_0_0_3px_rgba(17,17,19,0.08)]'
                : 'hover:border-black/[0.2] hover:shadow-[0_14px_32px_-20px_rgba(15,23,42,0.18)]'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#0F1115]">
                    {ui.uploadPromptTitle}
                  </p>
                  <p className="mt-1.5 text-[13px] leading-[1.6] text-[#6B7280]">
                    {ui.uploadPromptDesc}
                  </p>
                </div>
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/[0.08] bg-[#F7F7F8] text-[#0F1115] transition-colors group-hover:border-black/20">
                  <Upload className="h-4 w-4" strokeWidth={1.65} />
                </span>
              </div>

              <div
                className="mt-6 flex flex-wrap items-center gap-2.5"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-black-sheen inline-flex h-9 items-center gap-2 rounded-full px-5 text-[13px] font-medium"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{ui.uploadButton}</span>
                </button>
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/[0.10] bg-white px-4 text-[13px] font-medium text-[#0F1115] transition-colors hover:bg-[#F7F7F8]"
                >
                  <FileText className="h-3.5 w-3.5 text-[#52525B]" strokeWidth={1.65} />
                  <span>{ui.loadSampleData}</span>
                </button>
              </div>
            </div>

            <div
              className="mt-8 flex items-center justify-between border-t border-black/[0.06] pt-4"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => downloadExcelTemplate(lang)}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#52525B] transition-colors hover:text-[#0F1115]"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.65} />
                <span>{ui.downloadTemplate}</span>
              </button>
              <span className="font-data text-[11.5px] text-[#9CA3AF]">
                .xlsx · .xls · .csv
              </span>
            </div>
          </div>

          {/* Right: Direct Paste rsID / Genotype Input */}
          <div className="instrument-panel rise-in flex flex-col justify-between rounded-[12px] p-6" style={{ ['--i' as string]: 1 }}>
            <div className="flex flex-1 flex-col">
              <div className="flex items-baseline justify-between gap-3">
                <label
                  htmlFor="a4-direct-paste-input"
                  className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#0F1115]"
                >
                  {ui.pastePanelTitle}
                </label>
                <span
                  className={`font-data text-[12px] tabular-nums ${
                    pastedPreview.count > 0 ? 'font-medium text-[#0F1115]' : 'text-[#9CA3AF]'
                  }`}
                >
                  {pastedPreview.count > 0
                    ? ui.pastePanelCount(pastedPreview.count, pastedPreview.genotypeCount)
                    : ui.pastePanelIdleHint}
                </span>
              </div>

              <textarea
                id="a4-direct-paste-input"
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && pastedPreview.count > 0) {
                    e.preventDefault();
                    handleSubmitPaste();
                  }
                }}
                rows={5}
                spellCheck={false}
                placeholder={ui.pastePanelPlaceholder}
                className="mt-3 min-h-[124px] flex-1 resize-none rounded-[8px] border border-black/[0.08] bg-[#FAFAFA] px-3.5 py-2.5 font-data text-[13px] leading-[1.65] text-[#0F1115] placeholder:text-[#9CA3AF] transition-[border-color,background-color,box-shadow] duration-150 focus:border-[#111113]/50 focus:bg-white focus:ring-2 focus:ring-black/[0.06] focus:outline-none"
              />
              {pastedPreview.genotypeCount > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-data text-[11.5px]">
                  {pastedPreview.forwardCount > 0 && (
                    <span className="text-[#047857]">
                      {ui.pastePanelForwardCount(pastedPreview.forwardCount)}
                    </span>
                  )}
                  {pastedPreview.palindromicCount > 0 && (
                    <span className="text-[#B45309]">
                      {ui.pastePanelPalindromicCount(pastedPreview.palindromicCount)}
                    </span>
                  )}
                  {pastedPreview.reverseCount > 0 && (
                    <span className="font-medium text-[#BE123C]">
                      {ui.pastePanelReverseCount(pastedPreview.reverseCount)}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-black/[0.06] pt-4">
              <div className="flex items-center gap-3">
                <span className="text-[12px] text-[#71717A]">{ui.pastePanelSeparators}</span>
                {pasteText.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPasteText('')}
                    className="text-[12px] font-medium text-[#71717A] transition-colors hover:text-[#0F1115]"
                  >
                    {ui.pastePanelClear}
                  </button>
                )}
              </div>

              <button
                type="button"
                disabled={pastedPreview.count === 0}
                onClick={handleSubmitPaste}
                className="btn-black-sheen inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-35"
              >
                <span>{ui.pastePanelSubmit}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>

        {activeError && (
          <div className="mt-4 rounded-[8px] border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-xs font-medium text-[#BE123C]">
            {activeError}
          </div>
        )}

        {/* Full-Width Technical Specification Strip — Swiss Instrument Style */}
        <dl className="mt-7 grid grid-cols-1 gap-4 border-t border-black/[0.08] pt-5 sm:grid-cols-3">
          <div>
            <dt className="text-[11.5px] font-medium text-[#71717A]">{ui.specRefBuildLabel}</dt>
            <dd className="mt-1 font-data text-[13px] font-medium text-[#0F1115]">
              GRCh38 / hg38 (+)
            </dd>
          </div>
          <div>
            <dt className="text-[11.5px] font-medium text-[#71717A]">{ui.specCoverageLabel}</dt>
            <dd className="mt-1 font-data text-[13px] font-medium text-[#0F1115]">
              {ui.specCoverageValue(kb.meta.totalCancers, kb.meta.totalUniqueRsids)}
            </dd>
          </div>
          <div>
            <dt className="text-[11.5px] font-medium text-[#71717A]">{ui.specStrandQcLabel}</dt>
            <dd className="mt-1 text-[13px] font-medium text-[#0F1115]">
              {ui.specStrandQcValue}
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-[12px] leading-[1.65] text-[#71717A]">
          {ui.specOfflineDisclaimer}
        </p>
      </main>
    );
  }

  const paperScale = zoomMode === 'fit' ? fitScale : zoomMode === 'spread' ? 0.75 : 1;

  return (
    <main className="min-h-screen lg:h-screen lg:overflow-hidden print:h-auto print:overflow-visible print:pt-0">
      {hiddenInput}

      <div className="grid grid-cols-1 lg:h-full lg:grid-cols-[312px_minmax(0,1fr)] print:block print:h-auto">
        {/* Left 312px Frameless Control Rail — independent scroll pane */}
        <aside className="no-print flex flex-col justify-between border-b border-black/[0.08] bg-white lg:h-full lg:overflow-hidden lg:border-b-0 lg:border-r">
          <div className="min-h-0 flex-1 divide-y divide-black/[0.08] overflow-y-auto overscroll-contain px-5 pb-6 pt-24">
            {onResetHome && (
              <div className="pb-3.5">
                <button
                  type="button"
                  onClick={onResetHome}
                  aria-label={ui.backToHome}
                  className="inline-flex items-center gap-2 rounded-full py-1 pr-2 text-[13.5px] font-semibold text-[#0F1115] transition-opacity hover:opacity-75"
                >
                  <DnaHelix variant="ink" className="h-[18px] w-[18px]" />
                  <span>{ui.brandName}</span>
                </button>
              </div>
            )}

            {/* Active File & Sample/Upload Actions */}
            <div className="space-y-2.5 py-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-sans text-[14px] font-semibold text-[#0F1115]">
                  {displayFileName}
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
                  <DelayedTooltip content={ui.tooltipUploadExcel} side="bottom">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      aria-label={ui.replaceFile}
                      className="rounded-full border border-black/[0.08] p-1.5 text-[#6B7280] transition-colors hover:bg-[#F7F7F8] hover:text-[#0F1115]"
                    >
                      <Upload className="h-3.5 w-3.5" strokeWidth={1.65} />
                    </button>
                  </DelayedTooltip>
                  {!isBuiltInSample && (
                    <DelayedTooltip content={ui.tooltipLoadSample} side="bottom">
                      <button
                        type="button"
                        onClick={handleLoadSample}
                        aria-label={ui.loadSampleData}
                        className="rounded-full border border-black/[0.08] p-1.5 text-[#6B7280] transition-colors hover:bg-[#F7F7F8] hover:text-[#0F1115]"
                      >
                        <FileText className="h-3.5 w-3.5" strokeWidth={1.65} />
                      </button>
                    </DelayedTooltip>
                  )}
                </div>
              </div>

              {sheets.length > 1 && (
                <div className="flex flex-wrap gap-1">
                  {sheets.map((sheet) => {
                    const checked = selectedSheets.includes(sheet.name);
                    return (
                      <button
                        key={sheet.name}
                        type="button"
                        onClick={() => toggleSheet(sheet.name)}
                        className={`rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                          checked
                            ? 'border-black/[0.14] bg-[#111113]/[0.06] text-[#0F1115]'
                            : 'border-transparent bg-[#F7F7F8] text-[#71717A] hover:text-[#0F1115]'
                        }`}
                      >
                        {formatSheetTabName(sheet.name)}
                      </button>
                    );
                  })}
                </div>
              )}

              {activeError && (
                <div className="rounded-[8px] border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 text-[12px] text-[#BE123C]">
                  {activeError}
                </div>
              )}
            </div>

            {/* Block 1: Subject Meta */}
            <div className="space-y-2 py-3.5">
              <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
                {ui.reportSubjectSectionTitle}
              </div>
              <input
                type="text"
                value={subjectInfo.reportTitle}
                onChange={(e) =>
                  onUpdateSubjectInfo({ ...subjectInfo, reportTitle: e.target.value })
                }
                placeholder={ui.subjectFields.reportTitlePlaceholder}
                className={INPUT_MINIMAL}
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={subjectInfo.nameOrId}
                  onChange={(e) =>
                    onUpdateSubjectInfo({ ...subjectInfo, nameOrId: e.target.value })
                  }
                  placeholder={ui.subjectFields.nameOrIdPlaceholder}
                  className={INPUT_MINIMAL}
                />
                <input
                  type="text"
                  value={subjectInfo.sampleId}
                  onChange={(e) =>
                    onUpdateSubjectInfo({ ...subjectInfo, sampleId: e.target.value })
                  }
                  placeholder={ui.subjectFields.sampleIdPlaceholder}
                  className={`${INPUT_MINIMAL} font-mono`}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="mt-1 flex h-8 items-center overflow-hidden rounded-[8px] border border-black/[0.08] bg-[#F7F7F8] p-0.5">
                  {(
                    [
                      { code: 'male', label: ui.subjectSexMale },
                      { code: 'female', label: ui.subjectSexFemale },
                    ] as const
                  ).map(({ code, label }) => {
                    const active =
                      code === 'male'
                        ? subjectInfo.sex === 'male' || subjectInfo.sex === '男' || subjectInfo.sex === 'Male'
                        : subjectInfo.sex === 'female' || subjectInfo.sex === '女' || subjectInfo.sex === 'Female';
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() =>
                          onUpdateSubjectInfo({
                            ...subjectInfo,
                            sex: active ? '' : code,
                          })
                        }
                        className={`flex h-full flex-1 items-center justify-center rounded-[6px] text-[12px] font-medium transition-all ${
                          active
                            ? 'bg-white text-[#0F1115] shadow-xs'
                            : 'text-[#71717A] hover:text-[#0F1115]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={subjectInfo.age}
                  onChange={(e) =>
                    onUpdateSubjectInfo({ ...subjectInfo, age: e.target.value })
                  }
                  placeholder={ui.subjectFields.agePlaceholder}
                  className={INPUT_MINIMAL}
                />
                <input
                  type="date"
                  value={subjectInfo.reportDate}
                  onChange={(e) =>
                    onUpdateSubjectInfo({ ...subjectInfo, reportDate: e.target.value })
                  }
                  className={`col-span-2 ${INPUT_MINIMAL} font-mono`}
                />
              </div>
            </div>

            {/* Block 2: Module Visibility Toggles (Hover highlights A4 Paper) */}
            <div className="space-y-1 py-3.5">
              <div className="mb-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
                {ui.proofingModulesTitle}
              </div>
              {(
                [
                  { key: 'cover', domId: 'proofing-sec-cover', label: ui.proofingSectionCover },
                  { key: 'guide', domId: 'proofing-sec-guide', label: ui.proofingSectionGuide },
                  { key: 'summary', domId: 'proofing-sec-summary', label: ui.proofingSectionSummary },
                  { key: 'chapters', domId: 'proofing-sec-chapters', label: ui.proofingSectionChapters },
                  { key: 'methodsAppendix', domId: 'proofing-sec-methods', label: ui.proofingSectionMethods },
                ] as const
              ).map(({ key, domId, label }) => {
                const enabled = Boolean(visibleSections[key]);
                return (
                  <div
                    key={key}
                    onMouseEnter={() => setHighlightedTarget(key)}
                    onMouseLeave={() => setHighlightedTarget(null)}
                    className="flex items-center justify-between rounded-[8px] px-2 py-1.5 text-[14px] transition-colors hover:bg-[#F7F7F8]"
                  >
                    <button
                      type="button"
                      onClick={() => scrollToTarget(domId, key)}
                      className={`min-w-0 flex-1 text-left text-[13.5px] ${
                        enabled ? 'font-medium text-[#0F1115]' : 'text-[#71717A]'
                      }`}
                    >
                      {label}
                    </button>
                    <button
                      type="button"
                      aria-pressed={enabled}
                      onClick={() => {
                        const nextEnabled = !enabled;
                        setVisibleSections((prev) => ({ ...prev, [key]: nextEnabled }));
                        if (key === 'methodsAppendix') {
                          writeAppendMethodsPref(nextEnabled);
                        }
                      }}
                      className="text-[#0F1115]"
                    >
                      {enabled ? (
                        <CheckSquare className="h-3.5 w-3.5" strokeWidth={1.75} />
                      ) : (
                        <Square className="h-3.5 w-3.5 text-[#71717A]" strokeWidth={1.75} />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Cancer Outline Checkboxes */}
            {visibleCancers.length > 0 && (
              <div className="py-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
                    {ui.tocTitle} ({checkedVisibleCount}/{visibleCancers.length})
                  </span>
                  <div className="flex items-center gap-2 text-[12px]">
                    <button
                      type="button"
                      onClick={() => setOnlyIncreased((v) => !v)}
                      className={`font-medium ${
                        onlyIncreased ? 'text-[#E11D48]' : 'text-[#6B7280] hover:text-[#0F1115]'
                      }`}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={toggleAllVisibleCancers}
                      className="font-medium text-[#6B7280] hover:text-[#0F1115]"
                    >
                      {ui.tocSelectAll}
                    </button>
                  </div>
                </div>

                <div className="max-h-[220px] space-y-0.5 overflow-y-auto pr-1">
                  {visibleCancers.map((g, i) => {
                    const checked = !uncheckedIds.has(g.cancer.id);
                    return (
                      <div
                        key={g.cancer.id}
                        onMouseEnter={() =>
                          setHighlightedTarget(`cancer:${g.cancer.id}`)
                        }
                        onMouseLeave={() => setHighlightedTarget(null)}
                        className="flex items-center gap-2 rounded-[6px] px-1.5 py-1.5 text-[13px] transition-colors hover:bg-[#F7F7F8]"
                      >
                        <button
                          type="button"
                          onClick={() => toggleCancerCheck(g.cancer.id)}
                          className="shrink-0 text-[#0F1115]"
                        >
                          {checked ? (
                            <CheckSquare className="h-3.5 w-3.5" strokeWidth={1.65} />
                          ) : (
                            <Square className="h-3.5 w-3.5 text-[#71717A]" strokeWidth={1.65} />
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={!checked}
                          onClick={() =>
                            scrollToTarget(
                              `report-cancer-${g.cancer.id}`,
                              `cancer:${g.cancer.id}`
                            )
                          }
                          className={`min-w-0 flex-1 truncate text-left ${
                            checked ? 'text-[#0F1115]' : 'text-[#71717A]'
                          }`}
                        >
                          <span className="mr-1.5 font-mono text-[12px] text-[#71717A] tabular-nums">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span>{getLocalizedCancerName(g.cancer, lang)}</span>
                        </button>
                        <span className="font-mono text-[12px] text-[#71717A] tabular-nums">
                          {g.loci.length}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Block 3: Sticky Bottom Export Controls */}
          <div className="space-y-2 border-t border-black/[0.08] bg-white px-5 pb-5 pt-3.5 shadow-[0_-8px_20px_-12px_rgba(0,0,0,0.08)]">
            <button
              type="button"
              disabled={!reportResult || reportResult.matchedCancers.length === 0}
              onClick={handleExportPdf}
              className="btn-black-sheen flex h-10 w-full items-center justify-center gap-2 rounded-full px-4 text-[13px] font-medium disabled:opacity-40"
            >
              {exportStage === 'done' ? (
                <svg viewBox="0 0 16 16" className="h-4 w-4 text-[#10B981]" fill="none">
                  <motion.path
                    d="M3.5 8.5L6.5 11.5L12.5 4.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.22 }}
                  />
                </svg>
              ) : (
                <Printer className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span>
                {exportStage === 'validating'
                  ? ui.proofingExportValidating
                  : exportStage === 'generating'
                    ? ui.proofingExportGenerating
                    : exportStage === 'done'
                      ? ui.proofingExportDone
                      : ui.proofingExportIdle}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!reportResult || reportResult.matchedCancers.length === 0}
                onClick={() =>
                  reportResult &&
                  exportMatchedDetailsExcel(reportResult.matchedCancers, ui, lang)
                }
                className="flex h-9 items-center justify-center gap-1.5 rounded-full border border-black/[0.10] bg-white px-3 text-[12.5px] font-medium text-[#0F1115] transition-colors hover:bg-[#F7F7F8] disabled:opacity-40"
              >
                <FileDown className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" strokeWidth={1.65} />
                <span className="truncate">{ui.proofingExportExcel}</span>
              </button>
              <DelayedTooltip content={ui.proofingExportCsvTooltip} className="flex w-full">
                <button
                  type="button"
                  disabled={!reportResult || reportResult.matchedCancers.length === 0}
                  onClick={() =>
                    reportResult &&
                    exportMatchedDetailsCsv(reportResult.matchedCancers, ui, lang)
                  }
                  className="flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-black/[0.10] bg-white px-3 text-[12.5px] font-medium text-[#0F1115] transition-colors hover:bg-[#F7F7F8] disabled:opacity-40"
                >
                  <FileDown className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" strokeWidth={1.65} />
                  <span className="truncate">{ui.proofingExportCsv}</span>
                </button>
              </DelayedTooltip>
            </div>
          </div>
        </aside>

        {/* Right Light-Gray Dot-Grid Lightbox (#F4F4F5) — independent scroll pane */}
        <section
          ref={previewScrollRef}
          className="lightbox-dot-grid-light min-w-0 px-4 pb-16 sm:px-8 lg:h-full lg:overflow-y-auto lg:overscroll-contain print:h-auto print:overflow-visible print:bg-white print:p-0"
        >
          <div className="pt-24 print:pt-0">
          {/* Top Floating Icy-White Frosted Ruler Bar (z-40 above blur z-20) */}
          <div className="no-print sticky top-20 z-40 mx-auto mb-5 flex max-w-[820px] flex-wrap items-center justify-between gap-3">
            <div className="frosted-ice-glass relative grid grid-cols-3 overflow-hidden rounded-full p-0.5">
              <span
                aria-hidden="true"
                className="seg-thumb pointer-events-none absolute bottom-0.5 left-0.5 top-0.5 w-[calc((100%-4px)/3)] rounded-full bg-[#111113] shadow-[0_2px_8px_-2px_rgba(17,17,19,0.45)]"
                style={{
                  transform: `translate3d(${
                    zoomMode === 'fit' ? '0%' : zoomMode === '100' ? '100%' : '200%'
                  }, 0, 0)`,
                }}
              />
              {(
                [
                  { id: 'fit', label: ui.proofingZoomFit },
                  { id: '100', label: ui.proofingZoom100 },
                  { id: 'spread', label: ui.proofingZoomSpread },
                ] as const
              ).map(({ id, label }) => {
                const active = zoomMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setZoomMode(id)}
                    className={`relative z-10 min-w-[74px] whitespace-nowrap rounded-full px-3.5 py-1 text-center text-[13px] font-medium transition-colors duration-200 ${
                      active ? 'text-white' : 'text-[#52525B] hover:text-[#111113]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <DelayedTooltip content={ui.tooltipMargins} side="bottom">
                <button
                  type="button"
                  onClick={() => setShowMarginGuides((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[13px] font-medium transition-colors ${
                    showMarginGuides
                      ? 'border border-[#111113] bg-[#111113] text-white shadow-[0_2px_8px_-2px_rgba(17,17,19,0.4)]'
                      : 'frosted-ice-glass text-[#52525B] hover:text-[#111113]'
                  }`}
                >
                  <Ruler className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{ui.proofingMarginsToggle}</span>
                </button>
              </DelayedTooltip>

              <span className="frosted-ice-glass rounded-full px-3 py-1 font-data text-[12.5px] text-[#0F1115]">
                {ui.proofingPageCount(
                  Math.min(currentPage, Math.max(1, totalPagesEstimate)),
                  Math.max(1, totalPagesEstimate)
                )}
              </span>
            </div>
          </div>

          {matchResult && (
            <div className="no-print mx-auto mb-5 max-w-[820px]">
              <BatchTraceAccordion
                ui={ui}
                cancersCount={matchResult.matchedCancers.length}
                matchedCount={matchResult.matchedUniqueRsids}
                highRiskCount={highRiskCount}
              />
            </div>
          )}

          {/* Physical A4 Paper with Spring Zoom & Printer Crop Marks */}
          <div className="print-area overflow-x-auto px-6 py-6 pb-14 print:overflow-visible print:p-0">
            {reportResult && reportResult.matchedCancers.length > 0 ? (
              <div
                className="mx-auto print:!w-auto"
                style={{ width: `${Math.round(794 * paperScale)}px` }}
              >
                <motion.div
                  animate={{ scale: paperScale }}
                  transition={SPRINGS.gentle}
                  style={{ transformOrigin: 'top left' }}
                  className="sheet-stage relative w-[794px] print:!w-full print:!transform-none"
                >
                  <CropMarks tone="cool" />
                  <ReportDocument
                    kb={kb}
                    ui={ui}
                    lang={lang}
                    matchResult={reportResult}
                    subjectInfo={subjectInfo}
                    visibleSections={visibleSections}
                    highlightedTarget={highlightedTarget}
                    showMarginGuides={showMarginGuides}
                  />
                </motion.div>
              </div>
            ) : (
              <div className="no-print mx-auto max-w-[794px] rounded-[12px] border border-black/[0.08] bg-white p-12 text-center">
                <p className="text-sm text-[#6B7280]">{ui.tocNoneSelectedAlert}</p>
              </div>
            )}
          </div>
          </div>
        </section>
      </div>
    </main>
  );
}
