import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { GRCH38_CHR_LEN, GRCH38_CHR_ORDER } from '../utils/locusConsole';
import { EASINGS, SPRINGS } from '../lib/motion';

/* ───────────────────────────────────────────────────────────────
   Editorial visual grammar shared by both editions.
   Pure inline SVG / CSS — 100% offline.
   ─────────────────────────────────────────────────────────────── */

/** Approximate GRCh38 centromere midpoints as a fraction of chromosome length. */
const CENTROMERE_FRACTION: Record<string, number> = {
  '1': 0.496, '2': 0.388, '3': 0.458, '4': 0.263, '5': 0.269, '6': 0.35,
  '7': 0.377, '8': 0.311, '9': 0.311, '10': 0.297, '11': 0.395, '12': 0.266,
  '13': 0.155, '14': 0.161, '15': 0.186, '16': 0.408, '17': 0.301, '18': 0.23,
  '19': 0.447, '20': 0.436, '21': 0.257, '22': 0.295, X: 0.388,
};

export interface GenomePin {
  id: string;
  chromosome: string;
  /** 0..1 position along the chromosome */
  position: number;
  risk?: boolean;
  label?: string;
}

/**
 * Full-width GRCh38 karyotype band: 23 chromosomes drawn to true relative scale,
 * centromere waists, a Mb tick ruler underneath and spring-dropped locus probes.
 */
