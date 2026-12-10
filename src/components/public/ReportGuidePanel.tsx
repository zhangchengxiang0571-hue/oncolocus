import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Droplets,
  FileCheck2,
  Fingerprint,
  GitCompareArrows,
  HeartHandshake,
  ScanSearch,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { LocaleCode } from '../../i18n/locales';
import { RESULTS_WIDTH } from '../../ui/tokens';
import { getReportGuideCopy } from './reportGuideI18n';

interface ReportGuidePanelProps {
  lang: LocaleCode;
  onGoHome: () => void;
  onTrySample: () => void;
}

const STEP_ACCENTS = [
  { icon: Droplets, bg: '#E0F2FE', color: '#0284C7', pillBg: '#F0F9FF' },
  { icon: ScanSearch, bg: '#E0E7FF', color: '#4F46E5', pillBg: '#EEF2FF' },
  { icon: GitCompareArrows, bg: '#CCFBF1', color: '#0D9488', pillBg: '#F0FDFA' },
  { icon: FileCheck2, bg: '#FEF3C7', color: '#D97706', pillBg: '#FFFBEB' },
] as const;

const KEYWORD_TONES = {
  germline: { bg: '#E0F2FE', color: '#0369A1', dot: '#0284C7' },
  snp: { bg: '#CCFBF1', color: '#0F766E', dot: '#0D9488' },
  rsid: { bg: '#E0E7FF', color: '#4338CA', dot: '#4F46E5' },
  genotype: { bg: '#FEF3C7', color: '#B45309', dot: '#D97706' },
} as const;

