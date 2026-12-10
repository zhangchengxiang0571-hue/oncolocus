import { formatSexLabel, formatSourceLocation, type UIStrings } from '../i18n/ui';
import { getLocalizedCancerName, type LocaleCode } from '../i18n/locales';
import { getLocalizedCancerSummary } from '../i18n/cancerSummaries';
import { getLocalizedLimitations, getLocalizedMonograph } from '../i18n/monographs';
import { getLocalizedReadingGuide } from '../i18n/readingGuideLocales';
import type {
  BatchMatchResult,
  KnowledgeBase,
  SubjectInfo,
} from '../types/knowledge';
import { FormattedProse, ReferenceList, stripLeadingNumber } from './CancerKnowledgeCard';
import { getEnglishReferences } from '../utils/references';
import { RiskBadge } from '../ui/RiskBadge';
import { DnaHelix } from '../ui/DnaHelix';
import { SequencingBarcodeRule } from '../ui/GenomicHelixArt';
import { READING_WIDTH } from '../ui/tokens';
import {
  formatAncestryLabel,
  formatPValue,
  getLocusVisualMeta,
  REFERENCE_GENOME_BUILD,
} from '../utils/locusMetrics';
import { GATK4_SNP_HARD_FILTERS, STANDARD_METHODS_TEXT } from './pro/methodsData';
import { getMethodsPanelCopy } from './pro/methodsI18n';

const REPORT_MEDICAL_SECTIONS = [
  { key: 'etiology', num: '01' },
  { key: 'symptoms', num: '02' },
  { key: 'diagnosis', num: '03' },
  { key: 'prevention', num: '04' },
  { key: 'scientific_basis', num: '05' },
  { key: 'references', num: '06' },
] as const;

const SECTION_PAD = 'px-8 py-10 sm:px-12 sm:py-12';

export interface ReportVisibleSections {
  cover: boolean;
  guide: boolean;
  summary: boolean;
  chapters: boolean;
  methodsAppendix?: boolean;
}

interface ReportDocumentProps {
  kb: KnowledgeBase;
  ui: UIStrings;
  lang?: LocaleCode;
  matchResult: BatchMatchResult;
  subjectInfo: SubjectInfo;
  visibleSections?: ReportVisibleSections;
  highlightedTarget?: string | null;
  showMarginGuides?: boolean;
}

function RegistrationBrackets({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div
      aria-hidden="true"
      className="a4-registration-overlay no-print pointer-events-none absolute inset-2 z-20 rounded-[2px] border border-[#6366F1]/25 bg-[#6366F1]/[0.02]"
    >
      <span className="absolute -left-px -top-px h-3 w-3 border-l-2 border-t-2 border-[#6366F1]" />
      <span className="absolute -right-px -top-px h-3 w-3 border-r-2 border-t-2 border-[#6366F1]" />
      <span className="absolute -bottom-px -left-px h-3 w-3 border-b-2 border-l-2 border-[#6366F1]" />
      <span className="absolute -bottom-px -right-px h-3 w-3 border-b-2 border-r-2 border-[#6366F1]" />
    </div>
  );
}

