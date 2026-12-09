import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ClipboardList, Plus, Printer, Trash2, X } from 'lucide-react';
import type { BatchMatchResult, KnowledgeBase } from '../types/knowledge';
import { getLocalizedCancerName, type LocaleCode } from '../i18n/locales';
import { SPRINGS } from '../lib/motion';
import { RollingNumber } from '../components/RollingNumber';
import { CropMarks } from '../ui/Editorial';
import { getCancerScreeningMeta } from './cancerScreeningMeta';
import { CheckupPrintDocument, type CheckupSubject } from './CheckupPrintDocument';
import { getConsumerUI } from './consumerI18n';
import { getSystemTheme } from './systemTheme';

interface CheckupSheetStudioProps {
  kb: KnowledgeBase;
  lang: LocaleCode;
  selectedIds: string[];
  subject: CheckupSubject;
  match: BatchMatchResult | null;
  onChangeSubject: (subject: CheckupSubject) => void;
  onRemove: (cancerId: string) => void;
  onAdd: (cancerId: string) => void;
  onClear: () => void;
}

const FIELD_CLASS =
  'mt-1 h-9.5 w-full rounded-[10px] bg-[#F1F5F9] px-3 text-[13px] text-[#0F172A] ring-1 ring-inset ring-slate-900/[0.04] transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30';

