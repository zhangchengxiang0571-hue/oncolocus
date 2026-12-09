import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { Check, Plus } from 'lucide-react';
import type { ApplicableSex, RiskLevel } from '../types/knowledge';
import type { LocaleCode } from '../i18n/locales';
import { SPRINGS } from '../lib/motion';
import { getConsumerUI } from './consumerI18n';
import { getGlossaryEntry, getRiskToneMeta, LAYMAN_GLOSSARY } from './laymanFormatter';

export function SexBadge({ sex, lang = 'zh' }: { sex: ApplicableSex; lang?: LocaleCode }) {
  if (sex === 'both') return null;
  const ui = getConsumerUI(lang);
  const isFemale = sex === 'female';
  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[10.5px] font-medium"
      style={{
        backgroundColor: isFemale ? '#FCE7F3' : '#E0E7FF',
        color: isFemale ? '#BE185D' : '#4338CA',
      }}
    >
      {isFemale ? ui.sexFemaleOnly : ui.sexMaleOnly}
    </span>
  );
}

export function RiskPill({ level, short = false, lang = 'zh' }: { level: RiskLevel; short?: boolean; lang?: LocaleCode }) {
  const tone = getRiskToneMeta(level, lang);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium text-[#0F172A]"
      style={{ backgroundColor: tone.soft, borderColor: tone.border }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: tone.color }} />
      {short ? tone.shortLabel : tone.label}
    </span>
  );
}

export function AddSheetButton({
  added,
  onClick,
  label,
  addedLabel,
  lang = 'zh',
  size = 'md',
}: {
  added: boolean;
  onClick: () => void;
  label?: string;
  addedLabel?: string;
  lang?: LocaleCode;
  size?: 'sm' | 'md';
}) {
  const ui = getConsumerUI(lang);
  const resolvedLabel = label ?? ui.btnAddToSheet;
  const resolvedAdded = addedLabel ?? ui.btnAdded;
  const sizing =
    size === 'sm'
      ? 'h-8 min-w-[78px] px-3 text-[12px]'
      : 'h-10 px-4.5 text-[13px]';
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      transition={SPRINGS.tactile}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full font-medium transition-all ${sizing} ${
        added
          ? 'bg-[#E0F2FE] text-[#0369A1] ring-1 ring-[#BAE6FD]'
          : 'btn-health-primary'
      }`}
    >
      {added ? <Check className="h-3.5 w-3.5" strokeWidth={2.4} /> : <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />}
      {added ? resolvedAdded : resolvedLabel}
    </motion.button>
  );
}

/** Apple Health floating surface card: 20px radius, soft clinical elevation. */
export function SoftCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`companion-panel rounded-[20px] p-5 sm:p-6 ${className}`}>
      {children}
    </div>
  );
}

export function GlossaryTip({
  term,
  lang = 'zh',
  children,
}: {
  term: keyof typeof LAYMAN_GLOSSARY;
  lang?: LocaleCode;
  children?: ReactNode;
}) {
  const entry = getGlossaryEntry(term, lang);
  return (
    <details className="group relative inline-block align-baseline">
      <summary className="inline cursor-pointer list-none border-b border-dotted border-[#94A3B8] text-inherit [&::-webkit-details-marker]:hidden">
        {children ?? entry.term}
      </summary>
      <span
        role="tooltip"
        className="absolute left-1/2 top-full z-30 mt-1.5 w-[min(16.5rem,calc(100vw-3rem))] -translate-x-1/2 rounded-[14px] border border-slate-900/[0.06] bg-white/95 px-3.5 py-2.5 text-left text-[11.5px] font-normal leading-[1.6] text-[#475569] shadow-[0_14px_36px_-12px_rgba(15,23,42,0.22)] backdrop-blur-md"
      >
        {entry.detail}
      </span>
    </details>
  );
}
