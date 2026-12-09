import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Dna, HeartPulse, ShieldCheck, Stethoscope } from 'lucide-react';
import type { CancerEntry, KnowledgeBase } from '../types/knowledge';
import { getLocalizedCancerName, type LocaleCode } from '../i18n/locales';
import { getCancerScreeningMeta } from './cancerScreeningMeta';
import { splitEtiology, splitParagraphs } from './laymanFormatter';
import { AddSheetButton, SexBadge } from './ConsumerUI';
import { getBodySystemLabel, getConsumerUI } from './consumerI18n';
import { getSystemTheme } from './systemTheme';

interface LaymanCancerDetailProps {
  kb: KnowledgeBase;
  lang: LocaleCode;
  cancerId: string;
  onBack: () => void;
  backLabel?: string;
  onToggleSheet: (cancerId: string) => void;
  sheetIds: string[];
}

function ParagraphList({ paragraphs, limit = 99 }: { paragraphs: string[]; limit?: number }) {
  return (
    <div className="space-y-3">
      {paragraphs.slice(0, limit).map((paragraph, index) => {
        const isHeading = paragraph.length <= 20 && !/[。！？.]/.test(paragraph);
        if (isHeading) {
          return (
            <p key={`${paragraph}-${index}`} className="pt-1 text-[15px] font-semibold leading-7 text-[#0F172A] sm:text-base">
              {paragraph}
            </p>
          );
        }
        return (
          <p key={`${paragraph}-${index}`} className="text-[15px] leading-7 text-[#475569] sm:text-base">
            {paragraph}
          </p>
        );
      })}
    </div>
  );
}

function DetailCard({
  index,
  title,
  icon,
  iconBg,
  iconColor,
  children,
}: {
  index: string;
  title: string;
  icon: ReactNode;
  iconBg: string;
  iconColor: string;
  children: ReactNode;
}) {
  return (
    <section className="companion-panel rounded-[22px] p-6 sm:p-7">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span
            className="inline-flex h-9 w-9 items-center justify-center rounded-[11px]"
            style={{ backgroundColor: iconBg, color: iconColor }}
          >
            {icon}
          </span>
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#0F172A]">{title}</h2>
        </div>
        <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#64748B]">
          {index}
        </span>
      </div>
      <div className="mt-4.5">{children}</div>
    </section>
  );
}