export function ReportGuidePanel({
  lang,
  onGoHome,
  onTrySample,
}: ReportGuidePanelProps) {
  const copy = getReportGuideCopy(lang);
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set(['not_destiny', 'few_loci', 'not_diagnosis']));

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <main className={`${RESULTS_WIDTH} relative z-10 px-5 pb-24 pt-24 sm:px-8 sm:pt-28`}>
      {/* Gentle Frosted Header — unified with BodyAtlasView & Overlay Title Bar */}
      <header className="rise-in pb-4 text-[#0F172A]">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/85 px-3.5 py-1 text-[11.5px] font-medium text-[#475569] shadow-[0_1px_3px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.05] backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-[#0071E3]" strokeWidth={2} />
          <span>{copy.eyebrow}</span>
        </div>

        <div className="mt-3.5 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="text-[32px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#0F172A] sm:text-[40px]">
              {copy.pageTitle}
            </h1>
            <p className="mt-2.5 max-w-[60ch] text-[14.5px] leading-[1.7] text-[#475569]">
              {copy.pageSubtitle}
            </p>
          </div>
          <div className="companion-panel flex items-center gap-2.5 rounded-full bg-white/85 px-4 py-2 text-[12.5px] font-medium text-[#475569] backdrop-blur-md">
            <BookOpen className="h-4 w-4 shrink-0 text-[#0284C7]" strokeWidth={2} />
            <span>{copy.readingTimeBadge}</span>
          </div>
        </div>
      </header>

      <div className="mt-8 space-y-12">
        {/* Sub-module A: 4-Step Visual Flow (Blood Draw -> Focused Read -> Compare -> Report) */}
        <section aria-labelledby="guide-steps-heading" className="rise-in" style={{ ['--i' as string]: 1 }}>
          <div className="mb-4 px-1">
            <div className="text-[12px] font-semibold tracking-[0.02em] text-[#0284C7]">
              {copy.sec01Label}
            </div>
            <h2 id="guide-steps-heading" className="mt-1 text-[21px] font-semibold tracking-[-0.02em] text-[#0F172A]">
              {copy.sec01Title}
            </h2>
            <p className="mt-1 text-[13.5px] leading-[1.6] text-[#64748B]">{copy.sec01Subtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {copy.steps.map((step, idx) => {
              const style = STEP_ACCENTS[idx];
              const Icon = style.icon;
              return (
                <article
                  key={step.num}
                  className="companion-panel relative flex flex-col justify-between rounded-[20px] bg-white/85 p-5 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(15,23,42,0.14)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex h-10 w-10 items-center justify-center rounded-[13px]"
                        style={{ backgroundColor: style.bg, color: style.color }}
                      >
                        <Icon className="h-5 w-5" strokeWidth={1.9} />
                      </span>
                      <span
                        className="rounded-full px-2.5 py-0.5 font-mono text-[11.5px] font-semibold tabular-nums"
                        style={{ backgroundColor: style.pillBg, color: style.color }}
                      >
                        {step.num}
                      </span>
                    </div>

                    <h3 className="mt-4 text-[16.5px] font-semibold tracking-[-0.015em] text-[#0F172A]">
                      {step.title}
                    </h3>
                    <div className="mt-0.5 text-[12.5px] font-medium text-[#0284C7]">
                      {step.subtitle}
                    </div>
                    <p className="mt-2.5 text-[13px] leading-[1.7] text-[#475569]">{step.desc}</p>
                  </div>

                  {/* Subtle step direction cue on wide screens */}
                  {idx < copy.steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-3 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#94A3B8] shadow-[0_2px_8px_rgba(15,23,42,0.1)] ring-1 ring-slate-900/[0.06] lg:inline-flex"
                    >
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                    </span>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* Sub-module B: 4 Everyday Keywords Found on Your Report */}
        <section aria-labelledby="guide-keywords-heading" className="rise-in" style={{ ['--i' as string]: 2 }}>
          <div className="mb-4 px-1">
            <div className="text-[12px] font-semibold tracking-[0.02em] text-[#0D9488]">
              {copy.sec02Label}
            </div>
            <h2 id="guide-keywords-heading" className="mt-1 text-[21px] font-semibold tracking-[-0.02em] text-[#0F172A]">
              {copy.sec02Title}
            </h2>
            <p className="mt-1 text-[13.5px] leading-[1.6] text-[#64748B]">{copy.sec02Subtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {copy.keywords.map((item) => {
              const tone = KEYWORD_TONES[item.id];
              return (
                <article
                  key={item.id}
                  className="companion-panel flex flex-col justify-between rounded-[20px] bg-white/88 p-5 backdrop-blur-md sm:p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: tone.dot }}
                          aria-hidden="true"
                        />
                        <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[#0F172A]">
                          {item.term}
                        </h3>
                      </div>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11.5px] font-medium"
                        style={{ backgroundColor: tone.bg, color: tone.color }}
                      >
                        {item.nickname}
                      </span>
                    </div>

                    <p className="mt-3 text-[14px] font-medium leading-[1.65] text-[#0F172A]">
                      {item.summary}
                    </p>
                    <p className="mt-2 text-[13px] leading-[1.7] text-[#64748B]">{item.detail}</p>
                  </div>

                  {/* Gentle visual cue tailored to each of the 4 report concepts */}
                  <div className="mt-4 border-t border-slate-100 pt-3.5">
                    {item.id === 'germline' && (
                      <div className="flex items-center justify-between gap-2 text-[12px] text-[#475569]">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#0369A1]">
                          <HeartHandshake className="h-3.5 w-3.5" strokeWidth={2} />
                          {item.badge}
                        </span>
                      </div>
                    )}

                    {item.id === 'snp' && (
                      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[12px] bg-[#F8FAFC] px-3.5 py-2.5 text-[12px]">
                        <div className="flex items-center gap-2">
                          <span className="text-[#64748B]">{copy.snpCompareRef}</span>
                          <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#334155]">
                            <span>A</span>
                            <span>T</span>
                            <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[#0F172A]">C</span>
                            <span>G</span>
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[#64748B]">{copy.snpCompareYou}</span>
                          <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#334155]">
                            <span>A</span>
                            <span>T</span>
                            <span className="rounded bg-[#CCFBF1] px-1.5 py-0.5 text-[#0F766E]">T</span>
                            <span>G</span>
                          </span>
                        </div>
                      </div>
                    )}

                    {item.id === 'rsid' && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] bg-[#F8FAFC] px-3.5 py-2.5">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[13px] font-semibold text-[#4338CA]">
                          <Fingerprint className="h-3.5 w-3.5" strokeWidth={2} />
                          rs1801133
                        </span>
                        <span className="text-[11.5px] text-[#64748B]">{copy.rsidExampleHint}</span>
                      </div>
                    )}

                    {item.id === 'genotype' && (
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <div className="rounded-[12px] bg-[#F8FAFC] px-3 py-2">
                          <div className="font-mono text-[12.5px] font-semibold text-[#475569]">0/0</div>
                          <div className="mt-0.5 text-[11px] leading-snug text-[#64748B]">{copy.genoZeroZero}</div>
                        </div>
                        <div className="rounded-[12px] bg-[#FFFBEB] px-3 py-2 ring-1 ring-[#FDE68A]/70">
                          <div className="font-mono text-[12.5px] font-semibold text-[#B45309]">0/1</div>
                          <div className="mt-0.5 text-[11px] leading-snug text-[#92400E]">{copy.genoZeroOne}</div>
                        </div>
                        <div className="rounded-[12px] bg-[#FEF3C7]/75 px-3 py-2 ring-1 ring-[#FCD34D]/80">
                          <div className="font-mono text-[12.5px] font-semibold text-[#92400E]">1/1</div>
                          <div className="mt-0.5 text-[11px] leading-snug text-[#78350F]">{copy.genoOneOne}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Sub-module C: 3 Reassuring Common-Sense Notes (Collapsible Soft Cards) */}
        <section aria-labelledby="guide-reassurance-heading" className="rise-in" style={{ ['--i' as string]: 3 }}>
          <div className="mb-4 px-1">
            <div className="text-[12px] font-semibold tracking-[0.02em] text-[#4F46E5]">
              {copy.sec03Label}
            </div>
            <h2 id="guide-reassurance-heading" className="mt-1 text-[21px] font-semibold tracking-[-0.02em] text-[#0F172A]">
              {copy.sec03Title}
            </h2>
            <p className="mt-1 text-[13.5px] leading-[1.6] text-[#64748B]">{copy.sec03Subtitle}</p>
          </div>

          <div className="space-y-3">
            {copy.reassurances.map((item, idx) => {
              const isOpen = openIds.has(item.id);
              return (
                <div
                  key={item.id}
                  className="companion-panel overflow-hidden rounded-[18px] bg-white/88 backdrop-blur-md transition-shadow"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleItem(item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] font-mono text-[11.5px] font-semibold text-[#4F46E5]">
                        0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[15.5px] font-semibold leading-snug text-[#0F172A]">
                          {item.title}
                        </div>
                        <div className="mt-0.5 text-[13px] text-[#64748B]">{item.summary}</div>
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#94A3B8] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#0F172A]' : ''
                      }`}
                      strokeWidth={2}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-100 px-5 pb-4.5 pt-3.5 sm:px-6 sm:pl-[60px]">
                      <p className="text-[13.5px] leading-[1.75] text-[#475569]">{item.body}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Action Strip */}
        <section className="companion-panel rise-in flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-white/88 p-5 backdrop-blur-md sm:p-6" style={{ ['--i' as string]: 4 }}>
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-[#E0F2FE] text-[#0284C7]">
              <ShieldCheck className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <h3 className="text-[16px] font-semibold text-[#0F172A]">{copy.ctaTitle}</h3>
              <p className="mt-1 text-[13px] leading-[1.6] text-[#64748B]">{copy.ctaSubtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onTrySample}
              className="inline-flex h-10 items-center justify-center rounded-full border border-slate-200 bg-white px-4.5 text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
            >
              {copy.ctaTrySample}
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="btn-health-primary inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-5 text-[13px] font-medium"
            >
              <span>{copy.ctaGoHome}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}

export default ReportGuidePanel;