export function GenomeRuler({
  pins = [],
  activeId = null,
  onPinHover,
  tone = 'cool',
  className = '',
}: {
  pins?: GenomePin[];
  activeId?: string | null;
  onPinHover?: (id: string | null) => void;
  tone?: 'cool' | 'warm';
  className?: string;
}) {
  const reduced = useReducedMotion();
  const W = 1200;
  const H = 58;
  const bandY = 22;
  const bandH = 9;
  const gap = 4;
  const total = GRCH38_CHR_ORDER.reduce((s, c) => s + GRCH38_CHR_LEN[c], 0);
  const unit = (W - gap * (GRCH38_CHR_ORDER.length - 1)) / total;
  const ink = tone === 'cool' ? '#111113' : '#171615';
  const accent = tone === 'cool' ? '#C2362B' : '#B45309';

  const offsets: Record<string, { x: number; w: number }> = {};
  let cursor = 0;
  GRCH38_CHR_ORDER.forEach((c) => {
    const w = GRCH38_CHR_LEN[c] * unit;
    offsets[c] = { x: cursor, w };
    cursor += w + gap;
  });

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={`block h-[58px] w-full overflow-visible ${className}`}
      role="img"
      aria-label="GRCh38 karyotype"
    >
      {GRCH38_CHR_ORDER.map((c, i) => {
        const { x, w } = offsets[c];
        const cen = x + w * (CENTROMERE_FRACTION[c] ?? 0.4);
        const waist = 1.6;
        const r = bandH / 2;
        const p = `M ${x + r} ${bandY}
          L ${cen - waist} ${bandY} L ${cen} ${bandY + 2.4} L ${cen + waist} ${bandY}
          L ${x + w - r} ${bandY} A ${r} ${r} 0 0 1 ${x + w - r} ${bandY + bandH}
          L ${cen + waist} ${bandY + bandH} L ${cen} ${bandY + bandH - 2.4} L ${cen - waist} ${bandY + bandH}
          L ${x + r} ${bandY + bandH} A ${r} ${r} 0 0 1 ${x + r} ${bandY} Z`;
        return (
          <g key={c}>
            <motion.path
              d={p}
              fill={ink}
              fillOpacity={i % 2 ? 0.1 : 0.055}
              stroke={ink}
              strokeOpacity={0.32}
              strokeWidth={0.7}
              vectorEffect="non-scaling-stroke"
              initial={reduced ? false : { opacity: 0, scaleY: 0.2 }}
              animate={{ opacity: 1, scaleY: 1 }}
              style={{ transformOrigin: `${x + w / 2}px ${bandY + bandH / 2}px` }}
              transition={{ duration: 0.5, delay: i * 0.018, ease: EASINGS.editorial }}
            />
            {/* G-band hint stripes */}
            {[0.18, 0.66, 0.84].map((f) => (
              <line
                key={f}
                x1={x + w * f}
                x2={x + w * f}
                y1={bandY + 1.5}
                y2={bandY + bandH - 1.5}
                stroke={ink}
                strokeOpacity={0.22}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <text
              x={x + w / 2}
              y={bandY + bandH + 14}
              textAnchor="middle"
              className="font-mono"
              style={{ fontSize: 9.5, fill: ink, fillOpacity: 0.55 }}
            >
              {c}
            </text>
          </g>
        );
      })}

      {/* Mb ruler ticks along the top edge */}
      {Array.from({ length: 61 }).map((_, i) => (
        <line
          key={`t${i}`}
          x1={(W / 60) * i}
          x2={(W / 60) * i}
          y1={i % 10 === 0 ? 2 : i % 5 === 0 ? 5 : 7.5}
          y2={10}
          stroke={ink}
          strokeOpacity={i % 10 === 0 ? 0.42 : 0.18}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <line x1={0} x2={W} y1={10} y2={10} stroke={ink} strokeOpacity={0.18} vectorEffect="non-scaling-stroke" />

      {/* Locus probes */}
      {pins.map((pin, idx) => {
        const o = offsets[pin.chromosome];
        if (!o) return null;
        const cx = o.x + o.w * Math.min(1, Math.max(0, pin.position));
        const hot = activeId === pin.id;
        const color = hot ? accent : pin.risk ? accent : ink;
        return (
          <motion.g
            key={pin.id}
            initial={reduced ? false : { y: -14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ ...SPRINGS.gentle, delay: 0.25 + Math.min(idx, 24) * 0.03 }}
            onMouseEnter={() => onPinHover?.(pin.id)}
            onMouseLeave={() => onPinHover?.(null)}
            style={{ cursor: onPinHover ? 'pointer' : 'default' }}
          >
            <line
              x1={cx}
              x2={cx}
              y1={11}
              y2={bandY + bandH + 2}
              stroke={color}
              strokeWidth={hot ? 2 : 1.2}
              vectorEffect="non-scaling-stroke"
            />
            <rect
              x={cx - (hot ? 4 : 3)}
              y={hot ? 9 : 10}
              width={hot ? 8 : 6}
              height={hot ? 8 : 6}
              fill={pin.risk || hot ? color : '#FFFFFF'}
              stroke={color}
              strokeWidth={1.1}
              vectorEffect="non-scaling-stroke"
              transform={`rotate(45 ${cx} ${hot ? 13 : 13})`}
            />
            <rect x={cx - 8} y={0} width={16} height={H - 10} fill="transparent" />
          </motion.g>
        );
      })}
    </svg>
  );
}

/** § 01 — LABEL editorial eyebrow with a hairline that extends to the edge. */
export function Eyebrow({
  index,
  children,
  tone = 'cool',
  rule = true,
  className = '',
}: {
  index?: string;
  children: ReactNode;
  tone?: 'cool' | 'warm';
  rule?: boolean;
  className?: string;
}) {
  const muted = tone === 'cool' ? 'text-[#71717A]' : 'text-[#8A817A]';
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {index && (
        <span className={`font-mono text-[10.5px] font-medium tabular-nums ${muted}`}>§&nbsp;{index}</span>
      )}
      <span className={`font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] ${muted}`}>
        {children}
      </span>
      {rule && <span aria-hidden="true" className="h-px flex-1 bg-current opacity-[0.12]" />}
    </div>
  );
}

/**
 * Log-scale odds-ratio spectrum: protective ← 1.0 → elevated, with spring-dropped markers.
 */
export function RiskSpectrum({
  markers,
  tone = 'warm',
  labels,
  compact = false,
}: {
  markers: Array<{ position: number; level: 'increased' | 'decreased' | 'normal' | 'unannotated' }>;
  tone?: 'cool' | 'warm' | 'mono';
  labels?: [string, string, string];
  compact?: boolean;
}) {
  const reduced = useReducedMotion();
  const grad =
    tone === 'mono'
      ? 'linear-gradient(90deg, #E4E4E7 0%, #C4C4C8 30%, #A1A1AA 52%, #52525B 76%, #111113 100%)'
      : tone === 'warm'
        ? 'linear-gradient(90deg, #0F766E 0%, #8FB8AE 30%, #E7E1D8 50%, #E2B47C 70%, #B45309 100%)'
        : 'linear-gradient(90deg, #111113 0%, #A1A1AA 34%, #E4E4E7 50%, #E9A49C 70%, #C2362B 100%)';
  return (
    <div className={compact ? '' : 'mt-3'}>
      <div className="relative" style={{ height: compact ? 14 : 18 }}>
        <div
          className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full opacity-80"
          style={{ background: grad }}
        />
        {[0, 25, 50, 75, 100].map((t) => (
          <span
            key={t}
            aria-hidden="true"
            className="absolute top-1/2 w-px -translate-y-1/2 bg-black/25"
            style={{ left: `${t}%`, height: t === 50 ? (compact ? 12 : 16) : compact ? 5 : 7 }}
          />
        ))}
        {markers.map((m, i) => {
          const color =
            m.level === 'increased'
              ? tone === 'mono'
                ? '#111113'
                : tone === 'warm'
                  ? '#B45309'
                  : '#C2362B'
              : m.level === 'decreased'
                ? tone === 'mono'
                  ? '#A1A1AA'
                  : tone === 'warm'
                    ? '#0F766E'
                    : '#111113'
                : m.level === 'unannotated'
                  ? tone === 'mono'
                    ? '#C4C4C8'
                    : '#A8A29E'
                  : tone === 'mono'
                    ? '#71717A'
                    : '#57534E';
          return (
            <motion.span
              key={`${i}-${m.position}`}
              initial={reduced ? false : { left: '50%', opacity: 0, scale: 0.4 }}
              animate={{ left: `${m.position}%`, opacity: 1, scale: 1 }}
              transition={{ ...SPRINGS.gentle, delay: i * 0.04 }}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_1px_4px_rgba(28,25,23,0.28)]"
              style={{ width: compact ? 9 : 12, height: compact ? 9 : 12, backgroundColor: color }}
            />
          );
        })}
      </div>
      {labels && (
        <div className="mt-1 flex justify-between font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#A8A29E]">
          <span>{labels[0]}</span>
          <span>{labels[1]}</span>
          <span>{labels[2]}</span>
        </div>
      )}
    </div>
  );
}

/** Printer's crop & registration marks around a sheet (screen only). */
export function CropMarks({ tone = 'cool' }: { tone?: 'cool' | 'warm' }) {
  const c = tone === 'cool' ? 'border-[#111113]/40' : 'border-[#171615]/40';
  const len = 'h-5 w-5';
  return (
    <div aria-hidden="true" className="crop-marks no-print pointer-events-none absolute -inset-5 z-0">
      <span className={`absolute left-0 top-0 ${len} border-r border-b ${c}`} />
      <span className={`absolute right-0 top-0 ${len} border-l border-b ${c}`} />
      <span className={`absolute bottom-0 left-0 ${len} border-r border-t ${c}`} />
      <span className={`absolute bottom-0 right-0 ${len} border-l border-t ${c}`} />
      <span className="absolute left-1/2 top-0 -translate-x-1/2">
        <svg width="14" height="14" viewBox="0 0 14 14" className="opacity-40">
          <circle cx="7" cy="7" r="4" fill="none" stroke="currentColor" strokeWidth="0.8" />
          <line x1="7" y1="0" x2="7" y2="14" stroke="currentColor" strokeWidth="0.8" />
          <line x1="0" y1="7" x2="14" y2="7" stroke="currentColor" strokeWidth="0.8" />
        </svg>
      </span>
    </div>
  );
}

/** Choreographed stagger container + item for editorial entrances. */
export const staggerParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};
export const staggerChild = {
  hidden: { opacity: 0, y: 12, filter: 'blur(4px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.5, ease: EASINGS.editorial },
  },
};

/** Map an odds ratio (log2) onto a 0..100 spectrum position. */
export function orToSpectrum(or: number | null | undefined, level: string): number {
  if (or && Number.isFinite(or) && or > 0) {
    return Math.min(94, Math.max(6, 50 + Math.log2(or) * 32));
  }
  if (level === 'increased') return 76;
  if (level === 'decreased') return 24;
  return 50;
}