export function CheckupSheetStudio({
  kb,
  lang,
  selectedIds,
  subject,
  match,
  onChangeSubject,
  onRemove,
  onAdd,
  onClear,
}: CheckupSheetStudioProps) {
  const ui = getConsumerUI(lang);
  const [includeAppendix, setIncludeAppendix] = useState(false);
  const remaining = Object.values(kb.cancers).filter((cancer) => {
    if (selectedIds.includes(cancer.id)) return false;
    if (subject.sex === 'male' && cancer.applicableSex === 'female') return false;
    if (subject.sex === 'female' && cancer.applicableSex === 'male') return false;
    return true;
  });

  const setField = <K extends keyof CheckupSubject>(key: K, value: CheckupSubject[K]) => {
    onChangeSubject({ ...subject, [key]: value });
  };

  return (
    <main className="mx-auto w-full max-w-[1400px] px-5 pb-16 pt-28 text-[#0F172A] sm:px-7 print:min-h-0 print:p-0">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[348px_minmax(0,1fr)] lg:gap-7">
        <aside className="no-print space-y-4">
          <section className="companion-panel rise-in rounded-[22px] p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-[11px] font-semibold text-[#0369A1]">
                <ClipboardList className="h-3 w-3" strokeWidth={2.2} />
                {ui.sheetEyebrow}
              </span>
              <span className="inline-flex shrink-0 items-baseline rounded-full bg-[#F1F5F9] px-2.5 py-0.5 font-mono text-[13px] font-semibold tabular-nums text-[#0F172A]">
                <RollingNumber value={selectedIds.length} minDigits={2} />
                <span className="ml-1 text-[11px] font-normal text-[#64748B]">{ui.countSuffix}</span>
              </span>
            </div>

            <h1 className="mt-3 text-[24px] font-semibold tracking-[-0.025em] text-[#0F172A]">
              {ui.sheetTitle}
            </h1>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="text-[12.5px] font-semibold text-[#334155]">{ui.subjectSection}</p>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <label className="col-span-2 block">
                  <span className="text-[11.5px] font-medium text-[#64748B]">{ui.fieldName}</span>
                  <input
                    type="text"
                    value={subject.name}
                    onChange={(event) => setField('name', event.target.value)}
                    placeholder={ui.fieldNamePlaceholder}
                    className={FIELD_CLASS}
                  />
                </label>
                <label className="block">
                  <span className="text-[11.5px] font-medium text-[#64748B]">{ui.fieldSex}</span>
                  <select
                    value={subject.sex}
                    onChange={(event) => setField('sex', event.target.value as CheckupSubject['sex'])}
                    className={FIELD_CLASS}
                  >
                    <option value="">{ui.fieldSexUnset}</option>
                    <option value="female">{ui.fieldSexFemale}</option>
                    <option value="male">{ui.fieldSexMale}</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-[11.5px] font-medium text-[#64748B]">{ui.fieldAge}</span>
                  <input
                    type="text"
                    value={subject.age}
                    onChange={(event) => setField('age', event.target.value)}
                    placeholder={ui.fieldAgePlaceholder}
                    className={FIELD_CLASS}
                  />
                </label>
                <label className="col-span-2 block">
                  <span className="text-[11.5px] font-medium text-[#64748B]">{ui.fieldDate}</span>
                  <input
                    type="date"
                    value={subject.date}
                    onChange={(event) => setField('date', event.target.value)}
                    className={`${FIELD_CLASS} font-mono text-[12.5px]`}
                  />
                </label>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12.5px] font-semibold text-[#334155]">{ui.selectedCancersTitle}</p>
                {selectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={onClear}
                    className="inline-flex items-center gap-1 rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11.5px] font-medium text-[#64748B] transition-colors hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3 w-3" strokeWidth={1.8} />
                    {ui.btnClear}
                  </button>
                )}
              </div>
              {selectedIds.length === 0 ? (
                <p className="mt-2.5 rounded-[12px] border border-dashed border-slate-200 bg-[#F8FAFC] px-3.5 py-3.5 text-[12.5px] text-[#64748B]">
                  {ui.emptySelectedCancers}
                </p>
              ) : (
                <ul className="mt-2.5 space-y-2">
                  <AnimatePresence initial={false}>
                    {selectedIds.map((id) => {
                      const cancer = kb.cancers[id];
                      const meta = getCancerScreeningMeta(id, lang);
                      if (!cancer) return null;
                      const displayName = getLocalizedCancerName(cancer, lang);
                      const theme = getSystemTheme(meta?.bodySystem);
                      return (
                        <motion.li
                          key={id}
                          layout
                          initial={{ opacity: 0, y: 6, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -4, scale: 0.97 }}
                          transition={SPRINGS.warm}
                          className="flex items-start justify-between gap-2.5 rounded-[12px] bg-[#F8FAFC] px-3 py-2.5 ring-1 ring-slate-900/[0.04]"
                        >
                          <div className="flex min-w-0 items-start gap-2.5">
                            <span
                              className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: theme.accent }}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-semibold text-[#0F172A]">{displayName}</p>
                              <p className="mt-0.5 truncate text-[11.5px] text-[#64748B]">{meta?.screeningAction.exam}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            aria-label={displayName}
                            onClick={() => onRemove(id)}
                            className="mt-0.5 shrink-0 rounded-full p-1 text-[#94A3B8] transition-colors hover:bg-slate-200/60 hover:text-[#0F172A]"
                          >
                            <X className="h-3.5 w-3.5" strokeWidth={2} />
                          </button>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              )}
              <label className="mt-2.5 flex min-h-[38px] items-center gap-2 rounded-[10px] bg-[#F1F5F9] px-3 ring-1 ring-inset ring-slate-900/[0.04] transition-all focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0071E3]/30">
                <Plus className="h-3.5 w-3.5 shrink-0 text-[#0071E3]" strokeWidth={2.2} />
                <select
                  value=""
                  onChange={(event) => {
                    if (event.target.value) onAdd(event.target.value);
                  }}
                  className="w-full min-w-0 flex-1 bg-transparent py-1.5 text-[12.5px] font-medium text-[#334155] focus:outline-none"
                >
                  <option value="">{ui.addCancerPlaceholder}</option>
                  {remaining.map((cancer) => (
                    <option key={cancer.id} value={cancer.id}>
                      {getLocalizedCancerName(cancer, lang)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <label className="flex cursor-pointer items-center gap-2.5 rounded-[11px] bg-[#F8FAFC] px-3 py-2.5 ring-1 ring-slate-900/[0.04] transition-colors hover:bg-[#F1F5F9]">
                <input
                  type="checkbox"
                  checked={includeAppendix}
                  onChange={(event) => setIncludeAppendix(event.target.checked)}
                  className="h-4 w-4 accent-[#0071E3]"
                />
                <span className="text-[13px] font-medium text-[#0F172A]">{ui.includeAppendixLabel}</span>
              </label>
              <motion.button
                type="button"
                whileTap={{ scale: 0.985 }}
                transition={SPRINGS.tactile}
                onClick={() => window.print()}
                className="btn-health-primary mt-3 inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-full px-4 text-[13.5px] font-medium"
              >
                <Printer className="h-4 w-4" strokeWidth={1.9} />
                {ui.btnPrintPdf}
              </motion.button>
              <p className="mt-2.5 text-[11.5px] leading-[1.6] text-[#64748B]">{ui.printHint}</p>
            </div>
          </section>
        </aside>

        <section>
          <div className="no-print mb-3 flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-[#0284C7]" strokeWidth={1.9} />
              <span className="mono-caps text-[#475569]">{ui.previewLabel}</span>
            </div>
            <span className="rounded-full bg-white/85 px-2.5 py-0.5 font-jet text-[11px] text-[#64748B] shadow-[0_1px_2px_rgba(15,23,42,0.05)] ring-1 ring-slate-900/[0.05]">
              ISO 216 · A4 210 × 297 mm
            </span>
          </div>
          <div className="lightbox-dot-grid-warm rounded-[22px] border border-slate-900/[0.06] p-5 sm:p-10 print:rounded-none print:border-0 print:bg-white print:p-0">
            <div className="sheet-stage relative mx-auto w-full max-w-[794px]">
              <CropMarks tone="cool" />
              <CheckupPrintDocument
                kb={kb}
                lang={lang}
                selectedIds={selectedIds}
                subject={subject}
                includeAppendix={includeAppendix}
                match={match}
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