export function LaymanCancerDetail({
  kb,
  lang,
  cancerId,
  onBack,
  backLabel,
  onToggleSheet,
  sheetIds,
}: LaymanCancerDetailProps) {
  const ui = getConsumerUI(lang);
  const resolvedBackLabel = backLabel ?? ui.backToAtlas;
  const cancer: CancerEntry | undefined = kb.cancers[cancerId];
  if (!cancer) {
    return (
      <main className="mx-auto w-full max-w-[920px] px-5 pb-16 pt-28 text-center text-[#64748B] sm:px-8">
        <p className="text-[13.5px]">{ui.detailNotFound}</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 rounded-full bg-[#E0F2FE] px-4 py-2 text-[13px] font-medium text-[#0369A1] transition-colors hover:bg-[#BAE6FD]"
        >
          {resolvedBackLabel}
        </button>
      </main>
    );
  }

  const meta = getCancerScreeningMeta(cancer.id, lang);
  const bodyLabel = meta ? getBodySystemLabel(meta.bodySystem, lang) : '';
  const theme = getSystemTheme(meta?.bodySystem);
  const SystemIcon = theme.icon;
  const displayName = getLocalizedCancerName(cancer, lang);
  const added = sheetIds.includes(cancer.id);
  const etiology = splitEtiology(cancer.etiology);
  const symptoms = splitParagraphs(cancer.symptoms);
  const diagnosis = splitParagraphs(cancer.diagnosis);
  const prevention = splitParagraphs(cancer.prevention);
  const science = splitParagraphs(cancer.scientific_basis);
  const overview = splitParagraphs(cancer.overview);

  return (
    <main className="mx-auto w-full max-w-[920px] px-5 pb-20 pt-24 text-[#0F172A] sm:px-8 sm:pt-28">
      {/* Floating Back Navigation Pill */}
      <div className="no-print mb-5 flex items-center">
        <button
          type="button"
          onClick={onBack}
          aria-label={resolvedBackLabel}
          className="inline-flex h-9 items-center gap-2 rounded-full bg-white/90 pl-2.5 pr-4 text-[12.5px] font-medium text-[#475569] shadow-[0_1px_3px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.06] backdrop-blur-md transition-all hover:bg-white hover:text-[#0F172A]"
        >
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F1F5F9] text-[#334155]">
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
          <span>{resolvedBackLabel}</span>
        </button>
      </div>

      {/* Apple Health Hero Monograph Card */}
      <section
        className="companion-panel rise-in overflow-hidden rounded-[26px] p-6 sm:p-8"
        style={{
          backgroundImage: `linear-gradient(135deg, #FFFFFF 0%, #FFFFFF 55%, ${theme.softBg} 100%)`,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/90 py-1 pl-1.5 pr-3 text-[12px] font-semibold shadow-[0_1px_2px_rgba(15,23,42,0.05)] ring-1 ring-slate-900/[0.05]" style={{ color: theme.ink }}>
            <span
              className="inline-flex h-5.5 w-5.5 items-center justify-center rounded-full text-white"
              style={{ backgroundColor: theme.accent }}
            >
              <SystemIcon className="h-3 w-3" strokeWidth={2.2} />
            </span>
            <span>{bodyLabel || ui.detailEyebrow}</span>
          </div>
          <span className="rounded-full bg-white/85 px-3 py-1 font-mono text-[11.5px] font-medium text-[#64748B] ring-1 ring-slate-900/[0.05]">
            {ui.detailLociCount(cancer.rsids.length)}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <h1 className="text-[32px] font-semibold tracking-[-0.03em] text-[#0F172A] sm:text-[42px] leading-[1.12]">
            {displayName}
          </h1>
          <SexBadge sex={cancer.applicableSex} lang={lang} />
        </div>

        {meta?.oneLiner && (
          <p className="mt-3 max-w-[64ch] text-[15px] leading-7 text-[#475569] sm:text-base">{meta.oneLiner}</p>
        )}

        {/* Actionable Core Screening Highlight right inside the Hero */}
        {meta && (
          <div className="mt-5 rounded-[16px] bg-white/90 p-4 shadow-[0_1px_3px_rgba(15,23,42,0.05)] ring-1 ring-slate-900/[0.05]">
            <div className="flex items-start gap-3">
              <span
                className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]"
                style={{ backgroundColor: theme.softBg, color: theme.accent }}
              >
                <ShieldCheck className="h-4 w-4" strokeWidth={2} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-base font-semibold tracking-[0.02em] sm:text-[17px]" style={{ color: theme.ink }}>
                  {ui.recommendedScreening}
                </p>
                <p className="mt-1 text-base font-semibold text-[#0F172A]">{meta.screeningAction.exam}</p>
                <p className="mt-1 text-sm leading-6 text-[#64748B]">{meta.screeningAction.audience}</p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <AddSheetButton
            added={added}
            onClick={() => onToggleSheet(cancer.id)}
            label={ui.btnAddToSheet}
            lang={lang}
          />
        </div>
      </section>

      <div className="mt-6 space-y-5">
        <DetailCard
          index="01"
          title={ui.cardOverview}
          icon={<Dna className="h-4 w-4" strokeWidth={2} />}
          iconBg="#E0F2FE"
          iconColor="#0284C7"
        >
          <ParagraphList paragraphs={overview} />
        </DetailCard>

        <DetailCard
          index="02"
          title={ui.cardEtiology}
          icon={<HeartPulse className="h-4 w-4" strokeWidth={2} />}
          iconBg="#CCFBF1"
          iconColor="#0D9488"
        >
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="rounded-[16px] bg-[#F8FAFC] p-4.5 ring-1 ring-slate-900/[0.04]">
              <p className="text-[15px] font-semibold text-[#0F172A] sm:text-base">{ui.cardHeredity}</p>
              <div className="mt-2">
                {etiology.heredity.length > 0 ? (
                  <ParagraphList paragraphs={etiology.heredity} limit={6} />
                ) : (
                  <ParagraphList paragraphs={splitParagraphs(cancer.etiology)} limit={3} />
                )}
              </div>
            </div>
            <div className="rounded-[16px] bg-[#F8FAFC] p-4.5 ring-1 ring-slate-900/[0.04]">
              <p className="text-[15px] font-semibold text-[#0F172A] sm:text-base">{ui.cardEnvironment}</p>
              <div className="mt-2">
                <ParagraphList
                  paragraphs={
                    etiology.environment.length > 0
                      ? etiology.environment
                      : splitParagraphs(cancer.etiology).slice(3)
                  }
                  limit={8}
                />
              </div>
            </div>
          </div>
          {etiology.closing.length > 0 && (
            <p className="mt-3.5 rounded-[14px] bg-[#F0F9FF] px-4 py-3 text-[15px] leading-7 text-[#0369A1] ring-1 ring-[#BAE6FD]/60 sm:text-base">
              {etiology.closing.join(' ')}
            </p>
          )}
        </DetailCard>

        <DetailCard
          index="03"
          title={ui.cardSymptoms}
          icon={<Stethoscope className="h-4 w-4" strokeWidth={2} />}
          iconBg="#FEF3C7"
          iconColor="#D97706"
        >
          <ParagraphList paragraphs={symptoms} limit={12} />
          {symptoms.length > 12 && (
            <details className="mt-3">
              <summary className="inline-flex cursor-pointer items-center rounded-full bg-[#F1F5F9] px-3 py-1 text-[12px] font-medium text-[#0071E3] hover:bg-[#E0F2FE]">
                +
              </summary>
              <div className="mt-3">
                <ParagraphList paragraphs={symptoms.slice(12)} />
              </div>
            </details>
          )}
        </DetailCard>

        <DetailCard
          index="04"
          title={ui.cardScreening}
          icon={<ShieldCheck className="h-4 w-4" strokeWidth={2} />}
          iconBg="#DCFCE7"
          iconColor="#15803D"
        >
          <h3 className="text-base font-semibold text-[#0F172A]">{ui.commonExams}</h3>
          <div className="mt-2.5">
            <ParagraphList paragraphs={diagnosis} limit={8} />
          </div>
          {diagnosis.length > 8 && (
            <details className="mt-2.5">
              <summary className="inline-flex cursor-pointer items-center rounded-full bg-[#F1F5F9] px-3 py-1 text-[12px] font-medium text-[#0071E3] hover:bg-[#E0F2FE]">
                +
              </summary>
              <div className="mt-2.5">
                <ParagraphList paragraphs={diagnosis.slice(8)} />
              </div>
            </details>
          )}

          <div className="mt-6 border-t border-slate-100 pt-5">
            <h3 className="text-base font-semibold text-[#0F172A]">{ui.dailyPrevention}</h3>
            <div className="mt-2.5">
              <ParagraphList paragraphs={prevention} limit={10} />
            </div>
            {prevention.length > 10 && (
              <details className="mt-2.5">
                <summary className="inline-flex cursor-pointer items-center rounded-full bg-[#F1F5F9] px-3 py-1 text-[12px] font-medium text-[#0071E3] hover:bg-[#E0F2FE]">
                  +
                </summary>
                <div className="mt-2.5">
                  <ParagraphList paragraphs={prevention.slice(10)} />
                </div>
              </details>
            )}
          </div>
        </DetailCard>
      </div>

      {/* Collapsible Scientific Evidence & References */}
      <details className="companion-panel group mt-5 rounded-[20px] px-6 py-4.5">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[13.5px] font-semibold text-[#334155] [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#F1F5F9] text-[#475569]">
              <BookOpen className="h-3.5 w-3.5" strokeWidth={2} />
            </span>
            {ui.scienceSummary}
          </span>
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F1F5F9] font-mono text-[12px] text-[#64748B] group-open:hidden">
            +
          </span>
          <span className="hidden h-6 w-6 items-center justify-center rounded-full bg-[#F1F5F9] font-mono text-[12px] text-[#64748B] group-open:inline-flex">
            −
          </span>
        </summary>
        <div className="mt-4 space-y-5 border-t border-slate-100 pt-4">
          <div>
            <h4 className="text-base font-semibold text-[#0F172A]">{ui.scienceBasis}</h4>
            <div className="mt-2">
              <ParagraphList paragraphs={science} />
            </div>
          </div>
          <div>
            <h4 className="text-base font-semibold text-[#0F172A]">{ui.limitations}</h4>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-[#475569]">
              {cancer.limitations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-base font-semibold text-[#0F172A]">{ui.references}</h4>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-6 text-[#64748B]">
              {cancer.references.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </div>
        </div>
      </details>

      {/* Bottom Action Bar */}
      <div className="mt-7 flex flex-wrap items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-medium leading-6 text-[#334155] shadow-[0_1px_3px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.06] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
          {resolvedBackLabel}
        </button>
        <button
          type="button"
          onClick={() => onToggleSheet(cancer.id)}
          className={`inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-sm font-medium leading-6 transition-all ${
            added
              ? 'bg-[#E0F2FE] text-[#0369A1] ring-1 ring-[#BAE6FD] hover:bg-[#BAE6FD]/60'
              : 'btn-health-primary'
          }`}
        >
          {added ? ui.btnRemoveFromSheet : ui.btnAddToSheet}
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </div>
    </main>
  );
}
