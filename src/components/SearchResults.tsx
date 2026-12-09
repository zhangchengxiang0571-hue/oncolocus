import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  FileSpreadsheet,
  Plus,
  Printer,
  SearchX,
} from 'lucide-react';
import { formatSexLabel, formatSourceLocation, type UIStrings } from '../i18n/ui';
import { getLocalizedCancerName, type LocaleCode } from '../i18n/locales';
import { getLocalizedCancerSummary } from '../i18n/cancerSummaries';
import type { ApplicableSex, KnowledgeBase, LocusEntry, SearchResult } from '../types/knowledge';
import { EASINGS, SPRINGS } from '../lib/motion';
import { BilingualText } from '../ui/BilingualText';
import { CopyButton } from '../ui/CopyButton';
import { CancerPanelSummaryStrip, LocusSpecimenPlate } from '../ui/LocusSpecimenVisual';
import { BTN_PRIMARY, BTN_SECONDARY, RESULTS_WIDTH } from '../ui/tokens';
import { getLocusVisualMeta } from '../utils/locusMetrics';
import { AnimatedOrValue } from './AnimatedOrValue';
import { CancerKnowledgeCard } from './CancerKnowledgeCard';

interface SearchResultsProps {
  kb: KnowledgeBase;
  ui: UIStrings;
  lang: LocaleCode;
  result: SearchResult;
  reportRsids: Set<string>;
  onToggleReportRsid: (rsid: string) => void;
  onChangeQuery: (val: string) => void;
  onSubmitSearch: (query: string) => void;
  onBackHome: () => void;
  onSendRsidsToReport: (rsids: string[]) => void;
}

function removePrintCardClass() {
  document.body.classList.remove('print-card-only');
  window.removeEventListener('afterprint', removePrintCardClass);
}

