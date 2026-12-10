import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Database,
  FileText,
  GitBranch,
  Scale,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import type { LocaleCode } from '../../i18n/locales';
import type { UIStrings } from '../../i18n/ui';
import type { KnowledgeBase } from '../../types/knowledge';
import { Eyebrow } from '../../ui/Editorial';
import { useToast } from '../../ui/Toast';
import { RESULTS_WIDTH } from '../../ui/tokens';
import { REFERENCE_GENOME_BUILD } from '../../utils/locusMetrics';
import {
  evaluateVcfGermlineQc,
  GATK4_SNP_HARD_FILTERS,
  readAppendMethodsPref,
  STANDARD_METHODS_TEXT,
  subscribeAppendMethodsPref,
  VCF_QC_PRESETS,
  writeAppendMethodsPref,
} from './methodsData';
import { getMethodsPanelCopy } from './methodsI18n';

interface MethodsAndQcPanelProps {
  lang: LocaleCode;
  ui: UIStrings;
  kb: KnowledgeBase;
  onOpenProofingStudio?: () => void;
}

async function copyTextReliable(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
}

export function MethodsAndQcPanel({
  lang,
  kb,
  onOpenProofingStudio,
}: MethodsAndQcPanelProps) {
  const copy = getMethodsPanelCopy(lang);
  const { show: showToast } = useToast();

  // Sub-module A: Interactive VCF Germline QC Validator state
  const [dp, setDp] = useState<number>(68);
  const [gq, setGq] = useState<number>(99);
  const [altAd, setAltAd] = useState<number>(34);

  // Sub-module C: Standardized Methods statement state ('primary' = current UI locale, 'secondary' = EN or ZH)
  const [statementMode, setStatementMode] = useState<'primary' | 'secondary'>('primary');
  const [copied, setCopied] = useState(false);
  const [appendToPdf, setAppendToPdf] = useState<boolean>(readAppendMethodsPref);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setStatementMode('primary');
  }, [lang]);

  useEffect(() => subscribeAppendMethodsPref(setAppendToPdf), []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleChangeDp = (nextRaw: number) => {
    const nextDp = Math.max(0, Math.min(2000, Math.round(Number.isFinite(nextRaw) ? nextRaw : 0)));
    setDp(nextDp);
    setAltAd((prev) => Math.min(prev, nextDp));
  };

  const handleChangeGq = (nextRaw: number) => {
    const nextGq = Math.max(0, Math.min(99, Math.round(Number.isFinite(nextRaw) ? nextRaw : 0)));
    setGq(nextGq);
  };

  const handleChangeAltAd = (nextRaw: number) => {
    const nextAlt = Math.max(0, Math.min(dp, Math.round(Number.isFinite(nextRaw) ? nextRaw : 0)));
    setAltAd(nextAlt);
  };

  const evaluation = useMemo(
    () => evaluateVcfGermlineQc(dp, gq, altAd),
    [dp, gq, altAd]
  );

  const verdict = copy.verdictLabels[evaluation.reasonCode];
  const secondaryLocale: LocaleCode = lang === 'en' ? 'zh' : 'en';
  const activeStatement =
    STANDARD_METHODS_TEXT[statementMode === 'primary' ? lang : secondaryLocale];

  const handleCopyMethods = async () => {
    const ok = await copyTextReliable(activeStatement.body);
    if (ok) {
      showToast(copy.copiedToast);
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } else {
      showToast(copy.copyFailedToast);
    }
  };

  const handleTogglePdfAppendix = () => {
    const next = !appendToPdf;
    setAppendToPdf(next);
    writeAppendMethodsPref(next);
  };

  const verdictStyles =
    evaluation.severity === 'pass'
      ? {
          wrap: 'border-[#A7F3D0] bg-[#ECFDF5]',
          badge: 'bg-[#047857] text-white',
          title: 'text-[#065F46]',
          detail: 'text-[#047857]/90',
          icon: CheckCircle2,
          marker: '#047857',
        }
      : evaluation.severity === 'fail'
        ? {
            wrap: 'border-[#FECDD3] bg-[#FFF1F2]',
            badge: 'bg-[#BE123C] text-white',
            title: 'text-[#9F1239]',
            detail: 'text-[#BE123C]/90',
            icon: ShieldAlert,
            marker: '#E11D48',
          }
        : {
            wrap: 'border-[#FDE68A] bg-[#FFFBEB]',
            badge: 'bg-[#B45309] text-white',
            title: 'text-[#92400E]',
            detail: 'text-[#B45309]/95',
            icon: AlertTriangle,
            marker: '#D97706',
          };

  const VerdictIcon = verdictStyles.icon;
  const vafPct = Math.min(100, Math.max(0, evaluation.vaf * 100));
  const baselineIcons = [GitBranch, Database, Scale] as const;

  return (
    <main className={`${RESULTS_WIDTH} relative z-10 px-5 pb-24 pt-24 sm:px-8 sm:pt-28`}>
      {/* Swiss Editorial Masthead — aligned with CatalogView & A4ProofingStudio */}
      <header className="rise-in pb-7 text-[#111113]">
        <Eyebrow index="QC · METHODS" className="mb-3">
          {copy.eyebrow}
        </Eyebrow>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="display-serif text-[34px] text-[#0B0C0E] sm:text-[46px]">
              {copy.pageTitle}
            </h1>
            <p className="mt-2.5 max-w-[62ch] text-[14.5px] leading-[1.65] text-[#52525B]">
              {copy.pageSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-baseline gap-5 border-l border-black/[0.1] pl-5">
            <div>
              <div className="mono-caps text-[#8B8B93]">{copy.metaBuildLabel}</div>
              <div className="mt-1 font-jet text-[15px] font-semibold tracking-[-0.02em] text-[#0B0C0E]">
                {REFERENCE_GENOME_BUILD} (+)
              </div>
            </div>
            <div className="border-l border-black/[0.08] pl-5">
              <div className="mono-caps text-[#8B8B93]">{copy.metaFilterLabel}</div>
              <div className="mt-1 font-jet text-[15px] font-semibold tabular-nums text-[#0B0C0E]">
                {copy.metaLociSummary(kb.meta.totalUniqueRsids)}
              </div>
            </div>
          </div>
        </div>
        <div className="folio-rule mt-6" />
      </header>

      <div className="space-y-14 pt-6">
        {/* § 01 — Sub-module A: VCF Germline Site Reliability Validator + GATK4 Hard-Filter Table */}
        <section aria-labelledby="qc-validator-heading" className="rise-in" style={{ ['--i' as string]: 1 }}>
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3 border-b-[1.5px] border-[#111113] pb-2.5">
            <div>
              <h2 id="qc-validator-heading" className="flex items-baseline gap-3">
                <span className="font-jet text-[11px] font-medium text-[#8B8B93]">§ 01</span>
                <span className="font-serif-display text-[21px] font-semibold tracking-[-0.02em] text-[#0B0C0E]">
                  {copy.sec01Title}
                </span>
              </h2>
              <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[#52525B]">{copy.sec01Desc}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 font-jet text-[11px] font-medium text-[#71717A]">
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
              DP · GQ · Alt AD → VAF
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            {/* Left: Interactive VCF QC Validator Instrument */}
            <div className="instrument-panel flex flex-col justify-between rounded-[12px] p-5 sm:p-6">
              <div>
                {/* Presets bar */}
                <div className="flex flex-wrap items-center gap-2 border-b border-black/[0.07] pb-4">
                  <span className="font-jet text-[11px] font-medium uppercase tracking-[0.08em] text-[#71717A]">
                    {copy.presetLabel}
                  </span>
                  {VCF_QC_PRESETS.map((preset) => {
                    const active = dp === preset.dp && gq === preset.gq && altAd === preset.altAd;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setDp(preset.dp);
                          setGq(preset.gq);
                          setAltAd(preset.altAd);
                        }}
                        className={`rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                          active
                            ? 'border-[#111113] bg-[#111113] text-white'
                            : 'border-black/[0.09] bg-[#F7F7F8] text-[#3F3F46] hover:border-black/[0.2] hover:bg-white hover:text-[#0F1115]'
                        }`}
                      >
                        {copy.presets[preset.id]}
                      </button>
                    );
                  })}
                </div>

                {/* Sliders + Numeric Inputs */}
                <div className="mt-5 space-y-5">
                  {/* DP Control */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                      <label htmlFor="vcf-dp-num" className="text-[13px] font-semibold text-[#0F1115]">
                        {copy.dpLabel}
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          id="vcf-dp-num"
                          type="number"
                          min={0}
                          max={2000}
                          value={dp}
                          onChange={(e) => handleChangeDp(Number(e.target.value))}
                          className="h-8 w-20 rounded-[8px] border border-black/[0.12] bg-[#F7F7F8] px-2.5 text-right font-jet text-[13px] font-semibold tabular-nums text-[#0F1115] focus:border-[#111113] focus:bg-white focus:outline-none"
                        />
                        <span className="min-w-[54px] whitespace-nowrap font-jet text-[11.5px] text-[#71717A]">{copy.dpUnit}</span>
                      </div>
                    </div>
                    <input
                      aria-label={copy.dpLabel}
                      type="range"
                      min={0}
                      max={200}
                      step={1}
                      value={Math.min(dp, 200)}
                      onChange={(e) => handleChangeDp(Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-black/[0.1] accent-[#111113]"
                    />
                    <div className="mt-1 flex justify-between font-jet text-[10.5px] tabular-nums text-[#9CA3AF]">
                      <span>0</span>
                      <span className={dp < 20 ? 'font-semibold text-[#BE123C]' : ''}>20 (FAIL)</span>
                      <span className={dp >= 30 ? 'font-semibold text-[#047857]' : ''}>30 (PASS)</span>
                      <span>100</span>
                      <span>200+</span>
                    </div>
                  </div>

                  {/* GQ Control */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                      <label htmlFor="vcf-gq-num" className="text-[13px] font-semibold text-[#0F1115]">
                        {copy.gqLabel}
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          id="vcf-gq-num"
                          type="number"
                          min={0}
                          max={99}
                          value={gq}
                          onChange={(e) => handleChangeGq(Number(e.target.value))}
                          className="h-8 w-20 rounded-[8px] border border-black/[0.12] bg-[#F7F7F8] px-2.5 text-right font-jet text-[13px] font-semibold tabular-nums text-[#0F1115] focus:border-[#111113] focus:bg-white focus:outline-none"
                        />
                        <span className="min-w-[54px] whitespace-nowrap font-jet text-[11.5px] text-[#71717A]">{copy.gqUnit}</span>
                      </div>
                    </div>
                    <input
                      aria-label={copy.gqLabel}
                      type="range"
                      min={0}
                      max={99}
                      step={1}
                      value={gq}
                      onChange={(e) => handleChangeGq(Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-black/[0.1] accent-[#111113]"
                    />
                    <div className="mt-1 flex justify-between font-jet text-[10.5px] tabular-nums text-[#9CA3AF]">
                      <span>0</span>
                      <span className={gq < 20 ? 'font-semibold text-[#BE123C]' : ''}>20 (FAIL)</span>
                      <span className={gq >= 30 ? 'font-semibold text-[#047857]' : ''}>30 (PASS)</span>
                      <span>60</span>
                      <span>99</span>
                    </div>
                  </div>

                  {/* Alt AD Control */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <label htmlFor="vcf-alt-num" className="text-[13px] font-semibold text-[#0F1115]">
                          {copy.altAdLabel}
                        </label>
                        <span className="font-jet text-[11.5px] tabular-nums text-[#71717A]">
                          {copy.refAdLabel}: {evaluation.refAd}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <input
                          id="vcf-alt-num"
                          type="number"
                          min={0}
                          max={dp}
                          value={altAd}
                          onChange={(e) => handleChangeAltAd(Number(e.target.value))}
                          className="h-8 w-20 rounded-[8px] border border-black/[0.12] bg-[#F7F7F8] px-2.5 text-right font-jet text-[13px] font-semibold tabular-nums text-[#0F1115] focus:border-[#111113] focus:bg-white focus:outline-none"
                        />
                        <span className="min-w-[54px] whitespace-nowrap font-jet text-[11.5px] tabular-nums text-[#71717A]">
                          / {dp}
                        </span>
                      </div>
                    </div>
                    <input
                      aria-label={copy.altAdLabel}
                      type="range"
                      min={0}
                      max={Math.max(1, dp)}
                      step={1}
                      disabled={dp === 0}
                      value={altAd}
                      onChange={(e) => handleChangeAltAd(Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-black/[0.1] accent-[#111113] disabled:opacity-40"
                    />
                  </div>
                </div>

                {/* Computed VAF Readout & Allele Balance Band */}
                <div className="mt-6 border-t border-black/[0.08] pt-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <div>
                      <div className="text-[12px] font-medium text-[#6B7280]">{copy.vafLabel}</div>
                      <div className="mt-1 flex items-baseline gap-2.5">
                        <span
                          data-testid="vcf-computed-vaf"
                          className="font-jet text-[28px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[#0B0C0E]"
                        >
                          {evaluation.vaf.toFixed(3)}
                        </span>
                        <span className="font-jet text-[13px] tabular-nums text-[#6B7280]">
                          ({(evaluation.vaf * 100).toFixed(1)}%)
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[12px] font-medium text-[#6B7280]">{copy.inferredGtLabel}</div>
                      <div className="mt-1 font-jet text-[18px] font-semibold tabular-nums text-[#0F1115]">
                        {evaluation.inferredGenotype}
                      </div>
                    </div>
                  </div>

                  {/* Calibrated VAF Zone Track */}
                  <div className="mt-4">
                    <div className="relative h-3 w-full overflow-hidden rounded-full bg-[#F4F4F5] ring-1 ring-black/[0.06]">
                      {/* CHIP / Mosaic 0.10-0.25 */}
                      <div
                        className="absolute bottom-0 top-0 bg-[#F59E0B]/30"
                        style={{ left: '10%', width: '15%' }}
                      />
                      {/* Het PASS 0.35-0.65 */}
                      <div
                        className="absolute bottom-0 top-0 bg-[#10B981]/30"
                        style={{ left: '35%', width: '30%' }}
                      />
                      {/* Hom PASS 0.85-1.00 */}
                      <div
                        className="absolute bottom-0 top-0 bg-[#10B981]/35"
                        style={{ left: '85%', width: '15%' }}
                      />
                      {/* Live VAF needle */}
                      <span
                        aria-hidden="true"
                        className="absolute top-1/2 h-3.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white transition-all duration-150"
                        style={{
                          left: `${vafPct}%`,
                          backgroundColor: verdictStyles.marker,
                        }}
                      />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-jet text-[11px] text-[#71717A]">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
                        {copy.vafBandChip}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                        {copy.vafBandHet}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#047857]" />
                        {copy.vafBandHom}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Real-Time QC Verdict Banner */}
              <div
                role="status"
                aria-live="polite"
                data-testid="vcf-qc-verdict"
                data-severity={evaluation.severity}
                className={`mt-6 rounded-[10px] border p-4 transition-colors duration-200 ${verdictStyles.wrap}`}
              >
                <div className="flex items-start gap-3">
                  <VerdictIcon className={`mt-0.5 h-5 w-5 shrink-0 ${verdictStyles.title}`} strokeWidth={1.9} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 font-jet text-[10.5px] font-semibold tracking-[0.06em] ${verdictStyles.badge}`}
                      >
                        {verdict.badge}
                      </span>
                      <span className={`text-[14px] font-semibold leading-snug ${verdictStyles.title}`}>
                        {verdict.title}
                      </span>
                    </div>
                    <p className={`mt-1.5 text-[13px] leading-[1.65] ${verdictStyles.detail}`}>
                      {verdict.detail}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Compact GATK4 Germline SNP Hard-Filter Table */}
            <div className="instrument-panel flex flex-col justify-between rounded-[12px] p-5 sm:p-6">
              <div>
                <div className="border-b border-black/[0.08] pb-3.5">
                  <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-[#0F1115]">
                    {copy.hardFilterTitle}
                  </h3>
                  <p className="mt-1 text-[12.5px] leading-[1.55] text-[#6B7280]">
                    {copy.hardFilterSubtitle}
                  </p>
                </div>

                <div className="mt-3 overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-black/[0.12] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                        <th className="py-2 pr-2">{copy.colMetric}</th>
                        <th className="whitespace-nowrap px-2 py-2">{copy.colThreshold}</th>
                        <th className="whitespace-nowrap py-2 pl-2 text-right">{copy.colAction}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/[0.07]">
                      {GATK4_SNP_HARD_FILTERS.map((rule) => {
                        const key = rule.id as keyof typeof copy.hardFilterNotes;
                        return (
                          <tr key={rule.id} className="align-top">
                            <td className="py-3 pr-2">
                              <div className="font-jet text-[13px] font-semibold text-[#0F1115]">
                                {rule.metric}
                              </div>
                              <div className="mt-0.5 text-[11.5px] leading-[1.5] text-[#6B7280]">
                                {copy.hardFilterNotes[key]}
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-2 py-3">
                              <span className="inline-flex rounded-[6px] border border-black/[0.1] bg-[#F7F7F8] px-2 py-0.5 font-jet text-[12px] font-semibold tabular-nums text-[#0F1115]">
                                {rule.threshold}
                              </span>
                            </td>
                            <td className="whitespace-nowrap py-3 pl-2 text-right">
                              <span className="inline-flex rounded-full border border-[#FECDD3] bg-[#FFF1F2] px-2 py-0.5 font-jet text-[10.5px] font-semibold text-[#BE123C]">
                                {copy.filterOutBadge}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Compact GATK CLI filter-expression strip */}
              <div className="mt-4 border-t border-black/[0.08] pt-3.5">
                <div className="font-jet text-[11px] leading-[1.6] text-[#52525B]">
                  <span className="text-[#8B8B93]">VariantFiltration --filter-expression </span>
                  <span className="break-all text-[#0F1115]">
                    "QD &lt; 2.0 || FS &gt; 60.0 || MQ &lt; 40.0 || MQRankSum &lt; -12.5 || ReadPosRankSum &lt; -8.0"
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* § 02 — Sub-module B: Coordinate & Database Baseline */}
        <section aria-labelledby="qc-baseline-heading" className="rise-in" style={{ ['--i' as string]: 2 }}>
          <div className="mb-5 border-b-[1.5px] border-[#111113] pb-2.5">
            <h2 id="qc-baseline-heading" className="flex items-baseline gap-3">
              <span className="font-jet text-[11px] font-medium text-[#8B8B93]">§ 02</span>
              <span className="font-serif-display text-[21px] font-semibold tracking-[-0.02em] text-[#0B0C0E]">
                {copy.sec02Title}
              </span>
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[#52525B]">{copy.sec02Desc}</p>
          </div>

          <div className="grid grid-cols-1 divide-y divide-black/[0.08] border-y border-black/[0.08] md:grid-cols-3 md:divide-x md:divide-y-0">
            {copy.baselineCards.map((card, idx) => {
              const Icon = baselineIcons[idx];
              return (
                <article
                  key={card.tag}
                  className="flex flex-col justify-between py-6 md:px-6 md:first:pl-0 md:last:pr-0"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="mono-caps text-[#71717A]">{card.tag}</span>
                      <Icon className="h-4 w-4 shrink-0 text-[#52525B]" strokeWidth={1.65} />
                    </div>
                    <h3 className="mt-3 font-serif-display text-[17.5px] font-semibold tracking-[-0.015em] text-[#0B0C0E]">
                      {card.title}
                    </h3>
                    <p className="mt-2.5 text-[13.5px] leading-[1.7] text-[#3F3F46]">{card.body}</p>
                  </div>
                  <div className="mt-5 border-t border-dotted border-black/[0.14] pt-3 font-jet text-[11.5px] font-medium text-[#0F1115]">
                    {card.meta}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* § 03 — Sub-module C: Standardized Methods Statement & PDF Appendix Switch */}
        <section aria-labelledby="qc-methods-statement-heading" className="rise-in" style={{ ['--i' as string]: 3 }}>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b-[1.5px] border-[#111113] pb-2.5">
            <div>
              <h2 id="qc-methods-statement-heading" className="flex items-baseline gap-3">
                <span className="font-jet text-[11px] font-medium text-[#8B8B93]">§ 03</span>
                <span className="font-serif-display text-[21px] font-semibold tracking-[-0.02em] text-[#0B0C0E]">
                  {copy.sec03Title}
                </span>
              </h2>
              <p className="mt-1.5 max-w-[66ch] text-[13.5px] leading-[1.6] text-[#52525B]">
                {copy.sec03Desc}
              </p>
            </div>

            {/* Bilingual Methods Switcher (Current Locale / International EN or ZH) */}
            <div
              role="tablist"
              aria-label={copy.sec03Title}
              className="relative grid grid-cols-2 overflow-hidden rounded-full border border-black/[0.08] bg-[#F4F4F5] p-1"
            >
              <span
                aria-hidden="true"
                className="seg-thumb pointer-events-none absolute bottom-1 left-1 top-1 w-[calc((100%-8px)/2)] rounded-full bg-[#111113] shadow-[0_2px_8px_-2px_rgba(17,17,19,0.4)]"
                style={{
                  transform: `translate3d(${statementMode === 'primary' ? '0%' : '100%'}, 0, 0)`,
                }}
              />
              {(
                [
                  { id: 'primary', label: copy.statementTabPrimary },
                  { id: 'secondary', label: copy.statementTabSecondary },
                ] as const
              ).map((tab) => {
                const active = statementMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStatementMode(tab.id)}
                    className={`relative z-10 min-w-[116px] whitespace-nowrap rounded-full px-3.5 py-1.5 text-center text-[12.5px] font-medium transition-colors ${
                      active ? 'text-white' : 'text-[#52525B] hover:text-[#111113]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="instrument-panel rounded-[12px] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.07] pb-3.5">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-[#0F1115]">
                <FileText className="h-4 w-4 text-[#52525B]" strokeWidth={1.75} />
                <span>{activeStatement.title}</span>
              </div>
              <span className="font-jet text-[11px] uppercase tracking-[0.08em] text-[#71717A]">
                Germline WES → BWA-MEM → GATK4 → dbSNP/ClinVar
              </span>
            </div>

            <p
              data-testid="standardized-methods-text"
              className="mt-4 select-text text-[14px] leading-[1.85] text-[#1F2937]"
            >
              {activeStatement.body}
            </p>

            {/* Copy Action Row */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => void handleCopyMethods()}
                data-testid="copy-methods-btn"
                className="btn-black-sheen inline-flex h-10 items-center gap-2 rounded-full px-5 text-[13px] font-medium"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-[#10B981]" strokeWidth={2.2} />
                ) : (
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.85} />
                )}
                <span>{copied ? copy.copiedBtn : copy.copyBtn}</span>
              </button>

              {onOpenProofingStudio && (
                <button
                  type="button"
                  onClick={onOpenProofingStudio}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/[0.1] bg-white px-4 text-[12.5px] font-medium text-[#0F1115] transition-colors hover:bg-[#F7F7F8]"
                >
                  <span>{copy.openStudioLink}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#71717A]" strokeWidth={1.75} />
                </button>
              )}
            </div>

            {/* Persisted PDF Appendix Toggle */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.08] pt-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[14px] font-semibold text-[#0F1115]">
                    {copy.pdfToggleTitle}
                  </span>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 font-jet text-[11px] font-medium ${
                      appendToPdf
                        ? 'border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]'
                        : 'border border-black/[0.08] bg-[#F7F7F8] text-[#71717A]'
                    }`}
                  >
                    {appendToPdf ? copy.pdfToggleOn : copy.pdfToggleOff}
                  </span>
                </div>
                <p className="mt-1 text-[12.5px] leading-[1.6] text-[#6B7280]">
                  {copy.pdfToggleDesc}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={appendToPdf}
                aria-label={copy.pdfToggleTitle}
                data-testid="pdf-methods-appendix-switch"
                onClick={handleTogglePdfAppendix}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200 ${
                  appendToPdf
                    ? 'border-[#111113] bg-[#111113]'
                    : 'border-black/[0.14] bg-[#E4E4E7]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                    appendToPdf ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default MethodsAndQcPanel;
