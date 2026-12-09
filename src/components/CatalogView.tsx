import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Search, X } from 'lucide-react';
import { formatSexLabel, type UIStrings } from '../i18n/ui';
import { getLocalizedCancerName, type LocaleCode } from '../i18n/locales';
import type { ApplicableSex, KnowledgeBase } from '../types/knowledge';
import { EASINGS } from '../lib/motion';
import { Eyebrow } from '../ui/Editorial';
import { RESULTS_WIDTH } from '../ui/tokens';

interface CatalogViewProps {
  kb: KnowledgeBase;
  ui: UIStrings;
  lang: LocaleCode;
  onSelect: (query: string) => void;
}

type SexFilter = 'all' | ApplicableSex;

const SEX_ORDER: ApplicableSex[] = ['both', 'female', 'male'];
const FILTER_OPTIONS: SexFilter[] = ['all', 'both', 'female', 'male'];
const MAX_LOCUS_HITS = 50;

/**
 * Pure-White Minimalist 25-Cancer Panel Catalog (zero boxed cards, 1px hairlines,
 * unified sliding pill + Blur-Up list transitions matching HeroSearchStage).
 */
export function CatalogView({ kb, ui, lang, onSelect }: CatalogViewProps) {
  const [filter, setFilter] = useState('');
  const [sexFilter, setSexFilter] = useState<SexFilter>('all');
  const reduced = useReducedMotion();

  const q = filter.trim().toLowerCase();

  const grouped = useMemo(
    () =>
      SEX_ORDER.filter((sex) => sexFilter === 'all' || sex === sexFilter).map((sex) => ({
        sex,
        cancers: Object.values(kb.cancers)
          .filter(
            (c) =>
              c.applicableSex === sex &&
              (!q || [c.name, c.nameZh, c.nameEn, c.id].some((s) => s.toLowerCase().includes(q)))
          )
          .sort((a, b) => b.rsids.length - a.rsids.length),
      })),
    [kb, q, sexFilter]
  );

  const locusHits = useMemo(() => {
    if (!q) return [];
    return Object.values(kb.loci).filter(
      (l) =>
        (sexFilter === 'all' || l.applicableSex === sexFilter) &&
        (l.rsid.toLowerCase().includes(q) || l.genes.some((g) => g.toLowerCase().includes(q)))
    );
  }, [kb, q, sexFilter]);

  const shownLoci = locusHits.slice(0, MAX_LOCUS_HITS);
  const truncated = locusHits.length > MAX_LOCUS_HITS;
  const hasCancerMatch = grouped.some((g) => g.cancers.length > 0);
  const isEmpty = q !== '' && !hasCancerMatch && locusHits.length === 0;
  const maxLociCount = useMemo(
    () => Math.max(1, ...Object.values(kb.cancers).map((c) => c.rsids.length)),
    [kb.cancers]
  );

  return (
    <main className={`${RESULTS_WIDTH} relative z-10 px-5 pb-20 pt-24 sm:px-8 sm:pt-28`}>
      <header className="rise-in pb-7 text-[#111113]">
        <Eyebrow index="ATLAS" className="mb-3">
          {ui.atlasPlateCaption}
        </Eyebrow>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="display-serif text-[34px] text-[#0B0C0E] sm:text-[46px]">
              {ui.catalogTitle}
            </h1>
            <p className="mt-2.5 max-w-[56ch] text-[14.5px] leading-[1.65] text-[#52525B]">
              {ui.catalogSubtitle}
            </p>
          </div>
          <div className="flex items-baseline gap-5 border-l border-black/[0.1] pl-5">
            <div>
              <div className="mono-caps text-[#8B8B93]">Panels</div>
              <div className="display-numeral mt-1 text-[34px] text-[#0B0C0E]">
                {String(kb.meta.totalCancers).padStart(2, '0')}
              </div>
            </div>
            <div className="border-l border-black/[0.08] pl-5">
              <div className="mono-caps text-[#8B8B93]">Loci</div>
              <div className="display-numeral mt-1 text-[34px] text-[#0B0C0E]">
                {kb.meta.totalUniqueRsids}
              </div>
            </div>
          </div>
        </div>

        <div className="folio-rule mt-6" />

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex h-10 min-w-[240px] max-w-md flex-1 items-center gap-2.5 rounded-full border border-black/[0.1] bg-white px-4 shadow-[0_1px_2px_rgba(17,17,19,0.03)] transition-all focus-within:border-[#111113]/55 focus-within:ring-2 focus-within:ring-black/[0.06]">
            <Search className="h-4 w-4 shrink-0 text-[#71717A]" strokeWidth={1.65} />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && filter) {
                  e.preventDefault();
                  setFilter('');
                }
              }}
              placeholder={ui.catalogSearchPlaceholder}
              aria-label={ui.catalogSearchPlaceholder}
              className="w-full bg-transparent text-[14px] text-[#0F1115] placeholder:text-[#71717A] focus:outline-none"
            />
            {filter && (
              <button
                type="button"
                onClick={() => setFilter('')}
                aria-label="Clear"
                className="shrink-0 rounded-full p-0.5 text-[#71717A] transition-colors hover:bg-black/[0.06] hover:text-[#111113]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.8} />
              </button>
            )}
          </div>

          {/* GPU-composited sliding segmented control — zero clipping */}
          <div
            role="tablist"
            aria-label={ui.applicableSexLabel}
            className="relative grid grid-cols-4 overflow-hidden rounded-full border border-black/[0.08] bg-[#F4F4F5] p-1"
          >
            <span
              aria-hidden="true"
              className="seg-thumb pointer-events-none absolute bottom-1 left-1 top-1 w-[calc((100%-8px)/4)] rounded-full bg-[#111113] shadow-[0_2px_8px_-2px_rgba(17,17,19,0.4)]"
              style={{
                transform: `translate3d(${FILTER_OPTIONS.indexOf(sexFilter) * 100}%, 0, 0)`,
              }}
            />
            {FILTER_OPTIONS.map((opt) => {
              const active = sexFilter === opt;
              const label = opt === 'all' ? ui.catalogAllFilter : formatSexLabel(opt, ui);
              return (
                <button
                  key={opt}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSexFilter(opt)}
                  className={`relative z-10 min-w-[72px] whitespace-nowrap rounded-full px-3.5 py-1.5 text-center text-[12.5px] font-medium transition-colors duration-200 focus:outline-none ${
                    active ? 'text-white' : 'text-[#52525B] hover:text-[#111113]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="pt-8">
        <AnimatePresence mode="wait" initial={false}>
          {isEmpty ? (
            <motion.p
              key={`empty-${sexFilter}|${q}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14, ease: EASINGS.smoothOut }}
              className="py-16 text-center text-sm text-[#6B7280]"
            >
              {ui.catalogEmpty}
            </motion.p>
          ) : (
            <motion.div
              key={`${sexFilter}|${q}`}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10, filter: 'blur(3px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: EASINGS.smoothOut }}
              className="space-y-12"
            >
              {shownLoci.length > 0 && (
                <div className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
                  {shownLoci.map((locus) => {
                    const cancerNames = Array.from(
                      new Set(locus.associations.map((a) => a.cancerName))
                    );
                    return (
                      <button
                        key={locus.rsid}
                        type="button"
                        onClick={() => onSelect(locus.rsid)}
                        aria-label={`${ui.suggestionTypeRsid}: ${locus.rsid}`}
                        className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 px-3 py-3 text-left transition-colors hover:bg-[#F7F7F8]"
                      >
                        <span className="font-data text-[13.5px] font-semibold text-[#0F1115]">
                          {locus.rsid}
                        </span>
                        <span className="font-data text-[12.5px] text-[#6B7280]">
                          {locus.genes.join(', ')}
                        </span>
                        {cancerNames.length > 0 && (
                          <span className="ml-auto min-w-0 truncate text-[12.5px] text-[#71717A]">
                            {cancerNames.join(' · ')}
                          </span>
                        )}
                      </button>
                    );
                  })}
                  {truncated && (
                    <p className="px-3 py-2 text-xs text-[#71717A]">…</p>
                  )}
                </div>
              )}

              {grouped.map(({ sex, cancers }, groupIdx) =>
                cancers.length === 0 ? null : (
                  <section key={sex}>
                    <div className="mb-1 flex items-baseline justify-between border-b-[1.5px] border-[#111113] pb-2.5">
                      <h2 className="flex items-baseline gap-3">
                        <span className="font-jet text-[11px] font-medium text-[#8B8B93]">
                          § 0{groupIdx + 1}
                        </span>
                        <span className="font-serif-display text-[21px] font-semibold tracking-[-0.02em] text-[#0B0C0E]">
                          {formatSexLabel(sex, ui)}
                        </span>
                      </h2>
                      <span className="mono-caps tabular-nums text-[#71717A]">
                        {String(cancers.length).padStart(2, '0')} Panels
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-2">
                      {cancers.map((c, idx) => {
                        const densityPct = Math.max(8, Math.round((c.rsids.length / maxLociCount) * 100));
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => onSelect(c.name)}
                            aria-label={`${ui.suggestionTypeCancer}: ${c.name}`}
                            className={`index-row group flex w-full items-center justify-between gap-4 border-b border-black/[0.08] py-4.5 text-left transition-colors duration-150 hover:bg-[#F7F7F8] ${
                              idx % 2 === 0 ? 'sm:border-r sm:border-r-black/[0.08] sm:pr-7' : 'sm:pl-7'
                            }`}
                          >
                            <span className="flex min-w-0 flex-1 items-baseline gap-3.5 pl-2">
                              <span className="index-num shrink-0 font-jet text-[11.5px] tabular-nums text-[#A1A1AA] group-hover:text-[#111113]">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate font-serif-display text-[16px] font-semibold tracking-[-0.015em] text-[#111113] transition-transform duration-200 group-hover:translate-x-0.5">
                                  {getLocalizedCancerName(c, lang)}
                                </span>
                                {lang !== 'en' && (
                                  <span className="mt-0.5 block truncate font-mono text-[11px] text-[#71717A]">
                                    {c.nameEn}
                                  </span>
                                )}
                              </span>
                            </span>
                            <span className="flex shrink-0 items-center gap-3 pr-2">
                              <span className="flex flex-col items-end gap-1">
                                <span className="font-jet text-[12px] font-medium text-[#3F3F46] tabular-nums transition-colors group-hover:text-[#0F1115]">
                                  {ui.catalogLociUnit(c.rsids.length)}
                                </span>
                                <span className="block h-[2px] w-14 overflow-hidden rounded-full bg-black/[0.07]">
                                  <span
                                    className="block h-full rounded-full bg-[#111113]/40 transition-colors duration-200 group-hover:bg-[#111113]"
                                    style={{ width: `${densityPct}%` }}
                                  />
                                </span>
                              </span>
                              <ArrowRight
                                className="h-3.5 w-3.5 text-[#71717A] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#111113]"
                                strokeWidth={1.65}
                              />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
