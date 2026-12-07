import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckSquare,
  Download,
  FileDown,
  FileSpreadsheet,
  Printer,
  Ruler,
  Sparkles,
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
  exportMatchedDetailsExcel,
  matchImportedLoci,
  parseUploadedWorkbook,
} from '../utils/excel';
import { BatchTraceAccordion } from './BatchTraceAccordion';
import { DelayedTooltip } from './DelayedTooltip';
import { DnaHelix } from '../ui/DnaHelix';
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
  'mt-1 w-full rounded-[8px] border border-black/[0.08] bg-[#F7F7F8] px-3 py-2 text-[13.5px] text-[#0F1115] placeholder:text-[#9CA3AF] transition-all duration-200 focus:border-indigo-500/45 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:outline-none';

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
    /^(?:批量粘贴位点 \((\d+) 个 rsID\)|Pasted Loci \((\d+) rsIDs\))$/
  );
  const displayFileName = isBuiltInSample
    ? ui.sampleFileName
    : pastedCountMatch
      ? ui.multiRsidFileName(Number(pastedCountMatch[1] || pastedCountMatch[2]))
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
      <main className="mx-auto max-w-[680px] px-5 pb-16 pt-24 sm:pt-28">
        {hiddenInput}
        <h1 className="text-center text-[32px] font-semibold tracking-[-0.025em] text-[#0F1115] sm:text-[38px]">
          {ui.batchTitle}
        </h1>
        <p className="mt-2.5 text-center text-[14.5px] leading-[1.65] text-[#6B7280]">
          {ui.batchSubtitle}
        </p>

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
          className={`mt-8 cursor-pointer rounded-[16px] border border-dashed px-8 py-14 text-center transition-colors ${
            dragging
              ? 'border-[#6366F1] bg-[#6366F1]/[0.04]'
              : 'border-black/[0.15] bg-[#F7F7F8]/60 hover:border-black/[0.3] hover:bg-[#F7F7F8]'
          }`}
        >
          <Upload className="mx-auto mb-4 h-6 w-6 text-[#0F1115]" strokeWidth={1.65} />
          <p className="text-[15px] font-semibold text-[#0F1115]">{ui.uploadPromptTitle}</p>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-5 text-[#6B7280]">
            {ui.uploadPromptDesc}
          </p>

          <div
            className="mt-6 flex flex-wrap items-center justify-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-black-sheen inline-flex h-9 items-center gap-2 rounded-full px-5 text-xs font-medium"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{ui.uploadButton}</span>
            </button>
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-black/[0.10] bg-white px-4 text-xs font-medium text-[#0F1115] transition-colors hover:bg-[#F7F7F8]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#6366F1]" strokeWidth={1.75} />
              <span>{ui.loadSampleData}</span>
            </button>
          </div>

          <div className="mt-5" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => downloadExcelTemplate(kb.lang)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] underline-offset-4 transition-colors hover:text-[#0F1115] hover:underline"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.65} />
              <span>{ui.downloadTemplate}</span>
            </button>
          </div>
        </div>

        {activeError && (
          <div className="mt-4 rounded-[10px] border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-xs font-medium text-[#BE123C]">
            {activeError}
          </div>
        )}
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
            <div className="space-y-3 py-4">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-sans text-[13.5px] font-semibold text-[#0F1115]">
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
                        className="rounded-full border border-black/[0.08] p-1.5 text-[#6B7280] transition-colors hover:bg-[#F7F7F8] hover:text-[#6366F1]"
                      >
                        <Sparkles className="h-3.5 w-3.5" strokeWidth={1.65} />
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
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          checked
                            ? 'bg-[#111113] text-white'
                            : 'bg-[#F7F7F8] text-[#6B7280] hover:text-[#0F1115]'
                        }`}
                      >
                        {formatSheetTabName(sheet.name)}
                      </button>
                    );
                  })}
                </div>
              )}

              {activeError && (
                <div className="rounded-[8px] border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 text-[11.5px] text-[#BE123C]">
                  {activeError}
                </div>
              )}
            </div>

            {/* Block 1: Subject Meta */}
            <div className="space-y-2.5 py-4">
              <div className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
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
                <div className="mt-1 flex overflow-hidden rounded-[8px] border border-black/[0.08] bg-[#F7F7F8] p-0.5">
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
                        className={`flex-1 rounded-[6px] py-1 text-[11px] font-medium transition-colors ${
                          active ? 'bg-[#111113] text-white' : 'text-[#6B7280]'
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
            <div className="space-y-1.5 py-4">
              <div className="mb-2 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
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
                    className="flex items-center justify-between rounded-[8px] px-2 py-1.5 text-[13.5px] transition-colors hover:bg-[#F7F7F8]"
                  >
                    <button
                      type="button"
                      onClick={() => scrollToTarget(domId, key)}
                      className={`min-w-0 flex-1 text-left ${
                        enabled ? 'font-medium text-[#0F1115]' : 'text-[#9CA3AF]'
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
                        <Square className="h-3.5 w-3.5 text-[#9CA3AF]" strokeWidth={1.75} />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Cancer Outline Checkboxes */}
            {visibleCancers.length > 0 && (
              <div className="py-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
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
                            <Square className="h-3.5 w-3.5 text-[#9CA3AF]" strokeWidth={1.65} />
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
                            checked ? 'text-[#0F1115]' : 'text-[#9CA3AF]'
                          }`}
                        >
                          <span className="mr-1.5 font-mono text-[10.5px] text-[#9CA3AF] tabular-nums">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span>{getLocalizedCancerName(g.cancer, lang)}</span>
                        </button>
                        <span className="font-mono text-[10.5px] text-[#9CA3AF] tabular-nums">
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
          <div className="space-y-2 border-t border-black/[0.08] bg-white px-5 pb-6 pt-4">
            <button
              type="button"
              disabled={!reportResult || reportResult.matchedCancers.length === 0}
              onClick={handleExportPdf}
              className="btn-black-sheen flex h-10 w-full items-center justify-center gap-2 rounded-full px-4 text-xs font-medium disabled:opacity-40"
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

            <button
              type="button"
              disabled={!reportResult || reportResult.matchedCancers.length === 0}
              onClick={() =>
                reportResult &&
                exportMatchedDetailsExcel(reportResult.matchedCancers, ui, kb.lang)
              }
              className="flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-black/[0.10] bg-white px-4 text-xs font-medium text-[#0F1115] transition-colors hover:bg-[#F7F7F8] disabled:opacity-40"
            >
              <FileDown className="h-3.5 w-3.5 text-[#6B7280]" strokeWidth={1.65} />
              <span>{ui.exportMatchedExcel}</span>
            </button>
          </div>
        </aside>

        {/* Right Light-Gray Dot-Grid Lightbox (#F4F4F5) — independent scroll pane */}
        <section className="lightbox-dot-grid-light min-w-0 px-4 pb-16 pt-24 sm:px-8 lg:h-full lg:overflow-y-auto lg:overscroll-contain print:h-auto print:overflow-visible print:bg-white print:p-0">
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
        </section>
      </div>
    </main>
  );
}
