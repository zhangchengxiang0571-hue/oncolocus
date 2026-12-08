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
import { SPRINGS, EASINGS } from '../lib/motion';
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
import {
  assessStrandAlignment,
  getLocusVisualMeta,
  REFERENCE_GENOME_BUILD,
} from '../utils/locusMetrics';
import { ReportDocument, type ReportVisibleSections } from './ReportDocument';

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
  'mt-1 h-8 w-full rounded-[8px] border border-black/[0.08] bg-[#F7F7F8] px-2.5 py-1.5 text-[13px] text-[#0F1115] placeholder:text-[#71717A] transition-[border-color,background-color,box-shadow] duration-150 focus:border-indigo-500/45 focus:bg-white focus:ring-2 focus:ring-indigo-500/15 focus:outline-none';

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
  const exportTimerRef = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [parseError, setParseError] = useState<string | null>(null);
  const [onlyIncreased, setOnlyIncreased] = useState(false);
  const [uncheckedIds, setUncheckedIds] = useState<Set<string>>(() => new Set());

  const [zoomMode, setZoomMode] = useState<ZoomMode>('fit');
  const [showMarginGuides, setShowMarginGuides] = useState(false);
  const [highlightedTarget, setHighlightedTarget] = useState<string | null>(null);
  const [exportStage, setExportStage] = useState<ExportStage>('idle');
  const [visibleSections, setVisibleSections] = useState<ReportVisibleSections>({
    cover: true,
    guide: true,
    summary: true,
    chapters: true,
  });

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
    const parsed: ParsedSheet[] = buildSampleSheets(kb);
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
    const sheetName = lang === 'zh' ? '粘贴位点' : lang === 'zh-TW' ? '貼上位點' : 'Pasted Loci';
    const parsed = parsePastedLociText(pasteText, sheetName);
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
    (visibleSections.chapters ? checkedVisibleCount : 0);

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
        <header className="flex flex-col justify-between gap-4 border-b border-black/[0.08] pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif-display text-[30px] font-semibold leading-[1.15] tracking-[-0.025em] text-[#0F1115] sm:text-[36px]">
              {ui.batchTitle}
            </h1>
            <p className="mt-2 text-[14.5px] leading-[1.65] text-[#6B7280]">
              {ui.batchSubtitle}
            </p>
          </div>
          <div className="shrink-0 font-data text-[12px] text-[#71717A]">
            {REFERENCE_GENOME_BUILD} · A4 210×297 mm
          </div>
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
            className={`group flex cursor-pointer flex-col justify-between rounded-[12px] border p-6 transition-[border-color,background-color,box-shadow] duration-150 ${
              dragging
                ? 'border-[#6366F1] bg-[#6366F1]/[0.03] shadow-[0_0_0_3px_rgba(99,102,241,0.10)]'
                : 'border-black/[0.10] bg-white hover:border-black/[0.22] hover:shadow-[0_8px_24px_-16px_rgba(0,0,0,0.10)]'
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
          <div className="flex flex-col justify-between rounded-[12px] border border-black/[0.10] bg-white p-6">
            <div className="flex flex-1 flex-col">
              <div className="flex items-baseline justify-between gap-3">
                <label
                  htmlFor="a4-direct-paste-input"
                  className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#0F1115]"
                >
                  {lang === 'zh'
                    ? '直接粘贴位点 / 基因型'
                    : lang === 'zh-TW'
                      ? '直接貼上位點 / 基因型'
                      : 'Paste rsIDs & Genotypes'}
                </label>
                <span
                  className={`font-data text-[12px] tabular-nums ${
                    pastedPreview.count > 0 ? 'font-medium text-[#0F1115]' : 'text-[#9CA3AF]'
                  }`}
                >
                  {pastedPreview.count > 0
                    ? lang === 'zh'
                      ? `已识别 ${pastedPreview.count} 个位点${pastedPreview.genotypeCount > 0 ? ` · ${pastedPreview.genotypeCount} 个基因型` : ''}`
                      : lang === 'zh-TW'
                        ? `已識別 ${pastedPreview.count} 個位點${pastedPreview.genotypeCount > 0 ? ` · ${pastedPreview.genotypeCount} 個基因型` : ''}`
                        : `${pastedPreview.count} rsIDs${pastedPreview.genotypeCount > 0 ? ` · ${pastedPreview.genotypeCount} genotypes` : ''}`
                    : lang === 'zh'
                      ? '支持单列 rsID 或带基因型'
                      : lang === 'zh-TW'
                        ? '支援單欄 rsID 或含基因型'
                        : 'rsID list or rsID + genotype'}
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
                placeholder={
                  lang === 'zh'
                    ? 'rs4488809  CC  ↑\nrs2274223  AG\nrs10936599\n（支持直接从 Excel、终端或文献复制粘贴）'
                    : lang === 'zh-TW'
                      ? 'rs4488809  CC  ↑\nrs2274223  AG\nrs10936599\n（支援直接從 Excel、終端或文獻複製貼上）'
                      : 'rs4488809  CC  ↑\nrs2274223  AG\nrs10936599\n(Paste directly from Excel, terminal, or publications)'
                }
                className="mt-3 min-h-[124px] flex-1 resize-none rounded-[8px] border border-black/[0.08] bg-[#FAFAFA] px-3.5 py-2.5 font-data text-[13px] leading-[1.65] text-[#0F1115] placeholder:text-[#9CA3AF] transition-[border-color,background-color,box-shadow] duration-150 focus:border-[#6366F1]/50 focus:bg-white focus:ring-2 focus:ring-[#6366F1]/12 focus:outline-none"
              />
              {pastedPreview.genotypeCount > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-data text-[11.5px]">
                  {pastedPreview.forwardCount > 0 && (
                    <span className="text-[#047857]">
                      {lang === 'zh'
                        ? `✓ ${pastedPreview.forwardCount} 个符合正链 (+)`
                        : lang === 'zh-TW'
                          ? `✓ ${pastedPreview.forwardCount} 個符合正鏈 (+)`
                          : `✓ ${pastedPreview.forwardCount} forward (+) matched`}
                    </span>
                  )}
                  {pastedPreview.palindromicCount > 0 && (
                    <span className="text-[#B45309]">
                      {lang === 'zh'
                        ? `⚠ ${pastedPreview.palindromicCount} 个回文 A/T·C/G 需复核链向`
                        : lang === 'zh-TW'
                          ? `⚠ ${pastedPreview.palindromicCount} 個迴文 A/T·C/G 需複核鏈向`
                          : `⚠ ${pastedPreview.palindromicCount} palindromic A/T·C/G`}
                    </span>
                  )}
                  {pastedPreview.reverseCount > 0 && (
                    <span className="font-medium text-[#BE123C]">
                      {lang === 'zh'
                        ? `✕ ${pastedPreview.reverseCount} 个疑似反义链 (-) 互补碱基`
                        : lang === 'zh-TW'
                          ? `✕ ${pastedPreview.reverseCount} 個疑似反義鏈 (-) 互補鹼基`
                          : `✕ ${pastedPreview.reverseCount} suspected reverse (-) strand`}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-black/[0.06] pt-4">
              <div className="flex items-center gap-3">
                <span className="text-[12px] text-[#71717A]">
                  {lang === 'zh'
                    ? '空格 / Tab / 逗号 / 换行分隔'
                    : lang === 'zh-TW'
                      ? '空格 / Tab / 逗號 / 換行分隔'
                      : 'Space, Tab, comma, or newline'}
                </span>
                {pasteText.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPasteText('')}
                    className="text-[12px] font-medium text-[#71717A] transition-colors hover:text-[#0F1115]"
                  >
                    {lang === 'zh' ? '清空' : lang === 'zh-TW' ? '清空' : 'Clear'}
                  </button>
                )}
              </div>

              <button
                type="button"
                disabled={pastedPreview.count === 0}
                onClick={handleSubmitPaste}
                className="btn-black-sheen inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-35"
              >
                <span>
                  {lang === 'zh'
                    ? '解析并生成报告'
                    : lang === 'zh-TW'
                      ? '解析並產生報告'
                      : 'Generate Report'}
                </span>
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
            <dt className="text-[11.5px] font-medium text-[#71717A]">
              {lang === 'zh' ? '参考基因组坐标系' : lang === 'zh-TW' ? '參考基因體座標系' : 'Reference Build'}
            </dt>
            <dd className="mt-1 font-data text-[13px] font-medium text-[#0F1115]">
              GRCh38 / hg38 (+)
            </dd>
          </div>
          <div>
            <dt className="text-[11.5px] font-medium text-[#71717A]">
              {lang === 'zh' ? '本地面板覆盖' : lang === 'zh-TW' ? '本地面板涵蓋' : 'Local Coverage'}
            </dt>
            <dd className="mt-1 font-data text-[13px] font-medium text-[#0F1115]">
              {lang === 'zh'
                ? `${kb.meta.totalCancers} 个癌种面板 · ${kb.meta.totalUniqueRsids} 个位点`
                : lang === 'zh-TW'
                  ? `${kb.meta.totalCancers} 個癌種面板 · ${kb.meta.totalUniqueRsids} 個位點`
                  : `${kb.meta.totalCancers} Panels · ${kb.meta.totalUniqueRsids} rsIDs`}
            </dd>
          </div>
          <div>
            <dt className="text-[11.5px] font-medium text-[#71717A]">
              {lang === 'zh' ? '链向与回文质控' : lang === 'zh-TW' ? '鏈向與迴文質控' : 'Strand & Palindrome QC'}
            </dt>
            <dd className="mt-1 text-[13px] font-medium text-[#0F1115]">
              {lang === 'zh' ? 'A/T · C/G 自动标记' : lang === 'zh-TW' ? 'A/T · C/G 自動標記' : 'A/T · C/G Auto-Flagged'}
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-[12px] leading-[1.65] text-[#71717A]">
          {lang === 'zh'
            ? '批量匹配按基因型字符与正链（+）参考库直接比对，不自动执行正负链翻转；导入与粘贴数据全程留存本地内存，零外网请求。'
            : lang === 'zh-TW'
              ? '批次比對按基因型字元與正鏈（+）參考庫直接比對，不自動執行正負鏈翻轉；匯入與貼上資料全程留存本地記憶體，零外網請求。'
              : 'Batch matching compares genotype strings directly against the forward (+) strand without automatic strand flipping. All imported and pasted data stay strictly in local memory.'}
        </p>
      </main>
    );
  }

  const paperScale = zoomMode === 'fit' ? 0.92 : zoomMode === 'spread' ? 0.72 : 1;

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
                  className="inline-flex items-center gap-2 rounded-full py-1 pr-2 text-[13.5px] font-semibold text-[#0F1115] transition-colors hover:text-[#6366F1]"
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
                  type="date"
                  value={subjectInfo.reportDate}
                  onChange={(e) =>
                    onUpdateSubjectInfo({ ...subjectInfo, reportDate: e.target.value })
                  }
                  className={`${INPUT_MINIMAL} font-mono`}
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
                ] as const
              ).map(({ key, domId, label }) => {
                const enabled = visibleSections[key];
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
                      onClick={() =>
                        setVisibleSections((prev) => ({ ...prev, [key]: !prev[key] }))
                      }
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
        <section className="lightbox-dot-grid-light min-w-0 px-4 pb-16 sm:px-8 lg:h-full lg:overflow-y-auto lg:overscroll-contain print:h-auto print:overflow-visible print:bg-white print:p-0">
          <div className="pt-24 print:pt-0">
          {/* Top Floating Icy-White Frosted Ruler Bar (z-40 above blur z-20) */}
          <div className="no-print sticky top-20 z-40 mx-auto mb-5 flex max-w-[820px] flex-wrap items-center justify-between gap-3">
            <div className="frosted-ice-glass inline-flex items-center rounded-full p-0.5">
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
                    className={`relative rounded-full px-3.5 py-1 text-[13px] font-medium transition-colors ${
                      active ? 'text-white' : 'text-[#6B7280] hover:text-[#0F1115]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="a4-zoom-pill"
                        transition={{ duration: 0.22, ease: EASINGS.smoothOut }}
                        className="absolute inset-0 rounded-full bg-[#111113]"
                      />
                    )}
                    <span className="relative z-10">{label}</span>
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
                      ? 'border border-[#6366F1]/40 bg-[#6366F1]/12 text-[#6366F1] backdrop-blur-md'
                      : 'frosted-ice-glass text-[#6B7280] hover:text-[#0F1115]'
                  }`}
                >
                  <Ruler className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{ui.proofingMarginsToggle}</span>
                </button>
              </DelayedTooltip>

              <span className="frosted-ice-glass rounded-full px-3 py-1 font-data text-[12.5px] text-[#0F1115]">
                {ui.proofingPageCount(1, Math.max(1, totalPagesEstimate))}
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

          {/* Physical A4 Paper with Spring Zoom */}
          <div className="print-area overflow-x-auto pb-12 print:overflow-visible print:pb-0">
            {reportResult && reportResult.matchedCancers.length > 0 ? (
              <motion.div
                animate={{ scale: paperScale }}
                transition={SPRINGS.gentle}
                style={{ transformOrigin: 'top center' }}
                className="mx-auto w-fit print:!transform-none"
              >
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
