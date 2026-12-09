import { useMemo, useState } from 'react';
import type { KnowledgeBase } from '../types/knowledge';
import type { LocaleCode } from '../i18n/locales';
import { getGenomicHelixLabels } from './genomicHelixLabels';

interface GenomicHelixArtProps {
  onSelectRsid: (rsid: string) => void;
  lang: LocaleCode;
  kb?: KnowledgeBase;
}

interface StrandPoint {
  x: number;
  y: number;
  r: number;
  depth: number;
}

interface VariantCallout {
  idx: number;
  rsid: string;
  gene: string;
  side: 'left' | 'right';
}

const CALLOUTS: VariantCallout[] = [
  { idx: 5, rsid: 'rs78378222', gene: 'TP53', side: 'right' },
  { idx: 14, rsid: 'rs372883', gene: 'BACH1', side: 'left' },
  { idx: 23, rsid: 'rs4488809', gene: 'TP63', side: 'right' },
];

/**
 * Framed scientific print plate (FIG. 01) with interactive point-cloud DNA double-helix.
 * Hovering any locus node highlights its base-pair rung and updates the live specimen readout;
 * clicking opens that locus's monograph page immediately.
 */
export function GenomicHelixArt({ onSelectRsid, lang, kb }: GenomicHelixArtProps) {
  const [hoveredRsid, setHoveredRsid] = useState<string>(CALLOUTS[0].rsid);
  const labels = getGenomicHelixLabels(lang);

  const { strandA, strandB, rungs, pointCloud } = useMemo(() => {
    const count = 28;
    const a: StrandPoint[] = [];
    const b: StrandPoint[] = [];
    const r: Array<{ idx: number; x1: number; y1: number; x2: number; y2: number; opacity: number }> = [];
    const cloud: Array<{ cx: number; cy: number; cr: number; opacity: number; teal: boolean }> = [];

    const cx = 250;
    const amp = 74;
    const yStart = 28;
    const yStep = 13.8;

    for (let i = 0; i < count; i++) {
      const t = i * 0.34;
      const y = yStart + i * yStep;
      const sinT = Math.sin(t);
      const cosT = Math.cos(t);

      const ax = cx + sinT * amp;
      const bx = cx - sinT * amp;
      const depthA = (cosT + 1) / 2;
      const depthB = 1 - depthA;

      a.push({ x: Number(ax.toFixed(1)), y: Number(y.toFixed(1)), r: 2.1 + depthA * 1.9, depth: depthA });
      b.push({ x: Number(bx.toFixed(1)), y: Number(y.toFixed(1)), r: 2.1 + depthB * 1.9, depth: depthB });

      if (i % 2 === 0 && Math.abs(ax - bx) > 26) {
        r.push({
          idx: i,
          x1: Number(ax.toFixed(1)),
          y1: Number(y.toFixed(1)),
          x2: Number(bx.toFixed(1)),
          y2: Number(y.toFixed(1)),
          opacity: 0.14 + Math.abs(sinT) * 0.24,
        });
      }

      const offsets = [-14, -7, 8, 15];
      offsets.forEach((off, k) => {
        const jitter = ((i * 17 + k * 31) % 11) - 5;
        const px = (k % 2 === 0 ? ax : bx) + off + jitter * 0.8;
        const py = y + (((i * 13 + k * 7) % 9) - 4);
        cloud.push({
          cx: Number(px.toFixed(1)),
          cy: Number(py.toFixed(1)),
          cr: (i + k) % 3 === 0 ? 1.5 : 1.05,
          opacity: 0.15 + ((i + k) % 4) * 0.08,
          teal: (i + k) % 3 === 0,
        });
      });
    }

    return { strandA: a, strandB: b, rungs: r, pointCloud: cloud };
  }, []);

  const pathA = strandA.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const pathB = strandB.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');

  const activeCallout = CALLOUTS.find((c) => c.rsid === hoveredRsid) ?? CALLOUTS[0];
  const liveLocus = kb?.loci[activeCallout.rsid.toLowerCase()];
  const liveCancers = liveLocus
    ? Array.from(new Set(liveLocus.associations.map((a) => a.cancerName))).slice(0, 3)
    : [];
  const liveRefGenotype = liveLocus?.associations[0]?.referenceGenotype ?? '—';

  return (
    <figure
      className="relative overflow-hidden rounded-[6px] border border-[#DCD6CA] bg-white/85 shadow-[0_14px_34px_-18px_rgba(16,35,51,0.16)] select-none"
      aria-label={labels.ariaLabel}
    >
      {/* Top Print Plate Caption Bar with registration marks */}
      <div className="flex items-center justify-between border-b border-[#EAE5DC] bg-[#FAF8F4]/90 px-4 py-2.5 font-mono text-[10px] tracking-[0.08em] text-[#5E6873]">
        <span className="flex items-center gap-2">
          <span className="font-semibold text-[#A84B2F]">FIG. 01</span>
          <span className="text-[#CFC8BA]">/</span>
          <span>{labels.plateTitle}</span>
        </span>
        <span className="text-[#8A929B]">{labels.hoverHint}</span>
      </div>

      {/* Corner registration crosshairs */}
      <span aria-hidden="true" className="pointer-events-none absolute left-2.5 top-11 font-mono text-[10px] text-[#CFC8BA]">+</span>
      <span aria-hidden="true" className="pointer-events-none absolute right-2.5 top-11 font-mono text-[10px] text-[#CFC8BA]">+</span>

      <div className="px-2 py-2">
        <svg
          viewBox="0 0 500 426"
          className="helix-float mx-auto h-auto w-full max-w-[460px]"
          role="img"
        >
          {/* Subtle orbital coordinate frame */}
          <circle
            cx="250"
            cy="213"
            r="176"
            fill="none"
            stroke="#E2DDD3"
            strokeWidth="0.75"
            strokeDasharray="2 4"
          />
          <circle
            cx="250"
            cy="213"
            r="128"
            fill="none"
            stroke="#EDE9E0"
            strokeWidth="0.75"
          />
          <line x1="250" y1="12" x2="250" y2="414" stroke="#E4E0D8" strokeWidth="0.75" strokeDasharray="1 5" />

          {/* Point-cloud nodes */}
          {pointCloud.map((pt, i) => (
            <circle
              key={i}
              cx={pt.cx}
              cy={pt.cy}
              r={pt.cr}
              fill={pt.teal ? '#157A6E' : '#0E416D'}
              opacity={pt.opacity}
            />
          ))}

          {/* Base-pair hydrogen bonds */}
          {rungs.map((rg, i) => {
            const nearActive = Math.abs(rg.idx - activeCallout.idx) <= 1;
            return (
              <line
                key={i}
                x1={rg.x1}
                y1={rg.y1}
                x2={rg.x2}
                y2={rg.y2}
                stroke={nearActive ? '#A84B2F' : '#0E416D'}
                strokeWidth={nearActive ? '1.4' : '0.9'}
                strokeDasharray={nearActive ? 'none' : i % 2 === 0 ? 'none' : '2 3'}
                opacity={nearActive ? 0.65 : rg.opacity}
                className="transition-all duration-300"
              />
            );
          })}

          {/* Primary backbone ribbons */}
          <path d={pathB} fill="none" stroke="#157A6E" strokeWidth="1.25" opacity="0.45" />
          <path d={pathA} fill="none" stroke="#0E416D" strokeWidth="1.45" opacity="0.78" />

          {/* Backbone nucleotide nodes */}
          {strandB.map((p, i) => (
            <circle
              key={`b-${i}`}
              cx={p.x}
              cy={p.y}
              r={p.r * 0.78}
              fill="#157A6E"
              opacity={0.35 + p.depth * 0.45}
            />
          ))}
          {strandA.map((p, i) => (
            <circle
              key={`a-${i}`}
              cx={p.x}
              cy={p.y}
              r={p.r}
              fill="#0E416D"
              opacity={0.45 + p.depth * 0.5}
            />
          ))}

          {/* Interactive focal variant callouts */}
          {CALLOUTS.map((c) => {
            const pt = strandA[c.idx];
            const isRight = c.side === 'right';
            const elbowX = isRight ? pt.x + 28 : pt.x - 28;
            const labelX = isRight ? elbowX + 6 : elbowX - 6;
            const cardWidth = 112;
            const cardX = isRight ? labelX : labelX - cardWidth;
            const isActive = activeCallout.rsid === c.rsid;

            return (
              <g
                key={c.rsid}
                onMouseEnter={() => setHoveredRsid(c.rsid)}
                onFocus={() => setHoveredRsid(c.rsid)}
                onClick={() => onSelectRsid(c.rsid)}
                className="group cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`${c.rsid} ${c.gene}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectRsid(c.rsid);
                  }
                }}
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? '12' : '9.5'}
                  fill="#A84B2F"
                  className="helix-ring"
                />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? '5.2' : '4.2'}
                  fill="#A84B2F"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                  className="transition-all duration-200"
                />
                <polyline
                  points={`${pt.x},${pt.y} ${elbowX},${pt.y}`}
                  fill="none"
                  stroke="#A84B2F"
                  strokeWidth={isActive ? '1.4' : '1'}
                  opacity={isActive ? '0.9' : '0.55'}
                />
                <rect
                  x={cardX}
                  y={pt.y - 18}
                  width={cardWidth}
                  height="36"
                  rx="4"
                  fill={isActive ? '#102333' : '#FFFFFF'}
                  stroke={isActive ? '#102333' : '#DCD6CA'}
                  strokeWidth="1"
                  className="transition-all duration-200"
                />
                <text
                  x={cardX + 10}
                  y={pt.y - 2}
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  fontSize="10.5"
                  fontWeight="600"
                  fill={isActive ? '#F6F3EC' : '#14191F'}
                >
                  {c.rsid}
                </text>
                <text
                  x={cardX + 10}
                  y={pt.y + 11}
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  fontSize="9"
                  fill={isActive ? '#E89D82' : '#A84B2F'}
                >
                  {c.gene}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Live interactive specimen readout footer */}
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE5DC] bg-[#FAF8F4] px-4 py-2.5 text-[11.5px]">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectRsid(activeCallout.rsid)}
            className="font-mono font-semibold text-[#0E416D] hover:underline"
          >
            {activeCallout.rsid}
          </button>
          <span className="font-mono text-[11px] text-[#5E6873]">
            {activeCallout.gene} · {liveRefGenotype}
          </span>
        </div>
        {liveCancers.length > 0 && (
          <span className="truncate text-[11px] text-[#5E6873]">
            {liveCancers.join(' · ')}
          </span>
        )}
      </figcaption>
    </figure>
  );
}

/**
 * Fine electrophoresis / cfDNA barcode horizontal ornament inspired by GRAIL.
 */
export function SequencingBarcodeRule({ className = '' }: { className?: string }) {
  const bars = [14, 6, 22, 4, 12, 8, 28, 5, 10, 16, 4, 20, 7, 14, 5, 24, 9, 12];
  let cursor = 0;
  return (
    <svg
      viewBox="0 0 268 4"
      className={`h-1 w-48 ${className}`}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {bars.map((w, idx) => {
        const x = cursor;
        cursor += w + 4;
        const fill = idx % 5 === 0 ? '#A84B2F' : idx % 3 === 0 ? '#157A6E' : '#0E416D';
        return (
          <rect
            key={idx}
            x={x}
            y="1"
            width={w}
            height="2"
            rx="1"
            fill={fill}
            opacity={idx % 2 === 0 ? 0.85 : 0.4}
          />
        );
      })}
    </svg>
  );
}