export function ReportDocument({
  kb,
  ui,
  lang = 'zh',
  matchResult,
  subjectInfo,
  visibleSections = { cover: true, guide: true, summary: true, chapters: true },
  highlightedTarget = null,
  showMarginGuides = false,
}: ReportDocumentProps) {
  const reportTitle =
    subjectInfo.reportTitle.trim() || ui.reportDefaultTitle;
  const dateDisplay =
    subjectInfo.reportDate.trim() || new Date().toISOString().slice(0, 10);
  const readingGuide = getLocalizedReadingGuide(kb, lang);
  const methodsCopy = getMethodsPanelCopy(lang);

  return (
    <article className="print-container a4-paper a4-paper-sheet relative mx-auto w-[794px] max-w-full rounded-[3px] bg-white">
      {showMarginGuides && (
        <div
          aria-hidden="true"
          className="a4-margin-guides no-print pointer-events-none absolute inset-[36px] z-10 border border-dashed border-[#6366F1]/35"
        />
      )}
      {/* 1. COVER PAGE — Swiss Fine-Press Clinical Monograph */}
      {visibleSections.cover && (
      <section id="proofing-sec-cover" className={`${SECTION_PAD} relative flex min-h-[680px] flex-col justify-between print:min-h-[245mm] print-break-after`}>
        <RegistrationBrackets active={highlightedTarget === 'cover'} />
        <div>
          {/* Top Masthead Bar */}
          <div className="flex items-center justify-between pb-4 print-avoid-break">
            <div className="flex items-center gap-2.5">
              <DnaHelix variant="ink" className="h-5 w-5" />
              <div>
                <div className="font-serif-display text-[17px] font-semibold tracking-[-0.02em] text-[#14191F]">
                  {ui.brandName}
                </div>
                <div className="mono-caps mt-0.5 text-[#5E6873]">
                  {ui.reportCoverKicker}
                </div>
              </div>
            </div>
            <span className="font-jet text-xs text-[#5E6873] tabular-nums">{dateDisplay}</span>
          </div>
          <div className="folio-rule text-[#14191F]" />

          {/* Editorial Title Block with GRAIL-inspired sequencing barcode accent */}
          <div className="mt-14 print-avoid-break">
            <SequencingBarcodeRule className="mb-6" />
            <h1 className="display-serif text-[34px] text-[#14191F] sm:text-[42px]">
              {reportTitle}
            </h1>
            <p className="mt-3.5 max-w-[54ch] text-[14.5px] leading-[1.7] text-[#5E6873]">
              {ui.reportCoverSubtitle}
            </p>
          </div>

          {/* Subject Info — Academic Three-Line Table */}
          <div className="mt-12 print-avoid-break">
            <h2 className="mb-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#5E6873]">
              {ui.reportSubjectSectionTitle}
            </h2>
            <table className="academic-table text-[13.5px]">
              <tbody>
                {(
                  [
                    [ui.subjectFields.nameOrId, subjectInfo.nameOrId.trim() || '—', false],
                    [
                      ui.subjectFields.sex,
                      subjectInfo.sex === 'male' || subjectInfo.sex === '男' || subjectInfo.sex === 'Male'
                        ? ui.subjectSexMale
                        : subjectInfo.sex === 'female' || subjectInfo.sex === '女' || subjectInfo.sex === 'Female'
                          ? ui.subjectSexFemale
                          : subjectInfo.sex.trim() || '—',
                      false,
                    ],
                    [ui.subjectFields.age, subjectInfo.age.trim() || '—', false],
                    [ui.subjectFields.sampleId, subjectInfo.sampleId.trim() || '—', true],
                    [ui.subjectFields.reportDate, dateDisplay, true],
                    [
                      ui.reportCoverRefBuildLabel,
                      `${REFERENCE_GENOME_BUILD} · Forward (+)`,
                      true,
                    ],
                  ] as [string, string, boolean][]
                ).map(([label, value, mono]) => (
                  <tr key={label}>
                    <td className="w-[34%] px-4 py-2.5 text-[#5E6873]">{label}</td>
                    <td
                      className={`px-4 py-2.5 font-medium text-[#14191F] ${
                        mono ? 'font-mono tabular-nums' : ''
                      }`}
                    >
                      {value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary Metrics — Swiss Hairline Grid */}
          <div className="mt-10 print-avoid-break">
            <div className="mb-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#5E6873]">
              {ui.reportSummaryMetricsTitle}
            </div>
            <div className="grid grid-cols-2 divide-y divide-[#EFECE5] border-y-[1.5px] border-[#14191F] sm:grid-cols-4 sm:divide-x sm:divide-y-0 sm:divide-[#DCD7CD]">
              <div className="px-4 py-3.5">
                <div className="font-mono text-xl font-semibold tabular-nums text-[#14191F]">
                  {matchResult.totalImportedRows}
                </div>
                <div className="mt-1 text-xs text-[#5E6873]">{ui.statsImportedRows}</div>
              </div>
              <div className="px-4 py-3.5">
                <div className="font-mono text-xl font-semibold tabular-nums text-[#0E416D]">
                  {matchResult.matchedUniqueRsids}
                </div>
                <div className="mt-1 text-xs text-[#5E6873]">{ui.statsMatchedRsids}</div>
              </div>
              <div className="px-4 py-3.5">
                <div className="font-mono text-xl font-semibold tabular-nums text-[#157A6E]">
                  {matchResult.matchedCancers.length}
                </div>
                <div className="mt-1 text-xs text-[#5E6873]">{ui.statsMatchedCancers}</div>
              </div>
              <div className="px-4 py-3.5">
                <div className="font-mono text-xl font-semibold tabular-nums text-[#5E6873]">
                  {matchResult.unmatchedRsids.length}
                </div>
                <div className="mt-1 text-xs text-[#5E6873]">{ui.statsUnmatchedRsids}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Cover Footer Disclaimer */}
        <p className="mt-12 border-t border-dotted border-[#CFC9BD] pt-4 text-center text-[11px] leading-5 text-[#8A929B]">
          {ui.reportFooterNote}
        </p>
      </section>
      )}

      {/* 2. READING GUIDE & DETECTION LIMITATIONS */}
      {visibleSections.guide && (
      <section id="proofing-sec-guide" className={`${SECTION_PAD} relative print-break-after border-t border-[#DCD7CD] print:border-t-0`}>
        <RegistrationBrackets active={highlightedTarget === 'guide'} />
        <h2 className="font-serif-display mb-7 border-b-[1.5px] border-[#14191F] pb-3 text-[22px] font-normal tracking-[-0.02em] text-[#14191F]">
          {ui.reportGuideTitle}
        </h2>

        {/* Detection Notes */}
        <div className="mb-8 print-avoid-break">
          <h3 className="mb-3 text-sm font-semibold text-[#14191F]">
            {ui.reportDetectionNotesTitle}
          </h3>
          <ul className={`${READING_WIDTH} space-y-2.5`}>
            {readingGuide.detectionNotes.map((note, idx) => (
              <li key={idx} className="flex gap-3">
                <span className="w-6 shrink-0 pt-0.5 text-right font-mono text-xs text-[#8A929B] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-[13.5px] leading-[1.75] text-[#2E3742]">
                  {stripLeadingNumber(note)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Limitations */}
        <div className="mb-8 print-avoid-break">
          <h3 className="mb-3 text-sm font-semibold text-[#14191F]">
            {ui.reportLimitationsTitle}
          </h3>
          <ul className={`${READING_WIDTH} space-y-2.5`}>
            {readingGuide.limitations.map((item, idx) => (
              <li key={idx} className="flex gap-3">
                <span className="w-6 shrink-0 pt-0.5 text-right font-mono text-xs text-[#8A929B] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-[13.5px] leading-[1.75] text-[#2E3742]">
                  {stripLeadingNumber(item)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Risk Legend */}
        <div className="border-y border-[#DCD7CD] py-4 print-avoid-break">
          <h3 className="mb-3 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#5E6873]">
            {ui.reportRiskLegendTitle}
          </h3>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <RiskBadge level="increased" label={ui.riskIncreased} />
              <span className="text-[13px] text-[#2E3742]">
                {readingGuide.riskLegend.increased}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <RiskBadge level="normal" label={ui.riskNormal} />
              <span className="text-[13px] text-[#2E3742]">
                {readingGuide.riskLegend.normal}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <RiskBadge level="decreased" label={ui.riskDecreased} />
              <span className="text-[13px] text-[#2E3742]">
                {readingGuide.riskLegend.decreased}
              </span>
            </div>
          </div>
        </div>

        {/* Bioinformatics & Strand-Alignment QC Specification (Unified with Web UI) */}
        <div className="mt-6 rounded-[6px] border border-[#DCD7CD] bg-[#FAF9F6] px-4 py-3.5 text-[12px] leading-[1.7] text-[#374151] print-avoid-break">
          <div className="font-semibold text-[#14191F]">{ui.reportQcSpecTitle}</div>
          <ul className="mt-1.5 list-disc space-y-1 pl-4">
            <li>
              {ui.reportQcSpecCoord(REFERENCE_GENOME_BUILD)}
              {(matchResult.palindromicCount ?? 0) > 0 && (
                <span className="ml-1.5 font-semibold text-[#B45309]">
                  {ui.reportQcSpecPalindromicNote(matchResult.palindromicCount ?? 0)}
                </span>
              )}
              {(matchResult.reverseStrandCount ?? 0) > 0 && (
                <span className="ml-1.5 font-semibold text-[#BE123C]">
                  {ui.reportQcSpecReverseNote(matchResult.reverseStrandCount ?? 0)}
                </span>
              )}
            </li>
            <li>{ui.reportQcSpecRigor}</li>
          </ul>
        </div>
      </section>
      )}

      {/* 3. CANCER & LOCUS SUMMARY TABLE */}
      {visibleSections.summary && (
      <section id="proofing-sec-summary" className={`${SECTION_PAD} relative print-break-after border-t border-[#DCD7CD] print:border-t-0`}>
        <RegistrationBrackets active={highlightedTarget === 'summary'} />
        <h2 className="font-serif-display mb-6 border-b-[1.5px] border-[#14191F] pb-3 text-[22px] font-normal tracking-[-0.02em] text-[#14191F]">
          {ui.reportSummaryTableTitle}
        </h2>

        <div className="overflow-x-auto">
          <table className="academic-table text-left text-xs sm:text-[13px]">
            <thead className="text-[11.5px] font-semibold text-[#14191F]">
              <tr>
                <th className="px-3.5 py-2.5 text-left">#</th>
                <th className="px-3.5 py-2.5 text-left">{ui.reportColCancer}</th>
                <th className="px-3.5 py-2.5 text-left">{ui.reportColSex}</th>
                <th className="px-3.5 py-2.5 text-left">{ui.reportColMatchedCount}</th>
                <th className="px-3.5 py-2.5 text-left">{ui.reportColRiskBreakdown}</th>
              </tr>
            </thead>
            <tbody>
              {matchResult.matchedCancers.map((group, idx) => (
                <tr key={group.cancer.id}>
                  <td className="px-3.5 py-2.5 font-mono text-[11px] tabular-nums text-[#8A929B]">
                    {String(idx + 1).padStart(2, '0')}
                  </td>
                  <td className="px-3.5 py-2.5 align-middle font-medium text-[#14191F]">
                    <a
                      href={`#report-cancer-${group.cancer.id}`}
                      className="hover:text-[#0E416D] hover:underline"
                    >
                      {getLocalizedCancerName(group.cancer, lang)}
                    </a>
                  </td>
                  <td className="px-3.5 py-2.5 align-middle text-[#5E6873]">
                    {formatSexLabel(group.cancer.applicableSex, ui)}
                  </td>
                  <td className="px-3.5 py-2.5 align-middle font-mono font-semibold tabular-nums text-[#0E416D]">
                    {group.loci.length}
                  </td>
                  <td className="px-3.5 py-2.5 align-middle">
                    <div className="flex flex-wrap gap-1.5">
                      {group.increasedCount > 0 && (
                        <RiskBadge
                          level="increased"
                          label={`↑ ${group.increasedCount}`}
                        />
                      )}
                      {group.normalCount > 0 && (
                        <RiskBadge
                          level="normal"
                          label={`— ${group.normalCount}`}
                        />
                      )}
                      {group.decreasedCount > 0 && (
                        <RiskBadge
                          level="decreased"
                          label={`↓ ${group.decreasedCount}`}
                        />
                      )}
                      {group.unannotatedCount > 0 && (
                        <RiskBadge
                          level="unannotated"
                          label={`${ui.riskUnannotated} ${group.unannotatedCount}`}
                        />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      )}

      {/* 4. DETAILED PER-CANCER INTERPRETATION CHAPTERS */}
      {visibleSections.chapters && (
      <div id="proofing-sec-chapters" className="relative divide-y divide-[#DCD7CD] print:divide-y-0">
        {matchResult.matchedCancers.map((group, idx) => (
          <section
            key={group.cancer.id}
            id={`report-cancer-${group.cancer.id}`}
            className={`${SECTION_PAD} relative print-break-before border-t border-[#DCD7CD] print:border-t-0 print:pb-0`}
          >
            <RegistrationBrackets
              active={
                highlightedTarget === 'chapters' ||
                highlightedTarget === `cancer:${group.cancer.id}`
              }
            />
            {/* Chapter Masthead */}
            <div className="mb-7 border-b-[1.5px] border-[#14191F] pb-5 print-avoid-break print-keep-with-next">
              <div className="mb-2 flex flex-wrap items-center gap-2.5 font-mono text-[11.5px] text-[#5E6873]">
                <span className="font-semibold tracking-[0.04em] text-[#A84B2F]">
                  {ui.reportChapterPrefix(idx + 1)}
                </span>
                <span className="text-[#CFC9BD]">·</span>
                <span>{formatSexLabel(group.cancer.applicableSex, ui)}</span>
                <span className="text-[#CFC9BD]">·</span>
                <span className="tabular-nums">{ui.lociCountLabel(group.loci.length)}</span>
              </div>
              <h2 className="font-serif-display text-[26px] font-normal tracking-[-0.02em] text-[#14191F]">
                {getLocalizedCancerName(group.cancer, lang)}
              </h2>
              <p className={`${READING_WIDTH} mt-2.5 text-[14.5px] leading-[1.8] text-[#2E3742]`}>
                {getLocalizedCancerSummary(group.cancer, lang)}
              </p>
            </div>

            {/* Matched Loci Detail — Academic Three-Line Table */}
            <div className="mb-8">
              <h3 className="mb-3 font-mono text-[11.5px] font-medium uppercase tracking-[0.06em] text-[#5E6873] print-keep-with-next">
                {ui.reportMatchedLociTableTitle}
              </h3>
              <div className="overflow-hidden rounded-[10px] border border-[#E7E3DA]">
                <table className="w-full table-fixed border-collapse text-left">
                  <colgroup>
                    <col className="w-[21%]" />
                    <col className="w-[17%]" />
                    <col className="w-[14%]" />
                    <col className="w-[15%]" />
                    <col className="w-[33%]" />
                  </colgroup>
                  <thead>
                    <tr className="bg-[#F6F4EE] text-[10.5px] font-semibold uppercase leading-snug tracking-[0.04em] text-[#6B7280]">
                      <th className="py-2.5 pl-4 pr-2.5 font-semibold">{ui.reportColGeneLocus}</th>
                      <th className="px-3 py-2.5 font-semibold">
                        {ui.reportColSampleShort} / {ui.reportColRefShort}
                      </th>
                      <th className="px-3 py-2.5 font-semibold">{ui.reportColRiskHint}</th>
                      <th className="px-3 py-2.5 font-semibold">{ui.reportColGrch38Band}</th>
                      <th className="py-2.5 pl-3 pr-4 font-semibold">{ui.reportColGwasEvidence}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE5]">
                    {group.loci.map((loc) => {
                      const meta = getLocusVisualMeta(loc.rsid, group.cancer.id);
                      const ev = meta.evidence;
                                      return (
                        <tr key={`${group.cancer.id}-${loc.rsid}`} className="align-top print-avoid-break">
                          <td className="py-3.5 pl-4 pr-2.5">
                            <div className="text-[14px] font-semibold leading-tight text-[#14191F]">{loc.gene}</div>
                            <div className="mt-1 font-mono text-[11.5px] font-medium text-[#0E416D]">{loc.rsid}</div>
                            <div className="mt-0.5 text-[10px] text-[#9CA3AF]">
                              {formatSourceLocation(loc.sourceLocation, ui)}
                            </div>
                          </td>
                          <td className="px-3 py-3.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono text-[14px] font-semibold text-[#14191F]">
                                {loc.sampleGenotype}
                              </span>
                              {loc.strandStatus === 'reverse_complement' ? (
                                <span className="rounded bg-[#FFE4E6] px-1 py-0.5 text-[9.5px] font-medium text-[#BE123C]">
                                  {ui.reportReverseStrandBadge}
                                </span>
                              ) : loc.isPalindromic ? (
                                <span className="rounded bg-[#FEF3C7] px-1 py-0.5 text-[9.5px] font-medium text-[#B45309]">
                                  A/T·C/G
                                </span>
                              ) : loc.strandStatus === 'forward_match' ? (
                                <span className="text-[10px] text-[#047857]">(+)</span>
                              ) : null}
                            </div>
                            <div className="mt-1 font-mono text-[11px] text-[#9CA3AF]">
                              {ui.reportColRefShort} {loc.referenceGenotype}
                            </div>
                          </td>
                          <td className="px-3 py-3.5">
                            <RiskBadge level={loc.riskLevel} label={loc.riskDisplay} />
                          </td>
                          <td className="px-3 py-3.5">
                            {meta.hasVerifiedCytoband ? (
                              <>
                                <div className="font-mono text-[12.5px] font-semibold text-[#14191F]">{meta.cytoband}</div>
                                {ev ? (
                                  <div className="mt-1 font-mono text-[11px] text-[#6B7280]">
                                    {ev.nonEffectAllele}&gt;{ev.effectAllele} (+)
                                  </div>
                                ) : null}
                              </>
                            ) : (
                              <span className="text-[#C4C4CA]">—</span>
                            )}
                          </td>
                          <td className="py-3.5 pl-3 pr-4">
                            {ev ? (
                              <>
                                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                  <span className="font-mono text-[15px] font-semibold text-[#14191F]">
                                    OR {ev.effectOr.toFixed(2)}
                                  </span>
                                  {ev.ci95 !== '—' ? (
                                    <span className="font-mono text-[11px] text-[#6B7280]">({ev.ci95})</span>
                                  ) : null}
                                </div>
                                <div className="mt-0.5 font-mono text-[11px] text-[#6B7280]">
                                  {formatPValue(ev.pValue, lang)}
                                </div>
                                <div className="mt-1.5 text-[10.5px] leading-[1.45] text-[#6B7280]">
                                  {formatAncestryLabel(ev.ancestry, lang)}
                                </div>
                                <div className="break-all font-mono text-[10px] leading-[1.45] text-[#9CA3AF]">
                                  {ev.citation}
                                </div>
                              </>
                            ) : (
                              <span className="text-[#C4C4CA]">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Numbered Editorial Medical Sections */}
            <div className="divide-y divide-[#EFECE5]">
              {REPORT_MEDICAL_SECTIONS.map(({ key, num }) => (
                <section key={key} className="py-5 first:pt-0">
                  <h3 className="mb-3 flex items-baseline gap-2 print-keep-with-next">
                    <span className="font-mono text-[11.5px] font-medium tracking-[0.06em] text-[#A84B2F] tabular-nums">
                      {num}
                    </span>
                    <span className="font-mono text-[11.5px] text-[#CFC9BD]" aria-hidden="true">
                      /
                    </span>
                    <span className="font-serif-display text-[17px] font-normal text-[#14191F]">
                      {ui.sections[key]}
                    </span>
                  </h3>
                  {key === 'references' ? (
                    <ReferenceList references={getEnglishReferences(group.cancer)} />
                  ) : (
                    <FormattedProse
                      text={(() => {
                        const raw =
                          getLocalizedMonograph(group.cancer, lang)?.[key] ?? group.cancer[key];
                        return group.cancer.id === 'lung_cancer' && key === 'scientific_basis'
                          ? raw.replace(/12q12\.2/g, '22q12.2')
                          : raw;
                      })()}
                    />
                  )}
                </section>
              ))}

              <section className="pt-5 print-avoid-break">
                <h3 className="mb-2.5 flex items-baseline gap-2">
                  <span className="font-mono text-[11.5px] font-medium tracking-[0.06em] text-[#A84B2F] tabular-nums">
                    07
                  </span>
                  <span className="font-mono text-[11.5px] text-[#CFC9BD]" aria-hidden="true">
                    /
                  </span>
                  <span className="font-serif-display text-[17px] font-normal text-[#14191F]">
                    {ui.sections.limitations}
                  </span>
                </h3>
                <ol className="space-y-1.5 text-[12.5px] leading-[1.7] text-[#5E6873]">
                  {(getLocalizedLimitations(lang) ?? group.cancer.limitations).map((lim, lIdx) => (
                    <li key={lIdx} className="flex gap-2.5">
                      <span className="w-5 shrink-0 text-right font-mono text-[11px] text-[#8A929B] tabular-nums">
                        {String(lIdx + 1).padStart(2, '0')}
                      </span>
                      <span>{stripLeadingNumber(lim)}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </section>
        ))}
      </div>
      )}

      {/* 5. OPTIONAL METHODS & GERMLINE QC PROVENANCE APPENDIX (Pro-only, localStorage persisted) */}
      {visibleSections.methodsAppendix && (
      <section
        id="proofing-sec-methods"
        className={`${SECTION_PAD} relative print-break-before border-t border-[#DCD7CD] print:border-t-0`}
      >
        <RegistrationBrackets active={highlightedTarget === 'methodsAppendix'} />
        <div className="mb-6 border-b-[1.5px] border-[#14191F] pb-3 print-avoid-break print-keep-with-next">
          <div className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#5E6873]">
            {methodsCopy.pdfAppendixEyebrow}
          </div>
          <h2 className="font-serif-display mt-1.5 text-[22px] font-normal tracking-[-0.02em] text-[#14191F]">
            {methodsCopy.pdfAppendixTitle}
          </h2>
          <p className="mt-1 font-mono text-[11px] text-[#5E6873]">
            {methodsCopy.pdfAppendixSubtitle}
          </p>
        </div>

        {/* Compact Bilingual Methods Provenance (Active Locale + EN/ZH) */}
        <div className="space-y-4">
          <div className="rounded-[6px] border border-[#DCD7CD] bg-[#FAF9F6] px-4 py-3.5 print-avoid-break">
            <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#14191F]">
              {methodsCopy.pdfAppendixPrimaryLabel}
            </div>
            <p className="mt-1.5 text-[12.5px] leading-[1.75] text-[#2E3742]">
              {STANDARD_METHODS_TEXT[lang].compact}
            </p>
          </div>

          <div className="rounded-[6px] border border-[#DCD7CD] bg-white px-4 py-3.5 print-avoid-break">
            <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#14191F]">
              {methodsCopy.pdfAppendixSecondaryLabel}
            </div>
            <p className="mt-1.5 text-[12px] leading-[1.7] text-[#2E3742]">
              {STANDARD_METHODS_TEXT[lang === 'en' ? 'zh' : 'en'].compact}
            </p>
          </div>
        </div>

        {/* Compact Germline QC & GATK4 Hard-Filter Reference Strip */}
        <div className="mt-5 border-t border-[#DCD7CD] pt-4 print-avoid-break">
          <h3 className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5E6873]">
            {methodsCopy.pdfAppendixQcStripTitle}
          </h3>
          <div className="grid grid-cols-2 gap-2 text-[11.5px] sm:grid-cols-3">
            <div className="rounded-[5px] border border-[#E7E3DA] px-3 py-2">
              <div className="font-mono text-[10px] text-[#5E6873]">
                {methodsCopy.pdfAppendixRefBuildLabel}
              </div>
              <div className="mt-0.5 font-mono font-semibold text-[#14191F]">
                {REFERENCE_GENOME_BUILD} (+)
              </div>
            </div>
            <div className="rounded-[5px] border border-[#E7E3DA] px-3 py-2">
              <div className="font-mono text-[10px] text-[#5E6873]">
                {methodsCopy.pdfAppendixPassLabel}
              </div>
              <div className="mt-0.5 font-mono font-semibold text-[#14191F]">
                DP ≥ 30 · GQ ≥ 30 · VAF 0.35–0.65 / ≥0.85
              </div>
            </div>
            <div className="col-span-2 rounded-[5px] border border-[#E7E3DA] px-3 py-2 sm:col-span-1">
              <div className="font-mono text-[10px] text-[#5E6873]">
                {methodsCopy.pdfAppendixChipLabel}
              </div>
              <div className="mt-0.5 font-mono font-semibold text-[#B45309]">
                VAF 0.10–0.25 · DP/GQ &lt; 20 FAIL
              </div>
            </div>
          </div>

          <div className="mt-2.5 rounded-[5px] border border-[#E7E3DA] bg-[#FAF9F6] px-3 py-2 font-mono text-[11px] leading-[1.6] text-[#2E3742]">
            <span className="font-semibold text-[#14191F]">GATK4 SNP Hard-Filter: </span>
            {GATK4_SNP_HARD_FILTERS.map((rule) => `${rule.metric} ${rule.threshold}`).join(' · ')}
          </div>
        </div>
      </section>
      )}
    </article>
  );
}
