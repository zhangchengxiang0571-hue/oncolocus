import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { UIStrings } from '../i18n/ui';
import type { CancerEntry, KnowledgeBase, LocusAssociation, LocusEntry } from '../types/knowledge';
import { EASINGS } from '../lib/motion';
import { getLocusVisualMeta } from '../utils/locusMetrics';

interface LocusSpecimenPlateProps {
  kb: KnowledgeBase;
  ui: UIStrings;
  locus: LocusEntry;
  activeAssoc: LocusAssociation;
  cancer: CancerEntry;
  onSelectRsid: (rsid: string) => void;
}

/**
 * Journal-grade minimalist SVG specimen plate:
 * - Upper: #CBD5E1 dual-strand curves + #6366F1 center arc + dual-layer glass allele rings + 1px H-bond gradients
 * - Lower: Precision gradient Panel Locus Track with 6px->9px hover scale, floating rsID·Gene bubble, and sliding layoutId="locus-track-ring"
 */
export function LocusSpecimenPlate({
  kb,
  ui,
  locus,
  activeAssoc,
  cancer,
  onSelectRsid,
}: LocusSpecimenPlateProps) {
  const [hoveredRsid, setHoveredRsid] = useState<string | null>(null);
  const bondGradId = useId();
  const reduced = useReducedMotion();

  const rawGenotype = (activeAssoc.referenceGenotype || '').trim().toUpperCase();
  const isDiploid = /^[ACGT]{2}$/.test(rawGenotype);
  const base1 = isDiploid ? rawGenotype[0] : null;
  const base2 = isDiploid ? rawGenotype[1] : null;
  const bondsCount =
    isDiploid && (rawGenotype.includes('C') || rawGenotype.includes('G')) ? 3 : 2;

  const meta = getLocusVisualMeta(locus);
  const isHighEffect = meta.effectOr >= 1.6;
  const ringStroke = isHighEffect ? '#E11D48' : '#0F1115';

  const panelRsids = cancer.rsids.filter((id) => Boolean(kb.loci[id]));
  const inspectRsid = hoveredRsid && kb.loci[hoveredRsid] ? hoveredRsid : locus.rsid;
  const inspectLocus = kb.loci[inspectRsid];
  const inspectAssoc =
    inspectLocus?.associations.find((a) => a.cancerId === cancer.id) ??
    inspectLocus?.associations[0];

  const totalDots = panelRsids.length;
  const hoveredIdx = hoveredRsid ? panelRsids.indexOf(hoveredRsid) : -1;
  const hoveredPct =
    hoveredIdx >= 0
      ? totalDots <= 1
        ? 50
        : (hoveredIdx / (totalDots - 1)) * 100
      : 0;

  return (
    <aside
      aria-label={`${locus.rsid} ${ui.specimenAlleleLabel}`}
      className="no-print overflow-visible rounded-[14px] border border-black/[0.08] bg-white"
    >
      {/* Upper: Journal-grade Reference Allele Pair */}
      <div className="border-b border-black/[0.08] px-4 pb-3.5 pt-3.5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
            {ui.specimenAlleleLabel}
          </span>
          <span className="font-data text-[12.5px] font-semibold text-[#0F1115]">
            {activeAssoc.gene} · {rawGenotype || '—'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="shrink-0 rounded-md border border-black/[0.08] px-2 py-0.5 font-data text-[12.5px] font-medium text-[#334155]">
            {locus.rsid}
          </span>

          <svg
            viewBox="0 0 184 68"
            className="h-[68px] w-full max-w-[184px] select-none overflow-visible"
            role="img"
            aria-label={`${locus.rsid} ${rawGenotype}`}
          >
            <defs>
              <linearGradient id={bondGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#94A3B8" stopOpacity="0.25" />
                <stop offset="50%" stopColor="#6366F1" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.25" />
              </linearGradient>
            </defs>

            {/* Two ultra-thin smooth double-strand curves in cool gray #CBD5E1 */}
            <path
              d="M 4 22 C 42 8, 72 8, 92 22 C 112 36, 142 36, 180 22"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <path
              d="M 4 46 C 42 60, 72 60, 92 46 C 112 32, 142 32, 180 46"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="1.25"
              strokeLinecap="round"
            />

            {/* Centered #6366F1 highlight arc */}
            <path
              d="M 64 15.5 C 76 14.5, 84 17, 92 22 C 100 27, 108 29.5, 120 28.5"
              fill="none"
              stroke="#6366F1"
              strokeWidth="1.35"
              strokeLinecap="round"
              opacity="0.72"
            />

            {isDiploid && base1 && base2 ? (
              <motion.g
                key={`${locus.rsid}-${rawGenotype}`}
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, ease: EASINGS.smoothOut }}
                style={{ transformOrigin: '92px 34px' }}
              >
                {/* Hydrogen bond micro-segments (3 for G/C, 2 for A/T) */}
                {Array.from({ length: bondsCount }).map((_, idx) => {
                  const offsetY = bondsCount === 3 ? (idx - 1) * 4.5 : (idx - 0.5) * 5.5;
                  return (
                    <line
                      key={idx}
                      x1="67"
                      y1={34 + offsetY}
                      x2="117"
                      y2={34 + offsetY}
                      stroke={`url(#${bondGradId})`}
                      strokeWidth="1"
                      strokeDasharray={idx === 1 && bondsCount === 3 ? undefined : '2.5 2'}
                      strokeLinecap="round"
                    />
                  );
                })}

                {/* Allele 1 Dual-Layer Glass Ring */}
                <circle
                  cx="52"
                  cy="34"
                  r="19.5"
                  fill="none"
                  stroke="#6366F1"
                  strokeOpacity="0.25"
                  strokeWidth="1"
                />
                <circle
                  cx="52"
                  cy="34"
                  r="15.5"
                  fill="#FFFFFF"
                  stroke={ringStroke}
                  strokeWidth="1.5"
                />
                <text
                  x="52"
                  y="39.5"
                  textAnchor="middle"
                  fontFamily="var(--font-mono)"
                  fontSize="16"
                  fontWeight="600"
                  fill={ringStroke}
                >
                  {base1}
                </text>

                {/* Allele 2 Dual-Layer Glass Ring */}
                <circle
                  cx="132"
                  cy="34"
                  r="19.5"
                  fill="none"
                  stroke="#6366F1"
                  strokeOpacity="0.25"
                  strokeWidth="1"
                />
                <circle
                  cx="132"
                  cy="34"
                  r="15.5"
                  fill="#FFFFFF"
                  stroke={ringStroke}
                  strokeWidth="1.5"
                />
                <text
                  x="132"
                  y="39.5"
                  textAnchor="middle"
                  fontFamily="var(--font-mono)"
                  fontSize="16"
                  fontWeight="600"
                  fill={ringStroke}
                >
                  {base2}
                </text>
              </motion.g>
            ) : (
              <text
                x="92"
                y="38"
                textAnchor="middle"
                fontFamily="var(--font-mono)"
                fontSize="13"
                fontWeight="600"
                fill="#0F1115"
              >
                {rawGenotype || '—'}
              </text>
            )}
          </svg>

          <span className="shrink-0 rounded-md border border-black/[0.08] px-2 py-0.5 font-data text-[12.5px] font-medium text-[#334155]">
            {locus.associations.length}×CA
          </span>
        </div>
      </div>

      {/* Lower: Precision Gradient Panel Locus Track */}
      <div className="bg-[#F8FAFC]/70 px-4 pb-3.5 pt-3">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
            {ui.specimenTrackTitle(totalDots)}
          </span>
          <span className="truncate font-data text-[12px] font-medium text-[#6366F1]">
            {inspectRsid}
            {inspectAssoc ? ` · ${inspectAssoc.gene}` : ''}
          </span>
        </div>

        {/* Precision Track with Sliding Halo Ring & Hover Bubble */}
        <div
          className="relative flex h-7 items-center"
          onMouseLeave={() => setHoveredRsid(null)}
        >
          {/* Gradient ruler line */}
          <div
            aria-hidden="true"
            className="h-[1.5px] w-full rounded-full bg-gradient-to-r from-[#E2E8F0] via-[#CBD5E1] to-[#E2E8F0]"
          />

          {/* Hovered mini bubble */}
          <AnimatePresence>
            {hoveredRsid && inspectAssoc && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14, ease: EASINGS.smoothOut }}
                style={{ left: `${hoveredPct}%` }}
                className="pointer-events-none absolute -top-7 z-30 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#111113]/92 px-2 py-0.5 font-data text-[11px] font-medium text-white shadow-md backdrop-blur-md"
              >
                {hoveredRsid} · {inspectAssoc.gene}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Locus dots */}
          {panelRsids.map((id, idx) => {
            const pct = totalDots <= 1 ? 50 : (idx / (totalDots - 1)) * 100;
            const isCurrent = id === locus.rsid;
            const isHovered = id === hoveredRsid;
            const entry = kb.loci[id];

            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectRsid(id)}
                onMouseEnter={() => setHoveredRsid(id)}
                style={{ left: `${pct}%` }}
                aria-label={`${id} ${entry?.genes.join(', ') ?? ''}`}
                className="group absolute top-1/2 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center focus:outline-none"
              >
                {isCurrent && (
                  <motion.span
                    layoutId="locus-track-ring"
                    transition={{ duration: 0.24, ease: EASINGS.smoothOut }}
                    className="pointer-events-none absolute h-4 w-4 rounded-full border border-[#6366F1]/55 bg-[#6366F1]/14"
                  />
                )}
                <span
                  className={`relative z-10 rounded-full transition-all duration-150 ${
                    isCurrent
                      ? 'h-[7px] w-[7px] bg-[#6366F1]'
                      : isHovered
                        ? 'h-[9px] w-[9px] bg-[#0F1115]'
                        : 'h-[6px] w-[6px] bg-[#CBD5E1] group-hover:h-[9px] group-hover:w-[9px] group-hover:bg-[#0F1115]'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <p className="mt-1 text-[12px] text-[#64748B]">{ui.specimenTrackHint}</p>
      </div>
    </aside>
  );
}

export function CancerPanelSummaryStrip({
  ui,
  cancer,
  loci,
}: {
  ui: UIStrings;
  cancer: CancerEntry;
  loci: LocusEntry[];
}) {
  const pleiotropicCount = loci.filter((l) => l.associations.length > 1).length;
  const totalCohort = cancer.maleLociCount + cancer.femaleLociCount;
  const malePct = totalCohort > 0 ? Math.round((cancer.maleLociCount / totalCohort) * 100) : 50;

  return (
    <div className="no-print mt-5 grid grid-cols-1 gap-4 border-y border-black/[0.08] py-4 sm:grid-cols-3 sm:items-center sm:divide-x sm:divide-black/[0.08]">
      <div className="sm:pr-4">
        <div className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
          {ui.panelLociSidebarTitle}
        </div>
        <div className="mt-1 font-data text-[16px] font-semibold text-[#0F1115]">
          {ui.lociCountLabel(cancer.rsids.length)}
        </div>
      </div>

      <div className="sm:px-5">
        <div className="flex items-center justify-between text-[12px] font-medium text-[#6B7280]">
          <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
            {ui.applicableSexLabel}
          </span>
          <span className="font-data">
            {ui.panelCoverageLabel(cancer.maleLociCount, cancer.femaleLociCount)}
          </span>
        </div>
        <div className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-[#EFEFF1]">
          <div
            className="h-full bg-[#111113]"
            style={{ width: `${malePct}%` }}
            aria-hidden="true"
          />
          <div
            className="h-full bg-[#6366F1]"
            style={{ width: `${100 - malePct}%` }}
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="sm:pl-5">
        <div className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
          {ui.referencesCountLabel(cancer.references.length)}
        </div>
        <div className="mt-1 font-data text-[13.5px] font-semibold text-[#10B981]">
          {ui.pleiotropicCountLabel(pleiotropicCount)}
        </div>
      </div>
    </div>
  );
}
