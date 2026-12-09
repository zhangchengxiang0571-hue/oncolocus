import type { BatchMatchResult, KnowledgeBase } from '../types/knowledge';
import { getLocalizedCancerName, type LocaleCode } from '../i18n/locales';
import { getCancerScreeningMeta, getLifestyleAdvice } from './cancerScreeningMeta';
import { getRiskToneMeta } from './laymanFormatter';
import { getLocusVisualMeta } from '../utils/locusMetrics';
import { DnaHelix } from '../ui/DnaHelix';
import { getConsumerUI } from './consumerI18n';

export interface CheckupSubject {
  name: string;
  sex: '' | 'male' | 'female';
  age: string;
  date: string;
}

export const EMPTY_CHECKUP_SUBJECT: CheckupSubject = {
  name: '',
  sex: '',
  age: '',
  date: new Date().toISOString().slice(0, 10),
};

interface CheckupPrintDocumentProps {
  kb: KnowledgeBase;
  lang: LocaleCode;
  selectedIds: string[];
  subject: CheckupSubject;
  includeAppendix: boolean;
  match: BatchMatchResult | null;
}

function SectionTitle({ index, title }: { index: string; title: string }) {
  return (
    <div className="mb-3 flex items-baseline gap-2.5 border-b border-[#111113] pb-1.5">
      <span className="font-mono text-[12px] font-semibold tracking-[0.12em] text-[#71717A]">{index}</span>
      <h2 className="text-[16px] font-semibold tracking-[0.01em] text-[#111113]">{title}</h2>
    </div>
  );
}

