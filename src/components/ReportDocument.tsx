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

  return (
    <article className="print-container a4-paper relative mx-auto w-[794px] max-w-full border border-black/[0.08] bg-white shadow-[0_16px_40px_-12px_rgba(0,0,0,0.12)]">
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
          <div className="flex items-center justify-between border-b-[1.5px] border-[#14191F] pb-4 print-avoid-break">
            <div className="flex items-center gap-2.5">
              <DnaHelix variant="ink" className="h-5 w-5" />
              <div>
                <div className="font-serif-display text-[17px] font-normal tracking-[-0.02em] text-[#14191F]">
                  {ui.brandName}
                </div>
                <div className="font-sans text-[11px] font-medium tracking-[0.06em] text-[#5E6873]">
                  {ui.reportCoverKicker}
                </div>
              </div>
            </div>
            <span className="font-mono text-xs text-[#5E6873] tabular-nums">{dateDisplay}</span>
          </div>

          {/* Editorial Title Block with GRAIL-inspired sequencing barcode accent */}
          <div className="mt-14 print-avoid-break">
            <SequencingBarcodeRule className="mb-5" />
            <h1 className="font-serif-display text-[32px] font-normal leading-[1.18] tracking-[-0.025em] text-[#14191F] sm:text-[38px]">
              {reportTitle}
            </h1>
            <p className="mt-3 text-sm leading-[1.65] text-[#5E6873]">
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
                      lang === 'zh'
                        ? '参考基因组与链向'
                        : lang === 'zh-TW'
                          ? '參考基因體與鏈向'
                          : 'Reference Build & Strand',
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
          <div className="font-semibold text-[#14191F]">
            {lang === 'zh'
              ? '生信坐标系、链向质控与 GWAS 证据标注规范'
              : lang === 'zh-TW'
                ? '生資座標系、鏈向質控與 GWAS 證據標註規範'
                : 'Genomic Build, Strand-Alignment QC & GWAS Evidence Policy'}
          </div>
          <ul className="mt-1.5 list-disc space-y-1 pl-4">
            <li>
              {lang === 'zh'
                ? `参考坐标系：${REFERENCE_GENOME_BUILD}（正链 +）。批量导入比对按基因型字符精确匹配，不执行自动正负链翻转；若样本包含回文位点（A/T、C/G），需由研究者复核测序链向。`
                : lang === 'zh-TW'
                  ? `參考座標系：${REFERENCE_GENOME_BUILD}（正鏈 +）。批次匯入比對按基因型字元精確匹配，不執行自動正負鏈翻轉；若樣本包含迴文位點（A/T、C/G），需由研究者複核定序鏈向。`
                  : `Coordinate system: ${REFERENCE_GENOME_BUILD} (forward + strand). Batch matching compares genotype strings directly without automatic +/- strand flipping; palindromic SNPs (A/T, C/G) require manual strand verification.`}
              {(matchResult.palindromicCount ?? 0) > 0 && (
                <span className="ml-1.5 font-semibold text-[#B45309]">
                  {lang === 'zh'
                    ? `（本次检出 ${matchResult.palindromicCount} 个回文位点，已在明细表标注）`
                    : lang === 'zh-TW'
                      ? `（本次檢出 ${matchResult.palindromicCount} 個迴文位點，已在明細表標註）`
                      : ` (${matchResult.palindromicCount} palindromic SNP(s) flagged below)`}
                </span>
              )}
              {(matchResult.reverseStrandCount ?? 0) > 0 && (
                <span className="ml-1.5 font-semibold text-[#BE123C]">
                  {lang === 'zh'
                    ? `（另检出 ${matchResult.reverseStrandCount} 个疑似反义链 (-) 基因型，请核对测序链向）`
                    : lang === 'zh-TW'
                      ? `（另檢出 ${matchResult.reverseStrandCount} 個疑似反義鏈 (-) 基因型，請核對定序鏈向）`
                      : ` (${matchResult.reverseStrandCount} suspected reverse-strand (-) genotype(s) flagged)`}
                </span>
              )}
            </li>
            <li>
              {lang === 'zh'
                ? '科研严谨性原则：明细表仅展示经核验的 GRCh38 染色体区段与对应癌种经同行评议的 GWAS 统计量（REF>ALT、OR、95% CI、P 值、研究人群与 PMID/DOI）；未核验项统一以 “—” 留空，不展示算法估算值，也不跨癌种复用 OR。'
                : lang === 'zh-TW'
                  ? '科研嚴謹性原則：明細表僅展示經核驗之 GRCh38 染色體區段與對應癌種經同儕審查之 GWAS 統計量（REF>ALT、OR、95% CI、P 值、研究族群與 PMID/DOI）；未核驗項統一以「—」留空，不展示演算法推估值，亦不跨癌種複用 OR。'
                  : 'Scientific rigor policy: Detail tables display only verified GRCh38 cytogenetic bands and cancer-specific peer-reviewed GWAS statistics (REF>ALT, OR, 95% CI, P-value, ancestry, and PMID/DOI); unverified fields remain “—” with zero estimation or cross-cancer OR reuse.'}
            </li>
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
              <div className="overflow-x-auto">
                <table className="academic-table w-full table-fixed text-left text-xs sm:text-[13px]">
                  <colgroup>
                    <col className="w-[21%]" />
                    <col className="w-[12%]" />
                    <col className="w-[9%]" />
                    <col className="w-[15%]" />
                    <col className="w-[13%]" />
                    <col className="w-[30%]" />
                  </colgroup>
                  <thead className="text-[11px] font-semibold text-[#14191F]">
                    <tr>
                      <th className="whitespace-nowrap px-2.5 py-2.5 text-left">{ui.reportColGeneLocus}</th>
                      <th className="whitespace-nowrap px-2.5 py-2.5 text-left">{ui.reportColSampleShort}</th>
                      <th className="whitespace-nowrap px-2.5 py-2.5 text-left">{ui.reportColRefShort}</th>
                      <th className="whitespace-nowrap px-2.5 py-2.5 text-left">{ui.reportColRiskHint}</th>
                      <th className="whitespace-nowrap px-2.5 py-2.5 text-left">{ui.reportColGrch38Band}</th>
                      <th className="whitespace-nowrap px-2.5 py-2.5 text-left">{ui.reportColGwasEvidence}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.loci.map((loc) => {
                      const meta = getLocusVisualMeta(loc.rsid, group.cancer.id);
                      const ev = meta.evidence;
                      return (
                        <tr key={`${group.cancer.id}-${loc.rsid}`}>
                          <td className="px-2.5 py-2.5 align-top">
                            <div className="font-mono text-xs font-semibold leading-snug text-[#14191F]">
                              {loc.gene}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                              <span className="font-mono text-[11px] font-semibold text-[#0E416D]">
                                {loc.rsid}
                              </span>
                              <span className="text-[10px] text-[#71717A]">
                                {formatSourceLocation(loc.sourceLocation, ui)}
                              </span>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-2.5 py-2.5 align-top font-mono text-xs font-semibold text-[#14191F]">
                            <span>{loc.sampleGenotype}</span>
                            {loc.strandStatus === 'reverse_complement' ? (
                              <span
                                title="Suspected reverse (-) strand complement — verify orientation"
                                className="ml-1 rounded bg-[#FFE4E6] px-1 py-0.5 text-[9.5px] font-medium text-[#BE123C]"
                              >
                                {lang === 'zh' ? '反链?' : lang === 'zh-TW' ? '反鏈?' : '(-)?'}
                              </span>
                            ) : loc.isPalindromic ? (
                              <span
                                title="Palindromic A/T or C/G SNP — verify strand orientation"
                                className="ml-1 rounded bg-[#FEF3C7] px-1 py-0.5 text-[9.5px] font-medium text-[#B45309]"
                              >
                                A/T·C/G
                              </span>
                            ) : loc.strandStatus === 'forward_match' ? (
                              <span
                                title="Forward (+) strand matched"
                                className="ml-1 text-[10px] font-normal text-[#047857]"
                              >
                                (+)
                              </span>
                            ) : null}
                          </td>
                          <td className="whitespace-nowrap px-2.5 py-2.5 align-top font-mono text-xs text-[#5E6873]">
                            {loc.referenceGenotype}
                          </td>
                          <td className="whitespace-nowrap px-2.5 py-2.5 align-top">
                            <RiskBadge level={loc.riskLevel} label={loc.riskDisplay} />
                          </td>
                          <td className="px-2.5 py-2.5 align-top font-mono text-[11px] leading-[1.45] text-[#374151]">
                            {meta.hasVerifiedCytoband ? (
                              <div>
                                <div className="font-semibold text-[#14191F]">{meta.cytoband}</div>
                                {ev ? (
                                  <div className="mt-0.5 text-[10.5px] text-[#5E6873]">
                                    {ev.nonEffectAllele}&gt;{ev.effectAllele} (+)
                                  </div>
                                ) : null}
                              </div>
                            ) : (
                              <span className="text-[#9CA3AF]">—</span>
                            )}
                          </td>
                          <td className="px-2.5 py-2.5 align-top text-[11px] leading-[1.45] text-[#374151]">
                            {ev ? (
                              <div className="space-y-0.5">
                                <div className="font-mono text-[11px]">
                                  <span className="font-semibold text-[#14191F]">
                                    OR {ev.effectOr.toFixed(2)}
                                  </span>
                                  {ev.ci95 !== '—' ? (
                                    <span className="ml-1 text-[#5E6873]">({ev.ci95})</span>
                                  ) : null}
                                  {ev.pValue ? (
                                    <span className="text-[#5E6873]">
                                      {' · '}
                                      {formatPValue(ev.pValue, lang)}
                                    </span>
                                  ) : null}
                                </div>
                                <div className="break-words text-[10.5px] text-[#5E6873]">
                                  {formatAncestryLabel(ev.ancestry, lang)} · {ev.citation}
                                </div>
                              </div>
                            ) : (
                              <span className="font-mono text-[#9CA3AF]">—</span>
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
                    <ReferenceList references={group.cancer.references} />
                  ) : (
                    <FormattedProse
                      text={getLocalizedMonograph(group.cancer, lang)?.[key] ?? group.cancer[key]}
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
    </article>
  );
}
