import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { UIStrings } from '../i18n/ui';
import { getLocalizedCancerName, type LocaleCode } from '../i18n/locales';
import type { KnowledgeBase } from '../types/knowledge';
import { EASINGS, SPRINGS } from '../lib/motion';
import { FEATURED_CORE_RSIDS } from '../utils/locusMetrics';
import { normalizeQuery } from '../utils/search';
import { BatchTraceAccordion } from './BatchTraceAccordion';
import { CommandBar } from './CommandBar';
import { LocusDataTable, type WorkbenchRow } from './LocusDataTable';
import { LocusInspectorDrawer } from './LocusInspectorDrawer';

interface HeroSearchStageProps {
  kb: KnowledgeBase;
  ui: UIStrings;
  lang: LocaleCode;
  query: string;
  selectedCancerId: string;
  reportRsids: Set<string>;
  batchSummary?: {
    matchedCount: number;
    highRiskCount: number;
    cancersCount: number;
  } | null;
  onSelectCancerId: (id: string) => void;
  onChangeQuery: (val: string) => void;
  onSubmitSearch: (query: string) => void;
  onUploadExcel: (file: File) => void;
  onOpenCommandPalette: () => void;
  onToggleReportRsid: (rsid: string) => void;
  onOpenProofingStudio: () => void;
}

