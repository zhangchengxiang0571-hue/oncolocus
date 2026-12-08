import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Search } from 'lucide-react';
import { formatSexLabel, type UIStrings } from '../i18n/ui';
import { getLocalizedCancerName, type LocaleCode } from '../i18n/locales';
import type { ApplicableSex, KnowledgeBase } from '../types/knowledge';
import { EASINGS } from '../lib/motion';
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

  return (
    <main className={`${RESULTS_WIDTH} relative z-10 px-5 pb-16 pt-24 sm:px-8 sm:pt-24`}>
      <header className="border-b border-black/[0.08] pb-6">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <h1 className="font-serif-display text-balance text-[30px] font-bold leading-[1.12] tracking-[-0.03em] text-[#0F1115] sm:text-[38px]">
              {ui.catalogTitle}
            </h1>
            <p className="mt-1.5 text-sm leading-[1.65] text-[#6B7280]">{ui.catalogSubtitle}</p>
          </div>
          <span className="font-sans text-xs font-medium text-[#6B7280] tabular-nums">
            {ui.catalogCountSummary(kb.meta.totalCancers, kb.meta.totalUniqueRsids)}
          </span>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex h-10 min-w-[240px] max-w-md flex-1 items-center gap-2.5 rounded-full border border-black/[0.08] bg-[#F7F7F8] px-4 transition-colors focus-within:border-[#6366F1] focus-within:bg-white">
            <Search className="h-4 w-4 shrink-0 text-[#71717A]" strokeWidth={1.65} />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={ui.catalogSearchPlaceholder}
              aria-label={ui.catalogSearchPlaceholder}
              className="w-full bg-transparent text-[14px] text-[#0F1115] placeholder:text-[#71717A] focus:outline-none"
            />
          </div>

          {/* Unified sliding segmented pill (matching A4 zoom pill & Page 1 motion cadence) */}
          <div
            role="tablist"
            aria-label={ui.applicableSexLabel}
            className="inline-flex items-center rounded-full border border-black/[0.06] bg-[#F7F7F8] p-1"
          >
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
                  className={`relative whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1]/40 ${
                    active ? 'text-white' : 'text-[#6B7280] hover:text-[#0F1115]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="catalog-sex-pill"
                      transition={{ duration: 0.22, ease: EASINGS.smoothOut }}
                      className="absolute inset-0 rounded-full bg-[#111113]"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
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

              {grouped.map(({ sex, cancers }) =>
                cancers.length === 0 ? null : (
                  <section key={sex}>
                    <h2 className="mb-3 flex items-baseline gap-2.5 border-b border-black/[0.12] pb-2.5">
                      <span className="text-[18px] font-semibold text-[#0F1115]">
                        {formatSexLabel(sex, ui)}
                      </span>
                      <span className="font-sans text-xs font-medium text-[#71717A] tabular-nums">
                        ({String(cancers.length).padStart(2, '0')})
                      </span>
                    </h2>

                    <div className="grid sm:grid-cols-2">
                      {cancers.map((c, idx) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onSelect(c.name)}
                          aria-label={`${ui.suggestionTypeCancer}: ${c.name}`}
                          className={`group flex w-full items-center justify-between gap-4 border-b border-black/[0.08] py-4 text-left transition-colors hover:bg-[#F7F7F8] ${
                            idx % 2 === 0 ? 'sm:border-r sm:border-r-black/[0.08] sm:pr-7' : 'sm:pl-7'
                          }`}
                        >
                          <span className="min-w-0 flex-1 pl-2">
                            <span className="block truncate text-[15px] font-medium text-[#0F1115] transition-colors group-hover:text-[#6366F1]">
                              {getLocalizedCancerName(c, lang)}
                            </span>
                            {lang !== 'en' && (
                              <span className="mt-0.5 block truncate text-xs text-[#71717A]">
                                {c.nameEn}
                              </span>
                            )}
                          </span>
                          <span className="flex shrink-0 items-center gap-2.5 pr-2">
                            <span className="font-sans text-[12.5px] font-medium text-[#52525B] tabular-nums transition-colors group-hover:text-[#0F1115]">
                              {ui.catalogLociUnit(c.rsids.length)}
                            </span>
                            <ArrowRight
                              className="h-3.5 w-3.5 text-[#71717A] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0F1115]"
                              strokeWidth={1.65}
                            />
                          </span>
                        </button>
                      ))}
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