export function CheckupPrintDocument({ kb, lang, selectedIds, subject, includeAppendix, match }: CheckupPrintDocumentProps) {
  const ui = getConsumerUI(lang);
  const sexAllowed = (applicableSex: 'both' | 'male' | 'female') => {
    if (subject.sex === 'male' && applicableSex === 'female') return false;
    if (subject.sex === 'female' && applicableSex === 'male') return false;
    return true;
  };
  const cancers = selectedIds
    .map((id) => kb.cancers[id])
    .filter((cancer): cancer is NonNullable<typeof cancer> => Boolean(cancer) && sexAllowed(cancer.applicableSex));
  const entries = cancers
    .map((cancer) => ({ cancer, meta: getCancerScreeningMeta(cancer.id, lang) }))
    .filter((entry): entry is { cancer: (typeof cancers)[number]; meta: NonNullable<ReturnType<typeof getCancerScreeningMeta>> } => Boolean(entry.meta));
  const dateDisplay = subject.date.trim() || new Date().toISOString().slice(0, 10);
  const lifestyleAdvice = Array.from(
    new Set(entries.flatMap((entry) => getLifestyleAdvice(entry.meta.lifestyleTriggers, lang)))
  );
  const appendixGroups = (match?.matchedCancers ?? []).filter(
    (group) => selectedIds.includes(group.cancer.id) && sexAllowed(group.cancer.applicableSex)
  );

  const sexDisplay =
    subject.sex === 'male'
      ? ui.fieldSexMale
      : subject.sex === 'female'
        ? ui.fieldSexFemale
        : '________';

  return (
    <article className="print-area print-container a4-paper a4-paper-sheet relative mx-auto w-[794px] max-w-full rounded-[3px] bg-white text-[#111113]">
      <div className="px-8 py-7 sm:px-11 sm:py-8 print:px-9 print:py-5">
        <div className="flex items-start justify-between gap-4 pb-3.5">
          <div className="flex items-center gap-2.5">
            <DnaHelix variant="ink" className="h-5 w-5" />
            <div>
              <div className="font-serif-display text-[18px] font-semibold tracking-[-0.02em]">{ui.docBrand}</div>
              <div className="mono-caps mt-0.5 text-[#6B7280]">{ui.docBrandSub}</div>
            </div>
          </div>
          <div className="text-right">
            <p className="font-jet text-[11.5px] text-[#6B7280]">{ui.docTitle}</p>
            <p className="mt-0.5 font-jet text-[11.5px] tabular-nums text-[#6B7280]">{dateDisplay}</p>
          </div>
        </div>
        <div className="folio-rule text-[#111113]" />

        <div className="mt-6 print:mt-4">
          <h1 className="display-serif text-[28px] text-[#111113] sm:text-[32px]">{ui.docTitle}</h1>
          <p className="mt-2.5 text-[13.5px] leading-[1.7] text-[#52525B]">{ui.docIntro}</p>
        </div>

        <div className="mt-5 grid grid-cols-4 gap-3 border-y border-[#E4E4E7] py-3 print:mt-3.5 print:py-2.5">
          <div>
            <span className="text-[12px] text-[#71717A]">{ui.fieldName}</span>
            <p className="mt-1 min-h-[20px] text-[13.5px] font-medium">{subject.name.trim() || '____________'}</p>
          </div>
          <div>
            <span className="text-[12px] text-[#71717A]">{ui.fieldSex}</span>
            <p className="mt-1 text-[13.5px] font-medium">{sexDisplay}</p>
          </div>
          <div>
            <span className="text-[12px] text-[#71717A]">{ui.fieldAge}</span>
            <p className="mt-1 text-[13.5px] font-medium">{subject.age.trim() || '________'}</p>
          </div>
          <div>
            <span className="text-[12px] text-[#71717A]">{ui.fieldDate}</span>
            <p className="mt-1 font-mono text-[13.5px] tabular-nums">{dateDisplay}</p>
          </div>
        </div>

        <section className="mt-5 print:mt-3.5">
          <SectionTitle index="01" title={ui.sec01Title} />
          {entries.length === 0 ? (
            <p className="rounded-[6px] border border-dashed border-[#E4E4E7] px-4 py-5 text-[13.5px] leading-[1.65] text-[#71717A]">
              {ui.sec01Empty}
            </p>
          ) : (
            <ol className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 print:gap-y-2">
              {entries.map((entry, index) => (
                <li key={entry.cancer.id} className="flex break-inside-avoid gap-2.5">
                  <span className="mt-[3px] inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center border border-[#111113] text-[11px] leading-none text-transparent">
                    ✓
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold leading-[1.45]">
                      <span className="mr-1.5 font-mono text-[11.5px] text-[#71717A]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {getLocalizedCancerName(entry.cancer, lang)}
                      <span className="ml-2 text-[13px] font-normal text-[#52525B]">
                        {entry.meta.screeningAction.exam}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[12px] leading-[1.55] text-[#6B7280]">
                      {entry.meta.screeningAction.audience}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="mt-5 print:mt-3.5">
          <SectionTitle index="02" title={ui.sec02Title} />
          <ul className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-[13px] leading-[1.65] text-[#3F3F46] sm:grid-cols-2">
            {(lifestyleAdvice.length > 0 ? lifestyleAdvice : [ui.sec02DefaultAdvice]).map((advice) => (
              <li key={advice} className="flex gap-2">
                <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#111113]" />
                <span>{advice}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-5 print:mt-3.5">
          <SectionTitle index="03" title={ui.sec03Title} />
          <ol className="space-y-1.5 text-[13px] leading-[1.7] text-[#3F3F46]">
            <li>{ui.sec03Q1}</li>
            <li>{ui.sec03Q2}</li>
            <li>{ui.sec03Q3}</li>
          </ol>
        </section>

        <div className="mt-5 break-inside-avoid rounded-[6px] border border-[#E4E4E7] bg-white px-4 py-3 text-[11.5px] leading-[1.65] text-[#52525B] print:mt-3.5 print:py-2.5">
          <p className="text-[12.5px] font-semibold text-[#111113]">{ui.disclaimerTitle}</p>
          <p className="mt-1">{ui.disclaimerBody}</p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#E4E4E7] pt-2.5 font-mono text-[11px] text-[#71717A]">
          <span>{ui.footerLeft}</span>
          <span>{ui.page1}</span>
        </div>
      </div>

      {includeAppendix && (
        <div className="print-break-before px-8 py-9 sm:px-11 sm:py-10">
          <div className="flex items-center justify-between border-b-[1.5px] border-[#111113] pb-3">
            <div className="flex items-center gap-2">
              <DnaHelix variant="ink" className="h-4 w-4" />
              <span className="font-serif-display text-[16px] font-semibold">{ui.appendixHeader}</span>
            </div>
            <span className="font-mono text-[12px] text-[#6B7280]">{ui.appendixSub}</span>
          </div>
          <p className="mt-3.5 text-[12px] leading-[1.65] text-[#52525B]">{ui.appendixIntro}</p>
          {appendixGroups.length > 0 ? (
            <div className="mt-4 overflow-x-auto print:overflow-visible">
              <table className="w-full min-w-[560px] border-collapse text-left text-[11.5px]">
                <thead>
                  <tr className="border-y border-[#111113] bg-white text-[11px] uppercase tracking-[0.05em] text-[#52525B]">
                    <th className="px-2 py-2 font-semibold">{ui.thCancer}</th>
                    <th className="px-2 py-2 font-semibold">{ui.thLocus}</th>
                    <th className="px-2 py-2 font-semibold">{ui.thGene}</th>
                    <th className="px-2 py-2 font-semibold">{ui.thResult}</th>
                    <th className="px-2 py-2 font-semibold">{ui.thRef}</th>
                    <th className="px-2 py-2 font-semibold">{ui.thOr}</th>
                    <th className="px-2 py-2 font-semibold">{ui.thNote}</th>
                  </tr>
                </thead>
                <tbody>
                  {appendixGroups.flatMap((group) =>
                    group.loci.map((item) => {
                      const evidence = getLocusVisualMeta(item.rsid, group.cancer.id).evidence;
                      return (
                        <tr key={`${group.cancer.id}-${item.rsid}`} className="border-b border-[#EFEFF1] align-top">
                          <td className="px-2 py-2">{getLocalizedCancerName(group.cancer, lang)}</td>
                          <td className="px-2 py-2 font-mono">{item.rsid}</td>
                          <td className="px-2 py-2">{item.gene}</td>
                          <td className="px-2 py-2 font-mono">{item.sampleGenotype}</td>
                          <td className="px-2 py-2 font-mono">{item.referenceGenotype}</td>
                          <td className="px-2 py-2 font-mono">
                            {evidence ? `${evidence.effectOr.toFixed(2)} (${evidence.ci95})` : '—'}
                          </td>
                          <td className="px-2 py-2">{getRiskToneMeta(item.riskLevel, lang).shortLabel}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 rounded-[6px] border border-dashed border-[#E4E4E7] px-4 py-5 text-[12.5px] leading-[1.65] text-[#71717A]">
              {ui.appendixEmpty}
            </p>
          )}
          <div className="mt-6 flex items-center justify-between border-t border-[#E4E4E7] pt-2.5 font-mono text-[11px] text-[#71717A]">
            <span>{ui.appendixFooterLeft}</span>
            <span>{ui.page2}</span>
          </div>
        </div>
      )}
    </article>
  );
}