export function HeroSearchStage({
  kb,
  ui,
  lang,
  query,
  selectedCancerId,
  reportRsids,
  batchSummary,
  onSelectCancerId,
  onChangeQuery,
  onSubmitSearch,
  onUploadExcel,
  onOpenCommandPalette,
  onToggleReportRsid,
  onOpenProofingStudio,
}: HeroSearchStageProps) {
  const [showAllLoci, setShowAllLoci] = useState(false);
  const [drawerRsid, setDrawerRsid] = useState<string | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const filterStripRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    isDown: boolean;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  }>({ isDown: false, startX: 0, startScrollLeft: 0, moved: false });
  const reduced = useReducedMotion();

  const cancers = useMemo(() => Object.values(kb.cancers), [kb.cancers]);

  const updateScrollEdges = useCallback(() => {
    const el = filterStripRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = filterStripRef.current;
    if (!el) return;
    updateScrollEdges();

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.deltaY !== 0) {
        const atStart = el.scrollLeft <= 0 && e.deltaY < 0;
        const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 && e.deltaY > 0;
        if (!atStart && !atEnd) {
          e.preventDefault();
          el.scrollLeft += e.deltaY;
        }
      }
    };

    const ro = new ResizeObserver(updateScrollEdges);
    ro.observe(el);
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('scroll', updateScrollEdges, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('scroll', updateScrollEdges);
    };
  }, [updateScrollEdges, cancers.length, lang]);

  const scrollFilterBy = (delta: number) => {
    filterStripRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleStripPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !filterStripRef.current) return;
    dragStateRef.current = {
      isDown: true,
      startX: e.clientX,
      startScrollLeft: filterStripRef.current.scrollLeft,
      moved: false,
    };
  };

  const handleStripPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.isDown || !filterStripRef.current) return;
    const dx = e.clientX - st.startX;
    if (Math.abs(dx) > 5) st.moved = true;
    if (st.moved) {
      filterStripRef.current.scrollLeft = st.startScrollLeft - dx;
    }
  };

  const handleStripPointerUp = () => {
    dragStateRef.current.isDown = false;
  };

  const handleSelectCancerTab = (id: string, target: HTMLButtonElement) => {
    if (dragStateRef.current.moved) {
      dragStateRef.current.moved = false;
      return;
    }
    onSelectCancerId(id);
    target.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };

  const rows = useMemo<WorkbenchRow[]>(() => {
    const q = normalizeQuery(query);
    const allLoci = Object.values(kb.loci);

    let pool = allLoci;
    if (!q && selectedCancerId === 'all' && !showAllLoci) {
      pool = FEATURED_CORE_RSIDS.map((id) => kb.loci[id]).filter(Boolean);
    }

    const mapped: WorkbenchRow[] = [];
    for (const locus of pool) {
      const assoc =
        selectedCancerId !== 'all'
          ? locus.associations.find((a) => a.cancerId === selectedCancerId)
          : locus.associations[0];
      if (!assoc) continue;

      const primaryCancer = kb.cancers[assoc.cancerId];
      if (!primaryCancer) continue;

      if (q) {
        const hay = normalizeQuery(
          `${locus.rsid} ${locus.genes.join(' ')} ${locus.associations
            .map(
              (a) =>
                `${a.cancerName} ${kb.cancers[a.cancerId]?.nameEn ?? ''} ${kb.cancers[a.cancerId]?.nameZh ?? ''}`
            )
            .join(' ')}`
        );
        if (!hay.includes(q)) continue;
      }

      mapped.push({
        locus,
        primaryCancer,
        gene: assoc.gene,
        referenceGenotype: assoc.referenceGenotype,
      });
    }

    return mapped;
  }, [kb, query, selectedCancerId, showAllLoci]);

  const drawerLocus = drawerRsid ? kb.loci[drawerRsid.toLowerCase()] ?? null : null;

  // Collapse Hero headline cleanly when filtering, typing, or viewing all loci
  const isCompact =
    query.trim().length > 0 ||
    selectedCancerId !== 'all' ||
    showAllLoci ||
    Boolean(batchSummary);

  return (
    <main className="relative mx-auto flex min-h-screen w-full max-w-[1040px] flex-col items-center px-5 pb-16">
      {/* Ultra-Subtle Pearlescent Hero Ambient Wash (opacity <= 0.13) */}
      <div
        aria-hidden="true"
        className="hero-pearlescent-wash no-print pointer-events-none fixed inset-x-0 top-0 z-0 h-[480px]"
      />

      <motion.div
        layout="position"
        transition={SPRINGS.layout}
        className={`relative z-10 w-full ${isCompact ? 'pt-24' : 'pt-24 sm:pt-28'}`}
      >
        {/* Collapsible Hero Headline (no eyebrow kicker above H1) */}
        <AnimatePresence initial={false}>
          {!isCompact && (
            <motion.div
              key="hero-headline"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, height: 'auto', filter: 'blur(0px)' }}
              exit={
                reduced
                  ? { opacity: 0, height: 0 }
                  : { opacity: 0, height: 0, y: -6, filter: 'blur(4px)' }
              }
              transition={{ duration: 0.24, ease: EASINGS.smoothOut }}
              className="overflow-hidden text-center"
            >
              <h1 className="font-serif-display text-[44px] font-semibold leading-[1.15] tracking-[-0.025em] text-[#0F1115] sm:text-[48px] lg:text-[52px]">
                <span>{ui.heroTitleBefore}</span>
                <span className="text-[#6366F1]">{ui.heroTitleAccent}</span>
                <span>{ui.heroTitleAfter}</span>
              </h1>
              <p className="mx-auto mt-3.5 max-w-xl text-[15.5px] leading-[1.7] text-[#6B7280] sm:text-[16px]">
                {ui.homeSubtitle}
              </p>
              <div className="h-7 sm:h-8" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dual-Layer Nested Capsule Search Pod (z-40 above top blur z-20) */}
        <motion.div
          layout="position"
          transition={SPRINGS.layout}
          className="sticky top-20 z-40 mx-auto w-full max-w-[680px]"
        >
          <CommandBar
            kb={kb}
            ui={ui}
            lang={lang}
            value={query}
            onChange={onChangeQuery}
            onSubmit={onSubmitSearch}
            onUploadExcel={onUploadExcel}
            onOpenCommandPalette={onOpenCommandPalette}
            variant="hero"
          />
        </motion.div>

        {/* muuuuu.org Japanese Minimalist Vertical-Divider + Dual-Line Sliding-Underline Cancer Filter Strip */}
        <motion.div layout="position" transition={SPRINGS.layout} className="relative mx-auto mt-6 w-full max-w-[920px]">
          {canScrollLeft && (
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center bg-gradient-to-r from-white via-white/95 to-transparent pr-6">
              <button
                type="button"
                onClick={() => scrollFilterBy(-320)}
                aria-label="Scroll cancer tabs left"
                className="pointer-events-auto inline-flex h-7 w-7 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#3F3F46] shadow-xs transition-colors hover:border-black/20 hover:text-[#0F1115]"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          )}

          <div
            ref={filterStripRef}
            onPointerDown={handleStripPointerDown}
            onPointerMove={handleStripPointerMove}
            onPointerUp={handleStripPointerUp}
            onPointerCancel={handleStripPointerUp}
            onPointerLeave={handleStripPointerUp}
            role="tablist"
            aria-label={ui.navCancers25}
            className="no-scrollbar flex select-none items-center overflow-x-auto border-b border-black/[0.10] pr-10 cursor-grab active:cursor-grabbing"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCancerId === 'all'}
              onClick={(e) => handleSelectCancerTab('all', e.currentTarget)}
              className={`relative shrink-0 whitespace-nowrap px-5 py-3 text-[14px] transition-colors ${
                selectedCancerId === 'all'
                  ? 'font-semibold text-[#0F1115]'
                  : 'text-[#3F3F46] hover:text-[#0F1115]'
              }`}
            >
              <span>{ui.workbenchAllFilter}</span>
              {selectedCancerId === 'all' && (
                <motion.div
                  layoutId="cancer-tab-underline"
                  transition={{ duration: 0.24, ease: EASINGS.smoothOut }}
                  className="absolute bottom-0 left-4 right-4 h-[1.5px] bg-[#0F1115]"
                />
              )}
            </button>

            {cancers.map((c, idx) => {
              const active = selectedCancerId === c.id;
              const primaryName = getLocalizedCancerName(c, lang);
              const indexStr = String(idx + 1).padStart(2, '0');
              return (
                <div key={c.id} className="flex shrink-0 items-center">
                  <span className="h-6 w-[1px] shrink-0 bg-black/15" aria-hidden="true" />
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={(e) => handleSelectCancerTab(c.id, e.currentTarget)}
                    className={`relative shrink-0 px-5 py-2.5 transition-colors ${
                      active
                        ? 'text-[#0F1115]'
                        : 'text-[#3F3F46] hover:text-[#0F1115]'
                    }`}
                  >
                    <div className="flex items-start gap-2 text-left">
                      <span
                        className={`shrink-0 pt-[3px] font-data text-[11px] ${
                          active ? 'font-semibold text-[#0F1115]' : 'text-[#9CA3AF]'
                        }`}
                      >
                        {indexStr}
                      </span>
                      <div className="flex flex-col leading-tight">
                        <span
                          className={`whitespace-nowrap text-[14px] ${
                            active ? 'font-semibold' : 'font-medium'
                          }`}
                        >
                          {primaryName}
                        </span>
                        {lang !== 'en' && (
                          <span className="mt-0.5 whitespace-nowrap text-[10.5px] font-normal text-[#9CA3AF]">
                            {c.nameEn}
                          </span>
                        )}
                      </div>
                    </div>
                    {active && (
                      <motion.div
                        layoutId="cancer-tab-underline"
                        transition={{ duration: 0.24, ease: EASINGS.smoothOut }}
                        className="absolute bottom-0 left-4 right-4 h-[1.5px] bg-[#0F1115]"
                      />
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {canScrollRight && (
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 flex items-center bg-gradient-to-l from-white via-white/95 to-transparent pl-8">
              <button
                type="button"
                onClick={() => scrollFilterBy(320)}
                aria-label="Scroll cancer tabs right"
                className="pointer-events-auto inline-flex h-7 w-7 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#3F3F46] shadow-xs transition-colors hover:border-black/20 hover:text-[#0F1115]"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          )}
        </motion.div>

        {/* Optional Collapsible Excel Batch Trace Accordion */}
        {batchSummary && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: EASINGS.smoothOut }}
            className="mx-auto mt-5 w-full max-w-[920px]"
          >
            <BatchTraceAccordion
              ui={ui}
              cancersCount={batchSummary.cancersCount}
              matchedCount={batchSummary.matchedCount}
              highRiskCount={batchSummary.highRiskCount}
              onOpenStudio={onOpenProofingStudio}
            />
          </motion.div>
        )}

        {/* Frameless High-Whitespace Locus List */}
        <motion.div layout="position" transition={SPRINGS.layout} className="mx-auto mt-6 w-full max-w-[920px]">
          <LocusDataTable
            kb={kb}
            ui={ui}
            lang={lang}
            query={query}
            rows={rows}
            selectedRsid={drawerRsid}
            selectedCancerId={selectedCancerId}
            showAllLoci={showAllLoci}
            reportRsids={reportRsids}
            onSelectRsid={setDrawerRsid}
            onToggleShowAll={setShowAllLoci}
            onToggleReportRsid={onToggleReportRsid}
            onCloseDrawer={() => setDrawerRsid(null)}
          />
        </motion.div>
      </motion.div>

      {/* Right Slide-Over Inspector Drawer (Only mounts when a locus is clicked) */}
      <LocusInspectorDrawer
        kb={kb}
        ui={ui}
        lang={lang}
        locus={drawerLocus}
        preferredCancerId={selectedCancerId}
        inReport={
          drawerLocus ? reportRsids.has(drawerLocus.rsid.toLowerCase()) : false
        }
        onClose={() => setDrawerRsid(null)}
        onToggleReportRsid={onToggleReportRsid}
        onOpenFullDetail={onSubmitSearch}
      />
    </main>
  );
}
