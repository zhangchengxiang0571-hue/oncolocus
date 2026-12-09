import { AlertCircle, ArrowLeft, ArrowRight, Info, ShieldCheck } from 'lucide-react';
import type {
  BatchMatchResult,
  CancerEntry,
  KnowledgeBase,
  MatchedCancerGroup,
  RiskLevel,
  SearchSuggestion,
} from '../types/knowledge';
import { getLocalizedCancerName, type LocaleCode } from '../i18n/locales';
import { getLocusVisualMeta } from '../utils/locusMetrics';
import { RiskSpectrum, orToSpectrum } from '../ui/Editorial';
import { getCancerScreeningMeta } from './cancerScreeningMeta';
import { AddSheetButton, GlossaryTip, RiskPill, SexBadge, SoftCard } from './ConsumerUI';
import { getConsumerUI } from './consumerI18n';

export type ConsumerResultPayload =
  | {
      kind: 'match';
      title: string;
      subtitle?: string;
      match: BatchMatchResult;
      source: 'import' | 'paste' | 'sample';
    }
  | {
      kind: 'cancers';
      title: string;
      cancers: CancerEntry[];
      matchedTerms: string[];
      via: 'synonym' | 'cancer' | 'gene';
    }
  | { kind: 'not_found'; query: string; suggestions: SearchSuggestion[] };

interface ConsumerResultViewProps {
  kb: KnowledgeBase;
  lang: LocaleCode;
  payload: ConsumerResultPayload;
  onBack: () => void;
  onOpenDetail: (cancerId: string) => void;
  onAddToSheet: (cancerIds: string[]) => void;
  onRetrySearch: (query: string) => void;
  onOpenSheet: () => void;
  sheetIds: string[];
}

function RiskScale({ items, lang }: { items: Array<{ or: number | null; level: RiskLevel }>; lang: LocaleCode }) {
  const ui = getConsumerUI(lang);
  const markers = items.map((item) => ({
    position: orToSpectrum(item.or, item.level),
    level: item.level,
  }));
  return (
    <RiskSpectrum
      markers={markers}
      tone="mono"
      labels={[ui.scaleBelowAvg, ui.scaleAvg, ui.scaleAboveAvg]}
    />
  );
}