function CancerUnderlineSwitcher({
  items,
  activeIdx,
  onSelect,
}: {
  items: { id: string; name: string; detail?: string }[];
  activeIdx: number;
  onSelect: (idx: number) => void;
}) {
  return (
    <div
      role="tablist"
      className="no-scrollbar flex items-center gap-6 overflow-x-auto border-b border-black/[0.08]"
    >
      {items.map((it, idx) => {
        const active = idx === activeIdx;
        return (
          <button
            key={it.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(idx)}
            className={`relative inline-flex shrink-0 items-baseline gap-2 whitespace-nowrap pb-3 pt-1 text-[14px] transition-colors ${
              active
                ? 'font-semibold text-[#0F1115]'
                : 'font-normal text-[#6B7280] hover:text-[#0F1115]'
            }`}
          >
            <span>{it.name}</span>
            {it.detail && (
              <span className="font-mono text-[12px] font-normal text-[#71717A] tabular-nums">
                {it.detail}
              </span>
            )}
            {active && (
              <motion.span
                layoutId="search-cancer-underline"
                transition={SPRINGS.layout}
                className="absolute inset-x-0 bottom-[-1px] h-[2px] rounded-full bg-[#111113]"
                aria-hidden="true"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

function LociTable({
  ui,
  loci,
  filterCancerId,
  filterGene,
  reportRsids,
  onToggleReportRsid,
  onClickRsid,
}: {
  ui: UIStrings;
  loci: LocusEntry[];
  filterCancerId?: string;
  filterGene?: string;
  reportRsids: Set<string>;
  onToggleReportRsid: (rsid: string) => void;
  onClickRsid: (rsid: string) => void;
}) {
  const showCancerCol = !filterCancerId;
  const rows = loci.flatMap((locus) =>
    locus.associations
      .filter((a) => {
        if (filterCancerId && a.cancerId !== filterCancerId) return false;
        if (filterGene && a.gene.toLowerCase() !== filterGene.toLowerCase()) return false;
        return true;
      })
      .map((a) => ({ rsid: locus.rsid, assoc: a, totalCancers: locus.associations.length }))
  );

  return (
    <section className="py-8">
      <div className="mb-3.5 flex items-baseline justify-between gap-3">
        <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#0F1115]">
          {ui.recordedLociTitle}
        </h2>
        <span className="font-mono text-xs text-[#71717A] tabular-nums">
          {ui.lociCountLabel(rows.length)}
        </span>
      </div>
      <div className="overflow-x-auto border-y border-black/[0.08]">
        <table className="w-full border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b border-black/[0.08] text-[12.5px] font-medium tracking-[0.01em] text-[#52525B]">
              <th className="py-2.5 pl-2 pr-3">{ui.reportColRsid}</th>
              <th className="px-3 py-2.5">{ui.reportColGene}</th>
              {showCancerCol && <th className="px-3 py-2.5">{ui.reportColCancer}</th>}
              <th className="px-3 py-2.5">{ui.referenceGenotypeLabel}</th>
              <th className="px-3 py-2.5">{ui.applicableSexLabel}</th>
              <th className="px-3 py-2.5">{ui.sourceLocationLabel}</th>
              <th className="py-2.5 pl-3 pr-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/[0.08]">
            {rows.map(({ rsid, assoc, totalCancers }) => {
              const inReport = reportRsids.has(rsid.toLowerCase());
              return (
                <tr
                  key={`${rsid}-${assoc.cancerId}`}
                  tabIndex={0}
                  onClick={() => onClickRsid(rsid)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onClickRsid(rsid);
                    }
                  }}
                  aria-label={`${rsid} ${assoc.gene} ${assoc.cancerName}`}
                  className="cursor-pointer transition-colors hover:bg-[#F7F7F8]"
                >
                  <td className="py-3.5 pl-2 pr-3">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[14px] font-semibold text-[#0F1115]">
                      {rsid}
                      {totalCancers > 1 && (
                        <span className="font-mono text-[12.5px] font-normal text-[#71717A]">
                          ×{totalCancers}
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 font-mono text-[13.5px] font-medium text-[#0F1115]">
                    {assoc.gene}
                  </td>
                  {showCancerCol && (
                    <td className="px-3 py-3.5 text-[14px] text-[#52525B]">{assoc.cancerName}</td>
                  )}
                  <td className="px-3 py-3.5 font-mono text-[13px] text-[#0F1115] tabular-nums">
                    {assoc.referenceGenotype}
                  </td>
                  <td className="px-3 py-3.5 text-[13px] text-[#52525B]">
                    {formatSexLabel(assoc.applicableSex, ui)}
                  </td>
                  <td className="px-3 py-3.5 text-[13px] text-[#71717A]">
                    {formatSourceLocation(assoc.sourceLocation, ui)}
                  </td>
                  <td className="py-3 pl-3 pr-2 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleReportRsid(rsid);
                        }}
                        className={`no-print inline-flex h-7 items-center gap-1 rounded-full px-2.5 font-mono text-[12px] font-medium transition-colors ${
                          inReport
                            ? 'bg-[#ECFDF5] text-[#047857]'
                            : 'bg-[#F7F7F8] text-[#0F1115] hover:bg-[#111113] hover:text-white'
                        }`}
                      >
                        {inReport ? (
                          <Check className="h-3 w-3" strokeWidth={2} />
                        ) : (
                          <Plus className="h-3 w-3" strokeWidth={2} />
                        )}
                        <span className="hidden sm:inline">
                          {inReport ? ui.addedToReport : ui.addToReport}
                        </span>
                      </button>
                      <CopyButton text={rsid} ui={ui} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const SexText = ({ sex, ui }: { sex: ApplicableSex; ui: UIStrings }) => (
  <>{formatSexLabel(sex, ui)}</>
);

export function SearchResults({
  kb,
  ui,
  lang,
  result,
  reportRsids,
  onToggleReportRsid,
  onChangeQuery,
  onSubmitSearch,
  onBackHome,
  onSendRsidsToReport,
}: SearchResultsProps) {
  const printTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (printTimerRef.current !== null) window.clearTimeout(printTimerRef.current);
      removePrintCardClass();
    },
    []
  );

  const jumpToRsid = (rsid: string) => {
    onChangeQuery(rsid);
    onSubmitSearch(rsid);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exportCardPdf = () => {
    window.print();
  };

  return (
    <div className="print-area print-card-root relative z-10 pb-20">
      <main className={`${RESULTS_WIDTH} px-5 pt-6 sm:px-8 print:px-0 print:pt-0`}>
        {result.kind === 'rsid' && (
          <RsidResultView
            kb={kb}
            ui={ui}
            lang={lang}
            locus={result.locus}
            inReport={reportRsids.has(result.locus.rsid.toLowerCase())}
            onToggleReport={() => onToggleReportRsid(result.locus.rsid)}
            onExportCardPdf={exportCardPdf}
            onClickGene={jumpToRsid}
            onClickRsid={jumpToRsid}
          />
        )}
        {result.kind === 'multi_rsid' && (
          <MultiRsidResultView
            ui={ui}
            result={result}
            onClickRsid={jumpToRsid}
            onClickCancer={jumpToRsid}
            onSendToReport={() =>
              onSendRsidsToReport(result.matchedLoci.map((l) => l.rsid))
            }
          />
        )}
        {result.kind === 'gene' && (
          <GeneResultView
            key={`gene:${result.gene.gene}`}
            kb={kb}
            ui={ui}
            lang={lang}
            result={result}
            reportRsids={reportRsids}
            onToggleReportRsid={onToggleReportRsid}
            onClickRsid={jumpToRsid}
          />
        )}
        {result.kind === 'cancer' && (
          <CancerResultView
            kb={kb}
            ui={ui}
            lang={lang}
            result={result}
            reportRsids={reportRsids}
            onToggleReportRsid={onToggleReportRsid}
            onClickRsid={jumpToRsid}
          />
        )}
        {result.kind === 'not_found' && (
          <NotFoundView
            ui={ui}
            result={result}
            onPick={jumpToRsid}
            onBackHome={onBackHome}
          />
        )}
      </main>
    </div>
  );
}

function NotFoundView({
  ui,
  result,
  onPick,
  onBackHome,
}: {
  ui: UIStrings;
  result: Extract<SearchResult, { kind: 'not_found' }>;
  onPick: (q: string) => void;
  onBackHome: () => void;
}) {
  return (
    <section className="border-t border-black/[0.08] py-16 text-center">
      <SearchX className="mx-auto h-6 w-6 text-[#9CA3AF]" strokeWidth={1.65} />
      <h2 className="mt-4 text-[20px] font-semibold text-[#0F1115]">
        {ui.notFoundTitle}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-[1.7] text-[#6B7280]">
        {ui.notFoundDesc(result.query)}
      </p>
      {result.suggestions.length > 0 && (
        <div className="mt-7">
          <p className="mb-3 text-xs text-[#9CA3AF]">{ui.notFoundSuggestionsTitle}</p>
          <div className="flex flex-wrap justify-center gap-2">
            {result.suggestions.map((s) => (
              <button
                key={`${s.kind}-${s.value}`}
                type="button"
                onClick={() => onPick(s.value)}
                className="rounded-full border border-black/[0.08] bg-[#F7F7F8] px-3.5 py-1.5 text-xs font-medium text-[#0F1115] transition-colors hover:border-black/[0.2] hover:bg-white"
              >
                <span className={s.kind !== 'cancer' ? 'font-mono font-semibold' : ''}>
                  {s.label}
                </span>
                <span className="ml-1.5 text-[#6B7280]">{s.subtitle}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <button type="button" onClick={onBackHome} className={`${BTN_SECONDARY} mt-8`}>
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.65} />
        {ui.backToHome}
      </button>
    </section>
  );
}

function MultiRsidResultView({
  ui,
  result,
  onClickRsid,
  onClickCancer,
  onSendToReport,
}: {
  ui: UIStrings;
  result: Extract<SearchResult, { kind: 'multi_rsid' }>;
  onClickRsid: (rsid: string) => void;
  onClickCancer: (cancerName: string) => void;
  onSendToReport: () => void;
}) {
  return (
    <div>
      <header className="border-b border-black/[0.08] pb-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#0F1115] sm:text-[28px]">
              {ui.multiRsidTitle(result.matchedLoci.length, result.requestedRsids.length)}
            </h1>
            <p className="mt-2 text-sm leading-[1.6] text-[#6B7280]">
              {ui.multiRsidMatchedSummary(result.cancerGroups.length)}
            </p>
          </div>
          {result.matchedLoci.length > 0 && (
            <button type="button" onClick={onSendToReport} className={`${BTN_PRIMARY} no-print`}>
              <FileSpreadsheet className="h-4 w-4" strokeWidth={1.65} />
              <span>{ui.multiRsidSendToReport}</span>
            </button>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-black/[0.08] pt-4">
          {result.matchedLoci.map((l) => (
            <button
              key={l.rsid}
              type="button"
              onClick={() => onClickRsid(l.rsid)}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-[#F7F7F8] px-3 py-1 font-mono text-xs font-semibold text-[#0F1115] transition-colors hover:bg-[#111113] hover:text-white"
            >
              <span>{l.rsid}</span>
              <span className="text-[12px] font-normal opacity-60">
                {l.associations.length}
              </span>
            </button>
          ))}
          {result.unmatchedRsids.length > 0 && (
            <span className="ml-auto flex flex-wrap items-center gap-1.5 text-xs text-[#9CA3AF]">
              <span>{ui.multiRsidUnmatchedLabel}:</span>
              {result.unmatchedRsids.map((id) => (
                <code key={id} className="font-mono text-[12px] text-[#6B7280]">
                  {id}
                </code>
              ))}
            </span>
          )}
        </div>
      </header>

      {result.cancerGroups.length === 0 ? (
        <div className="py-12 text-center text-sm text-[#6B7280]">{ui.noMatchedAlert}</div>
      ) : (
        <div className="divide-y divide-black/[0.08]">
          {result.cancerGroups.map((group) => (
            <section key={group.cancer.id} className="py-7">
              <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onClickCancer(group.cancer.name)}
                  className="text-left text-[19px] font-semibold tracking-[-0.015em] text-[#0F1115] underline decoration-black/0 underline-offset-4 transition-colors hover:decoration-black/35"
                >
                  {group.cancer.name}
                </button>
                <div className="flex items-center gap-3 font-mono text-xs text-[#9CA3AF]">
                  <span>{formatSexLabel(group.cancer.applicableSex, ui)}</span>
                  <span>·</span>
                  <span className="text-[#0F1115]">{ui.lociCountLabel(group.items.length)}</span>
                </div>
              </div>

              <div className="overflow-x-auto border-y border-black/[0.08]">
                <table className="w-full border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-black/[0.08] text-[12px] font-medium text-[#9CA3AF]">
                      <th className="px-3 py-2">{ui.reportColRsid}</th>
                      <th className="px-3 py-2">{ui.reportColGene}</th>
                      <th className="px-3 py-2">{ui.referenceGenotypeLabel}</th>
                      <th className="px-3 py-2">{ui.sourceLocationLabel}</th>
                      <th className="px-3 py-2"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.08]">
                    {group.items.map((item) => (
                      <tr
                        key={`${group.cancer.id}-${item.rsid}`}
                        onClick={() => onClickRsid(item.rsid)}
                        className="cursor-pointer transition-colors hover:bg-[#F7F7F8]"
                      >
                        <td className="px-3 py-2.5 font-mono font-semibold text-[#0F1115]">
                          {item.rsid}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[#0F1115]">{item.gene}</td>
                        <td className="px-3 py-2.5 font-mono text-xs text-[#0F1115]">
                          {item.referenceGenotype}
                        </td>
                        <td className="px-3 py-2.5 text-xs text-[#6B7280]">{item.sourceLocation}</td>
                        <td className="px-3 py-2.5 text-right">
                          <CopyButton text={item.rsid} ui={ui} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function RsidResultView({
  kb,
  ui,
  lang,
  locus,
  inReport,
  onToggleReport,
  onExportCardPdf,
  onClickGene,
  onClickRsid,
}: {
  kb: KnowledgeBase;
  ui: UIStrings;
  lang: LocaleCode;
  locus: LocusEntry;
  inReport: boolean;
  onToggleReport: () => void;
  onExportCardPdf: () => void;
  onClickGene: (gene: string) => void;
  onClickRsid: (rsid: string) => void;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const lastCancerIdRef = useRef<string | null>(null);
  const reduced = useReducedMotion();

  const safeIdx = Math.min(selectedIdx, locus.associations.length - 1);
  const active = locus.associations[safeIdx];
  const activeCancer = kb.cancers[active.cancerId];
  const multi = locus.associations.length > 1;
  const meta = getLocusVisualMeta(locus, active.cancerId);
  const evidence = meta.evidence;
  const isHighOr = evidence !== null && meta.effectOr >= 1.6;
  const isProtectiveOr = evidence !== null && meta.effectOr < 1.0;

  useEffect(() => {
    lastCancerIdRef.current = active.cancerId;
  }, [active.cancerId]);

  useEffect(() => {
    const prevCancerId = lastCancerIdRef.current;
    if (prevCancerId) {
      const matchIdx = locus.associations.findIndex((a) => a.cancerId === prevCancerId);
      if (matchIdx >= 0) {
        setSelectedIdx(matchIdx);
        return;
      }
    }
    setSelectedIdx(0);
  }, [locus.rsid, locus.associations]);

  return (
    <article>
      <header className="border-b border-black/[0.08] pb-7">
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_356px]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="font-serif-display text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#0F1115] sm:text-[36px]">
                <button
                  type="button"
                  onClick={() => onClickRsid(activeCancer.name)}
                  className="text-left underline decoration-black/0 underline-offset-4 transition-colors hover:decoration-black/30"
                >
                  <BilingualText
                    primary={getLocalizedCancerName(activeCancer, lang)}
                    en={activeCancer.nameEn}
                    locale={lang}
                    enClassName="ml-2.5 font-sans text-[14px] font-normal text-[#9CA3AF] tracking-wide"
                  />
                </button>
              </h1>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[15px] font-semibold text-[#111113] tabular-nums">
                {locus.rsid}
              </span>
              <CopyButton text={locus.rsid} ui={ui} />
              {meta.hasVerifiedCytoband && (
                <>
                  <span className="text-[#D1D5DB]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-data text-xs font-medium text-[#52525B]">
                    GRCh38 {meta.cytoband}
                  </span>
                </>
              )}
              {evidence && (
                <>
                  <span className="text-[#D1D5DB]" aria-hidden="true">
                    ·
                  </span>
                  <AnimatedOrValue
                    value={evidence.effectOr}
                    prefix={`OR (${evidence.effectAllele}/${evidence.nonEffectAllele}) `}
                    suffix="×"
                    className={`text-[13.5px] font-semibold ${
                      isHighOr
                        ? 'text-[#E11D48]'
                        : isProtectiveOr
                          ? 'text-[#0D9488]'
                          : 'text-[#0F1115]'
                    }`}
                  />
                  <span className="font-data text-[12px] text-[#52525B]">
                    {evidence.citation}
                  </span>
                </>
              )}
              <span className="text-[#D1D5DB]" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-xs text-[#6B7280]">
                {ui.associatedCancersCount(locus.associations.length)}
              </span>

              <div className="no-print ml-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={onToggleReport}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors ${
                    inReport
                      ? 'bg-[#ECFDF5] text-[#047857]'
                      : 'btn-black-sheen'
                  }`}
                >
                  {inReport ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2} />
                  ) : (
                    <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  )}
                  <span>{inReport ? ui.addedToReport : ui.addToReport}</span>
                </button>

                <button
                  type="button"
                  onClick={onExportCardPdf}
                  className={`${BTN_SECONDARY} h-8 px-3`}
                  title={ui.exportCardPdf}
                >
                  <Printer className="h-3.5 w-3.5" strokeWidth={1.65} />
                  <span className="hidden sm:inline">{ui.exportCardPdf}</span>
                </button>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-black/[0.08] pt-5 sm:grid-cols-4">
              <div>
                <dt className="text-[12px] font-medium text-[#9CA3AF]">{ui.geneLabel}</dt>
                <dd className="mt-1 flex flex-wrap items-center gap-1">
                  {locus.genes.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => onClickGene(g)}
                      className="font-mono text-[13.5px] font-semibold text-[#0F1115] underline decoration-black/20 underline-offset-4 hover:decoration-[#111113]"
                    >
                      {g}
                    </button>
                  ))}
                </dd>
              </div>

              <div>
                <dt className="text-[12px] font-medium text-[#9CA3AF]">{ui.referenceGenotypeLabel}</dt>
                <dd className="mt-1 font-mono text-[13.5px] font-semibold text-[#0F1115] tabular-nums">
                  {active.referenceGenotype}
                </dd>
              </div>

              <div>
                <dt className="text-[12px] font-medium text-[#9CA3AF]">{ui.applicableSexLabel}</dt>
                <dd className="mt-1 text-[13.5px] font-medium text-[#0F1115]">
                  <SexText sex={active.applicableSex} ui={ui} />
                </dd>
              </div>

              <div>
                <dt className="text-[12px] font-medium text-[#9CA3AF]">{ui.sourceLocationLabel}</dt>
                <dd className="mt-1 text-[13.5px] font-medium text-[#0F1115]">
                  {formatSourceLocation(active.sourceLocation, ui)}
                </dd>
              </div>
            </dl>
          </div>

          <LocusSpecimenPlate
            kb={kb}
            ui={ui}
            locus={locus}
            activeAssoc={active}
            cancer={activeCancer}
            onSelectRsid={onClickRsid}
          />
        </div>

        {multi && (
          <div className="mt-6">
            <p className="mb-2.5 text-xs text-[#6B7280]">
              {ui.relatedCancersSummary(locus.associations.length)}
            </p>
            <CancerUnderlineSwitcher
              items={locus.associations.map((a) => ({
                id: a.cancerId,
                name: a.cancerName,
                detail: `${a.gene} · ${a.referenceGenotype}`,
              }))}
              activeIdx={safeIdx}
              onSelect={setSelectedIdx}
            />
          </div>
        )}
      </header>

      <motion.div
        key={`${locus.rsid}-${activeCancer.id}`}
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.2, ease: EASINGS.smoothOut }}
      >
        <CancerKnowledgeCard
          cancer={activeCancer}
          ui={ui}
          lang={lang}
          showOverview
          kb={kb}
          activeRsid={locus.rsid}
          onSelectRsid={onClickRsid}
        />
      </motion.div>
    </article>
  );
}

function GeneResultView({
  kb,
  ui,
  lang,
  result,
  reportRsids,
  onToggleReportRsid,
  onClickRsid,
}: {
  kb: KnowledgeBase;
  ui: UIStrings;
  lang: LocaleCode;
  result: Extract<SearchResult, { kind: 'gene' }>;
  reportRsids: Set<string>;
  onToggleReportRsid: (rsid: string) => void;
  onClickRsid: (rsid: string) => void;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const safeIdx = Math.min(selectedIdx, result.cancers.length - 1);
  const activeCancer = result.cancers[safeIdx];

  return (
    <article>
      <header className="border-b border-black/[0.08] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h1 className="font-mono text-[26px] font-semibold leading-none tracking-[-0.02em] text-[#0F1115] sm:text-[30px]">
              {result.gene.gene}
            </h1>
            <CopyButton text={result.gene.gene} ui={ui} />
          </div>
          <div className="flex items-center gap-3 font-mono text-xs text-[#6B7280]">
            <span className="text-[#0F1115]">{ui.lociCountLabel(result.loci.length)}</span>
            <span>·</span>
            <span>{ui.associatedCancersCount(result.cancers.length)}</span>
          </div>
        </div>
      </header>

      <div className="border-b border-black/[0.08]">
        <LociTable
          ui={ui}
          loci={result.loci}
          filterGene={result.gene.gene}
          reportRsids={reportRsids}
          onToggleReportRsid={onToggleReportRsid}
          onClickRsid={onClickRsid}
        />
      </div>

      <section className="pt-8">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-[#0F1115]">
            {activeCancer.name}
          </h2>
          <span className="font-mono text-xs text-[#9CA3AF]">{ui.associatedCancersTitle}</span>
        </div>
        {result.cancers.length > 1 && (
          <CancerUnderlineSwitcher
            items={result.cancers.map((c) => ({ id: c.id, name: c.name }))}
            activeIdx={safeIdx}
            onSelect={setSelectedIdx}
          />
        )}
        <CancerKnowledgeCard
          key={activeCancer.id}
          cancer={activeCancer}
          ui={ui}
          lang={lang}
          showOverview
          kb={kb}
          onSelectRsid={onClickRsid}
        />
      </section>
    </article>
  );
}

function CancerResultView({
  kb,
  ui,
  lang,
  result,
  reportRsids,
  onToggleReportRsid,
  onClickRsid,
}: {
  kb: KnowledgeBase;
  ui: UIStrings;
  lang: LocaleCode;
  result: Extract<SearchResult, { kind: 'cancer' }>;
  reportRsids: Set<string>;
  onToggleReportRsid: (rsid: string) => void;
  onClickRsid: (rsid: string) => void;
}) {
  const c = result.cancer;
  return (
    <article>
      <header className="border-b border-black/[0.08] pb-7">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="font-serif-display text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#0F1115] sm:text-[36px]">
              <BilingualText
                primary={getLocalizedCancerName(c, lang)}
                en={c.nameEn}
                locale={lang}
                enClassName="ml-2.5 font-sans text-[14px] font-normal text-[#9CA3AF] tracking-wide"
              />
            </h1>
          </div>
          <div className="flex items-center gap-3 font-mono text-xs text-[#6B7280]">
            <span className="text-[#0F1115]">{ui.lociCountLabel(result.loci.length)}</span>
            <span>·</span>
            <span>
              <SexText sex={c.applicableSex} ui={ui} />
            </span>
          </div>
        </div>
        <p className="mt-4 max-w-[66ch] text-[16px] leading-[1.85] text-[#27272A]">
          {getLocalizedCancerSummary(c, lang)}
        </p>
        <CancerPanelSummaryStrip ui={ui} cancer={c} loci={result.loci} />
      </header>

      <div className="border-b border-black/[0.08]">
        <LociTable
          ui={ui}
          loci={result.loci}
          filterCancerId={c.id}
          reportRsids={reportRsids}
          onToggleReportRsid={onToggleReportRsid}
          onClickRsid={onClickRsid}
        />
      </div>

      <CancerKnowledgeCard
        key={c.id}
        cancer={c}
        ui={ui}
        lang={lang}
        showOverview={false}
        kb={kb}
        onSelectRsid={onClickRsid}
      />
    </article>
  );
}
