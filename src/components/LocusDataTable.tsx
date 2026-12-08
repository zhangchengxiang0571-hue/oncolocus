import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check } from 'lucide-react';
import type { UIStrings } from '../i18n/ui';
import { getLocalizedCancerName, type LocaleCode } from '../i18n/locales';
import type { CancerEntry, KnowledgeBase, LocusEntry } from '../types/knowledge';
import { EASINGS } from '../lib/motion';
import { BilingualText } from '../ui/BilingualText';
import { DelayedTooltip } from './DelayedTooltip';
import { formatAncestryLabel, formatPValue, getLocusVisualMeta } from '../utils/locusMetrics';

export interface WorkbenchRow {
  locus: LocusEntry;
  primaryCancer: CancerEntry;
  gene: string;
  referenceGenotype: string;
}

interface LocusDataTableProps {
  kb: KnowledgeBase;
  ui: UIStrings;
  lang: LocaleCode;
  query: string;
  rows: WorkbenchRow[];
  selectedRsid: string | null;
  selectedCancerId: string;
  showAllLoci: boolean;
  reportRsids: Set<string>;
  onSelectRsid: (rsid: string) => void;
  onToggleShowAll: (showAll: boolean) => void;
  onToggleReportRsid: (rsid: string) => void;
  onCloseDrawer: () => void;
}

/**
 * Frameless High-Whitespace Locus List (#FFFFFF ground, 56px rows, 1px hairline dividers,
 * Blur-Up staggered entrance up to 12 rows, zero boxed chips or colorful badges).
 */