function ProfessionalDetails({ group, lang }: { group: MatchedCancerGroup; lang: LocaleCode }) {
  const ui = getConsumerUI(lang);
  return (
    <details className="group mt-4 rounded-[10px] border border-black/[0.06] bg-white px-4 py-3">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[12px] font-medium text-[#6B7280] [&::-webkit-details-marker]:hidden">
        <span>{ui.proLociTitle}</span>
        <span className="font-mono text-[11px] text-[#9CA3AF] group-open:hidden">+</span>
        <span className="hidden font-mono text-[11px] text-[#9CA3AF] group-open:inline">−</span>
      </summary>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="border-b border-black/[0.10] text-[10.5px] uppercase tracking-[0.08em] text-[#9CA3AF]">
              <th className="py-2 pr-3 font-medium">{ui.thLocus}</th>
              <th className="py-2 pr-3 font-medium">{ui.thGene}</th>
              <th className="py-2 pr-3 font-medium">{ui.thResult}</th>
              <th className="py-2 pr-3 font-medium">{ui.thRef}</th>
              <th className="py-2 pr-3 font-medium">{ui.thOr}</th>
              <th className="py-2 pr-3 font-medium">{ui.thPValue}</th>
              <th className="py-2 font-medium">{ui.thCitation}</th>
            </tr>
          </thead>
          <tbody>
            {group.loci.map((item) => {
              const evidence = getLocusVisualMeta(item.rsid, group.cancer.id).evidence;
              return (
                <tr key={`${group.cancer.id}-${item.rsid}`} className="border-b border-black/[0.05] align-top text-[11.5px] text-[#4B5563]">
                  <td className="py-2 pr-3 font-mono text-[#0F1115]">{item.rsid}</td>
                  <td className="py-2 pr-3">{item.gene}</td>
                  <td className="py-2 pr-3 font-mono">{item.sampleGenotype}</td>
                  <td className="py-2 pr-3 font-mono">{item.referenceGenotype}</td>
                  <td className="py-2 pr-3 font-mono">
                    {evidence ? `${evidence.effectOr.toFixed(2)} (${evidence.ci95})` : '—'}
                  </td>
                  <td className="py-2 pr-3 font-mono">{evidence?.pValue ?? '—'}</td>
                  <td className="py-2 font-mono">{evidence?.citation ?? '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function MatchGroupCard({
  group,
  lang,
  added,
  onAdd,
  onOpenDetail,
}: {
  group: MatchedCancerGroup;
  lang: LocaleCode;
  added: boolean;
  onAdd: () => void;
  onOpenDetail: () => void;
}) {
  const ui = getConsumerUI(lang);
  const meta = getCancerScreeningMeta(group.cancer.id, lang);
  const riskLevel: RiskLevel =
    group.increasedCount > 0 ? 'increased' : group.decreasedCount > 0 ? 'decreased' : group.normalCount > 0 ? 'normal' : 'unannotated';
  const scaleItems = group.loci.map((item) => ({
    or: getLocusVisualMeta(item.rsid, group.cancer.id).evidence?.effectOr ?? null,
    level: item.riskLevel,
  }));

  return (
    <SoftCard className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[18px] font-semibold tracking-[-0.015em]">{getLocalizedCancerName(group.cancer, lang)}</h3>
            <SexBadge sex={group.cancer.applicableSex} lang={lang} />
            <RiskPill level={riskLevel} short lang={lang} />
          </div>
          <p className="mt-1.5 text-[13px] leading-[1.65] text-[#6B7280]">{meta?.oneLiner ?? group.cancer.overview}</p>
        </div>
        <button
          type="button"
          onClick={onOpenDetail}
          className="inline-flex h-9 shrink-0 items-center text-[12.5px] font-medium text-[#52525B] hover:text-[#0F1115] hover:underline"
        >
          {ui.btnViewDetail}
        </button>
      </div>

      <RiskScale items={scaleItems} lang={lang} />

      <div className="mt-4 rounded-[8px] border border-black/[0.07] bg-white px-4 py-3">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#52525B]" strokeWidth={1.8} />
          <div>
            <p className="text-[13px] font-semibold text-[#0F1115]">{ui.suggestedScreeningPrefix}{meta?.screeningAction.exam ?? ui.consultSpecialist}</p>
            <p className="mt-1 text-[12px] leading-[1.6] text-[#6B7280]">{meta?.screeningAction.audience}</p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-[#71717A]">
          {ui.lociSummary(group.loci.length, group.increasedCount, group.decreasedCount)}
        </p>
        <AddSheetButton added={added} onClick={onAdd} lang={lang} />
      </div>

      <ProfessionalDetails group={group} lang={lang} />
    </SoftCard>
  );
}

function PlainCancerCard({
  cancer,
  kb,
  lang,
  added,
  onAdd,
  onOpenDetail,
}: {
  cancer: CancerEntry;
  kb: KnowledgeBase;
  lang: LocaleCode;
  added: boolean;
  onAdd: () => void;
  onOpenDetail: () => void;
}) {
  const ui = getConsumerUI(lang);
  const meta = getCancerScreeningMeta(cancer.id, lang);
  const loci = cancer.rsids.map((rsid) => kb.loci[rsid.toLowerCase()]).filter(Boolean);
  return (
    <SoftCard className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[18px] font-semibold tracking-[-0.015em]">{getLocalizedCancerName(cancer, lang)}</h3>
            <SexBadge sex={cancer.applicableSex} lang={lang} />
          </div>
          <p className="mt-1.5 text-[13px] leading-[1.65] text-[#6B7280]">{meta?.oneLiner ?? cancer.overview}</p>
        </div>
        <button type="button" onClick={onOpenDetail} className="inline-flex h-9 shrink-0 items-center text-[12.5px] font-medium text-[#52525B] hover:text-[#0F1115] hover:underline">{ui.btnViewDetail}</button>
      </div>
      <div className="mt-4 rounded-[8px] border border-black/[0.07] bg-white px-4 py-3">
        <p className="text-[13px] font-semibold">{ui.suggestedScreeningPrefix}{meta?.screeningAction.exam ?? ui.consultSpecialist}</p>
        <p className="mt-1 text-[12px] leading-[1.6] text-[#6B7280]">{meta?.screeningAction.audience}</p>
      </div>
      <details className="group mt-3 rounded-[10px] border border-black/[0.06] bg-white px-4 py-3">
        <summary className="cursor-pointer list-none text-[12px] font-medium text-[#6B7280]">{ui.viewRecordedLoci(loci.length)}</summary>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {loci.slice(0, 24).map((locus) => (
            <span key={locus.rsid} className="rounded-full border border-black/[0.07] bg-white px-2 py-1 font-mono text-[10.5px] text-[#52525B]">
              {locus.rsid} · {locus.genes[0]}
            </span>
          ))}
          {loci.length > 24 && <span className="px-1 py-1 text-[10.5px] text-[#9CA3AF]">{ui.moreLociTotal(loci.length)}</span>}
        </div>
      </details>
      <div className="mt-4 flex justify-end">
        <AddSheetButton added={added} onClick={onAdd} lang={lang} />
      </div>
    </SoftCard>
  );
}

export function ConsumerResultView({
  kb,
  lang,
  payload,
  onBack,
  onOpenDetail,
  onAddToSheet,
  onRetrySearch,
  onOpenSheet,
  sheetIds,
}: ConsumerResultViewProps) {
  const ui = getConsumerUI(lang);
  const match = payload.kind === 'match' ? payload.match : null;
  const groups = match?.matchedCancers ?? [];
  const attentionGroups = groups.filter((group) => group.increasedCount > 0);
  const otherGroups = groups.filter((group) => group.increasedCount === 0);
  const plainCancers = payload.kind === 'cancers' ? payload.cancers : [];
  const allIds = payload.kind === 'cancers' ? plainCancers.map((cancer) => cancer.id) : groups.map((group) => group.cancer.id);
  const addedCount = allIds.filter((id) => sheetIds.includes(id)).length;
  const increasedTotal = groups.reduce((sum, group) => sum + group.increasedCount, 0);

  return (
    <main className="mx-auto w-full max-w-[960px] px-5 pb-16 pt-24 text-[#0F1115] sm:px-8">
      <div className="w-full">
        <div className="no-print mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label={ui.backToWorkbench}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/[0.08] bg-white/85 text-[#6B7280] backdrop-blur-md transition-colors hover:bg-white hover:text-[#0F1115]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.65} />
          </button>
          <span className="text-[12.5px] font-medium text-[#71717A]">{ui.backToWorkbench}</span>
        </div>

        {payload.kind === 'not_found' ? (
          <section className="mx-auto mt-4 max-w-[600px] rounded-[10px] border border-black/[0.09] bg-white p-7 text-center sm:p-9">
            <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#52525B]">
              <AlertCircle className="h-5 w-5" strokeWidth={1.8} />
            </span>
            <h1 className="mt-4 font-serif-display text-[24px] font-semibold tracking-[-0.02em]">{ui.notFoundTitle(payload.query)}</h1>
            <p className="mx-auto mt-2 max-w-[420px] text-[13px] leading-[1.7] text-[#6B7280]">
              {ui.notFoundHint}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {payload.suggestions.map((suggestion) => (
                <button
                  key={`${suggestion.kind}-${suggestion.value}`}
                  type="button"
                  onClick={() => onRetrySearch(suggestion.value)}
                  className="inline-flex h-9 items-center rounded-[6px] border border-black/[0.09] bg-white px-4 text-[12.5px] font-medium text-[#52525B] transition-colors hover:border-black/[0.18] hover:bg-black/[0.03] hover:text-[#0F1115]"
                >
                  {suggestion.label}
                </button>
              ))}
            </div>
          </section>
        ) : (
          <>
            <section className="mt-7 max-w-[720px]">
              <h1 className="font-serif-display text-[28px] font-semibold leading-[1.2] tracking-[-0.025em] sm:text-[34px]">
                {payload.kind === 'match' ? payload.title : ui.relatedCancersHeading(payload.title)}
              </h1>
              {payload.kind === 'match' && payload.subtitle && (
                <p className="mt-2 text-[13px] leading-[1.7] text-[#6B7280]">{payload.subtitle}</p>
              )}
            </section>

            <section className="mt-5 flex items-start gap-3 rounded-[10px] border border-black/[0.08] bg-white px-4 py-3.5 sm:px-5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#52525B]" strokeWidth={1.8} />
              <div>
                <p className="text-[12.5px] leading-[1.7] text-[#52525B]">
                  {ui.resultDisclaimer}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-[11.5px] text-[#71717A]">
                  <span>{ui.glossaryPrefix}</span>
                  <GlossaryTip term="odds_ratio" lang={lang}>OR</GlossaryTip>
                  <span>·</span>
                  <GlossaryTip term="confidence_interval" lang={lang}>95% CI</GlossaryTip>
                  <span>·</span>
                  <GlossaryTip term="p_value" lang={lang}>P-value</GlossaryTip>
                  <span>·</span>
                  <GlossaryTip term="rsid" lang={lang}>rsID</GlossaryTip>
                </div>
              </div>
            </section>

            <section className="mt-4 flex flex-wrap gap-2">
              {payload.kind === 'match' ? (
                <>
                  <StatChip label={ui.statLocalLoci} value={String(match?.matchedUniqueRsids ?? 0)} />
                  <StatChip label={ui.statInvolvedCancers} value={String(groups.length)} />
                  <StatChip label={ui.statElevated} value={String(increasedTotal)} />
                  {match && match.unmatchedRsids.length > 0 && <StatChip label={ui.statOutOfKb} value={String(match.unmatchedRsids.length)} />}
                </>
              ) : (
                <>
                  <StatChip label={ui.statRelatedCancers} value={String(plainCancers.length)} />
                  <StatChip label={ui.statRecordedLoci} value={String(plainCancers.reduce((sum, cancer) => sum + cancer.rsids.length, 0))} />
                </>
              )}
            </section>

            {groups.length > 0 && (
              <div className="mt-7 space-y-4">
                {attentionGroups.length > 0 && (
                  <div>
                    <div className="mb-3 flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#111113]" />
                      <h2 className="text-[14px] font-semibold text-[#0F1115]">{ui.groupAttention}</h2>
                    </div>
                    <div className="space-y-4">
                      {attentionGroups.map((group) => (
                        <MatchGroupCard
                          key={group.cancer.id}
                          group={group}
                          lang={lang}
                          added={sheetIds.includes(group.cancer.id)}
                          onAdd={() => onAddToSheet([group.cancer.id])}
                          onOpenDetail={() => onOpenDetail(group.cancer.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {otherGroups.length > 0 && (
                  <div className={attentionGroups.length > 0 ? 'pt-3' : ''}>
                    <div className="mb-3 flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#71717A]" />
                      <h2 className="text-[14px] font-semibold text-[#0F1115]">{ui.groupOtherCancers}</h2>
                    </div>
                    <div className="space-y-4">
                      {otherGroups.map((group) => (
                        <MatchGroupCard
                          key={group.cancer.id}
                          group={group}
                          lang={lang}
                          added={sheetIds.includes(group.cancer.id)}
                          onAdd={() => onAddToSheet([group.cancer.id])}
                          onOpenDetail={() => onOpenDetail(group.cancer.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {plainCancers.length > 0 && (
              <div className="mt-7 space-y-4">
                {plainCancers.map((cancer) => (
                  <PlainCancerCard
                    key={cancer.id}
                    cancer={cancer}
                    kb={kb}
                    lang={lang}
                    added={sheetIds.includes(cancer.id)}
                    onAdd={() => onAddToSheet([cancer.id])}
                    onOpenDetail={() => onOpenDetail(cancer.id)}
                  />
                ))}
              </div>
            )}

            {allIds.length > 0 && (
              <section className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[10px] border border-black/[0.08] bg-white px-5 py-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-[13.5px] font-semibold">{ui.summarySheetTitle}</p>
                  <p className="mt-0.5 text-[12px] text-[#6B7280]">{ui.summarySheetProgress(addedCount, allIds.length)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onAddToSheet(allIds)}
                    className="inline-flex h-9 items-center rounded-[7px] border border-black/[0.1] bg-white px-3.5 text-[12.5px] font-semibold transition-colors hover:bg-black/[0.03]"
                  >
                    {ui.btnAddAllCurrent}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenSheet}
                    className="inline-flex h-9 items-center gap-1.5 rounded-[7px] bg-[#111113] px-3.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#27272A]"
                  >
                    {ui.btnOpenSheetShort}
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.9} />
                  </button>
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3 py-1.5 text-[12px] text-[#52525B]">
      <span className="font-mono text-[13px] font-semibold tabular-nums text-[#0F1115]">{value}</span>
      {label}
    </span>
  );
}