export function LocusDataTable({
  kb,
  ui,
  lang,
  query,
  rows,
  selectedRsid,
  selectedCancerId,
  showAllLoci,
  reportRsids,
  onSelectRsid,
  onToggleShowAll,
  onToggleReportRsid,
  onCloseDrawer,
}: LocusDataTableProps) {
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const reduced = useReducedMotion();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        !!target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (typing || document.querySelector('[role="dialog"]')) return;
      if (rows.length === 0) return;

      const idx = selectedRsid
        ? rows.findIndex((r) => r.locus.rsid.toLowerCase() === selectedRsid.toLowerCase())
        : -1;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const nextIdx = idx < 0 ? 0 : (idx + 1) % rows.length;
        const nextId = rows[nextIdx].locus.rsid;
        onSelectRsid(nextId);
        rowRefs.current[nextId]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prevIdx = idx <= 0 ? rows.length - 1 : idx - 1;
        const prevId = rows[prevIdx].locus.rsid;
        onSelectRsid(prevId);
        rowRefs.current[prevId]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } else if (e.key === 'Enter' && idx >= 0) {
        if (target?.tagName === 'BUTTON' || target?.tagName === 'A') return;
        e.preventDefault();
        onToggleReportRsid(rows[idx].locus.rsid);
      } else if (e.key === 'Escape' && selectedRsid) {
        e.preventDefault();
        onCloseDrawer();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rows, selectedRsid, onSelectRsid, onToggleReportRsid, onCloseDrawer]);

  return (
    <section aria-label={ui.workbenchTitle} className="w-full">
      {/* Subtle monochrome column header */}
      <div className="grid grid-cols-[minmax(0,1.35fr)_minmax(0,0.55fr)_minmax(0,1.35fr)] items-center gap-4 border-b border-black/[0.08] px-3 py-3 text-[12px] font-medium tracking-[0.02em] text-[#6B7280] sm:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)_minmax(0,0.5fr)_minmax(0,1.65fr)]">
        <span>{ui.workbenchColGeneRsid}</span>
        <span className="hidden sm:block">{ui.workbenchColBand} · GRCh38</span>
        <span className="text-right">{ui.workbenchColOr}</span>
        <span className="text-right">{ui.workbenchColTier}</span>
      </div>

      {/* Frameless 56px rows with AnimatePresence mode="wait" filter/query transition */}
      <AnimatePresence mode="wait" initial={false}>
        {rows.length === 0 ? (
          <motion.div
            key={`empty-${selectedCancerId}|${query}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12, ease: EASINGS.smoothOut }}
            className="border-b border-black/[0.08] py-16 text-center text-sm text-[#6B7280]"
          >
            {ui.workbenchEmptyFilter}
          </motion.div>
        ) : (
          <motion.div
            key={`${selectedCancerId}|${query}`}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12, ease: EASINGS.smoothOut }}
            className="divide-y divide-black/[0.08] border-b border-black/[0.08]"
          >
            {rows.map(({ locus, primaryCancer, gene }, idx) => {
              const active =
                selectedRsid !== null &&
                locus.rsid.toLowerCase() === selectedRsid.toLowerCase();
              const inReport = reportRsids.has(locus.rsid.toLowerCase());
              const meta = getLocusVisualMeta(locus, primaryCancer.id);
              const hasEvidence = meta.evidence !== null;
              const isHighEffect = hasEvidence && meta.effectOr >= 1.6;
              const isProtective = hasEvidence && meta.effectOr < 1.0;
              const staggerDelay = Math.min(idx, 10) * 0.02;
              const localizedCancer = getLocalizedCancerName(primaryCancer, lang);

              return (
                <motion.div
                  key={locus.rsid}
                  ref={(el) => {
                    rowRefs.current[locus.rsid] = el;
                  }}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectRsid(locus.rsid)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectRsid(locus.rsid);
                    }
                  }}
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: 10, filter: 'blur(3px)' }
                  }
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{
                    duration: 0.24,
                    delay: staggerDelay,
                    ease: EASINGS.smoothOut,
                  }}
                  className={`group relative grid h-[54px] cursor-pointer grid-cols-[minmax(0,1.35fr)_minmax(0,0.55fr)_minmax(0,1.35fr)] items-center gap-4 px-3 transition-colors duration-150 sm:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)_minmax(0,0.5fr)_minmax(0,1.65fr)] ${
                    active ? 'bg-[#F7F7F8]' : 'hover:bg-[#F7F7F8]'
                  }`}
                >
                  {/* 2px Vertical Indicator Bar on Hover or Active */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-y-2 left-0 w-[2px] rounded-full transition-opacity duration-150 ${
                      isHighEffect ? 'bg-[#E11D48]' : 'bg-[#0F1115]'
                    } ${active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                  />

                  {/* Gene / rsID */}
                  <div className="flex min-w-0 flex-col pl-1 sm:flex-row sm:items-baseline sm:gap-2.5">
                    <div className="flex items-baseline gap-1.5">
                      <span className="shrink-0 text-[15px] font-semibold text-[#0F1115]">
                        {gene}
                      </span>
                      {locus.associations.length > 1 && (
                        <span className="shrink-0 font-data text-[12px] text-[#71717A] tabular-nums sm:hidden">
                          ×{locus.associations.length}
                        </span>
                      )}
                    </div>
                    <span className="truncate font-data text-[13.5px] text-[#6B7280] tabular-nums sm:text-[14px]">
                      {locus.rsid}
                    </span>
                    {locus.associations.length > 1 && (
                      <span className="hidden shrink-0 font-data text-[12px] text-[#71717A] tabular-nums sm:inline">
                        ×{locus.associations.length}
                      </span>
                    )}
                  </div>

                  {/* Cytogenetic Band (GRCh38) — only render verified coordinates */}
                  <div className="hidden font-data text-[14px] text-[#6B7280] tabular-nums sm:block">
                    {meta.hasVerifiedCytoband ? meta.cytoband : '—'}
                  </div>

                  {/* Cancer-specific peer-reviewed GWAS Effect OR (strict single-line baseline + hover summary) */}
                  <div className="flex items-center justify-end">
                    {meta.evidence ? (
                      <DelayedTooltip
                        delayMs={350}
                        content={[
                          `OR ${meta.evidence.effectOr.toFixed(2)}${
                            meta.evidence.ci95 !== '—' ? ` (95% CI: ${meta.evidence.ci95})` : ''
                          }`,
                          formatPValue(meta.evidence.pValue, lang),
                          formatAncestryLabel(meta.evidence.ancestry, lang),
                          meta.evidence.citation,
                        ].join(' · ')}
                      >
                        <div
                          className={`flex items-center justify-end gap-1.5 font-data text-[14px] tabular-nums ${
                            isHighEffect
                              ? 'font-semibold text-[#BE123C]'
                              : isProtective
                                ? 'font-medium text-[#0D9488]'
                                : 'font-medium text-[#0F1115]'
                          }`}
                        >
                          {isHighEffect && (
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E11D48]"
                            />
                          )}
                          <span>{`${meta.effectOr.toFixed(2)}×`}</span>
                        </div>
                      </DelayedTooltip>
                    ) : (
                      <span className="font-data text-[14px] font-normal text-[#9CA3AF] tabular-nums">
                        —
                      </span>
                    )}
                  </div>

                  {/* Cancer + Ready Check */}
                  <div className="flex min-w-0 items-center justify-end gap-2">
                    <BilingualText
                      primary={localizedCancer}
                      en={primaryCancer.nameEn}
                      locale={lang}
                      className="truncate text-[13.5px] text-[#6B7280]"
                      enClassName="hidden md:inline text-[12px] font-normal text-[#71717A] ml-1.5 tracking-wide"
                    />
                    {inReport && (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-[#10B981]"
                        strokeWidth={2.2}
                        aria-label={ui.addedToReport}
                      />
                    )}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimalist Footer Row */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1 text-[13px] text-[#64748B]">
        <span className="font-sans">
          {ui.workbenchKeyHint} · {ui.lociCountLabel(rows.length)}
        </span>

        {selectedCancerId === 'all' && (
          <button
            type="button"
            onClick={() => onToggleShowAll(!showAllLoci)}
            className="font-medium text-[#0F1115] underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-[#6366F1]"
          >
            {showAllLoci
              ? ui.showCoreLociBtn
              : ui.showAllLociBtn(kb.meta.totalUniqueRsids)}
          </button>
        )}
      </div>
    </section>
  );
}
