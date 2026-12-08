import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Check, CornerDownLeft, Plus, X } from 'lucide-react';
import { formatSexLabel, formatSourceLocation, type UIStrings } from '../i18n/ui';
import { getLocalizedCancerName, type LocaleCode } from '../i18n/locales';
import { getLocalizedCancerSummary } from '../i18n/cancerSummaries';
import type { KnowledgeBase, LocusEntry } from '../types/knowledge';
import { SPRINGS } from '../lib/motion';
import { BilingualText } from '../ui/BilingualText';
import { CopyButton } from '../ui/CopyButton';
import {
  buildGaussianPaths,
  formatAncestryLabel,
  formatPValue,
  getCitationUrl,
  getLocusVisualMeta,
} from '../utils/locusMetrics';
import { AnimatedOrValue } from './AnimatedOrValue';

interface LocusInspectorDrawerProps {
  kb: KnowledgeBase;
  ui: UIStrings;
  lang?: LocaleCode;
  locus: LocusEntry | null;
  preferredCancerId?: string;
  inReport: boolean;
  onClose: () => void;
  onToggleReportRsid: (rsid: string) => void;
  onOpenFullDetail: (rsid: string) => void;
}

/**
 * Slide-Over Frameless Clinical Inspector Drawer:
 * Frosted liquid-glass surface (blurs the page behind it, like the ⌘K palette),
 * zero nested boxes, separated solely by 1px hairlines and whitespace.
 */
export function LocusInspectorDrawer({
  kb,
  ui,
  lang = 'zh',
  locus,
  preferredCancerId,
  inReport,
  onClose,
  onToggleReportRsid,
  onOpenFullDetail,
}: LocusInspectorDrawerProps) {
  const [assocIdx, setAssocIdx] = useState(0);
  const reduced = useReducedMotion();

  // 抽屉打开时允许 Esc 关闭。此前 Esc 只在 LocusDataTable 的键盘处理里存在，
  // 而它在检测到 [role="dialog"] 时会提前 return，导致抽屉打开后按 Esc 无法关闭。
  useEffect(() => {
    if (!locus) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [locus, onClose]);

  useEffect(() => {
    if (!locus) return;
    if (preferredCancerId && preferredCancerId !== 'all') {
      const found = locus.associations.findIndex((a) => a.cancerId === preferredCancerId);
      setAssocIdx(found >= 0 ? found : 0);
    } else {
      setAssocIdx(0);
    }
  }, [locus, preferredCancerId]);

  if (!locus) {
    return <AnimatePresence />;
  }

  const safeIdx = Math.min(assocIdx, Math.max(0, locus.associations.length - 1));
  const activeAssoc = locus.associations[safeIdx];
  const activeCancer = kb.cancers[activeAssoc.cancerId];
  const meta = getLocusVisualMeta(locus, activeAssoc.cancerId);
  const evidence = meta.evidence;

  const chrLeft = 18;
  const chrRight = 322;
  const chrSpan = chrRight - chrLeft;
  const cenX = chrLeft + meta.centromerePos * chrSpan;
  const markerX = chrLeft + meta.armPosition * chrSpan;

  const curve = buildGaussianPaths(meta.effectOr, 340, 92);
  const isMulti = locus.associations.length > 1;
  const isHigh = evidence !== null && meta.effectOr >= 1.6;
  const isProtective = evidence !== null && meta.effectOr < 1.0;

  return (
    <AnimatePresence>
      {locus && (
        <div className="no-print fixed inset-0 z-50 flex justify-end">
          {/* Very light click-outside backdrop */}
          <div
            onClick={onClose}
            className="fixed inset-0 bg-black/[0.06]"
          />

          {/* Frosted liquid-glass right inspector drawer — blurs the page behind it */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={`${locus.rsid} ${activeAssoc.gene}`}
            initial={reduced ? { opacity: 0 } : { x: '100%' }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { x: '100%' }}
            transition={SPRINGS.layout}
            className="inspector-glass relative z-10 flex h-full w-full max-w-[480px] flex-col border-l border-white/60"
          >
            <div className="flex h-full w-full flex-col">
            {/* Top Bar */}
            <div className="flex items-start justify-between gap-3 border-b border-black/[0.08] px-6 py-5">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[18px] font-semibold tracking-[-0.01em] text-[#0F1115] tabular-nums">
                    {locus.rsid}
                  </span>
                  <span className="text-[#D1D5DB]">·</span>
                  <span className="font-mono text-[16px] font-semibold text-[#6366F1]">
                    {activeAssoc.gene}
                  </span>
                  <CopyButton text={locus.rsid} ui={ui} />
                </div>
                <p className="mt-1 text-[13px] text-[#6B7280]">
                  <BilingualText
                    primary={getLocalizedCancerName(activeCancer, lang)}
                    en={activeCancer.nameEn}
                    locale={lang}
                    enClassName="ml-1.5 text-[12px] font-normal text-[#71717A]"
                  />
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={ui.drawerClose}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#6B7280] transition-colors hover:bg-[#F7F7F8] hover:text-[#0F1115]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            {/* Scrollable Body (Zero nested cards — pure hairline dividers) */}
            <div className="flex-1 divide-y divide-black/[0.08] overflow-y-auto px-6">
              {/* Multi-cancer underline switcher */}
              {isMulti && (
                <div className="flex items-center gap-4 overflow-x-auto py-3 no-scrollbar">
                  {locus.associations.map((a, idx) => {
                    const active = idx === safeIdx;
                    const assocCancer = kb.cancers[a.cancerId];
                    const tabLabel = assocCancer
                      ? getLocalizedCancerName(assocCancer, lang)
                      : a.cancerName;
                    return (
                      <button
                        key={a.cancerId}
                        type="button"
                        onClick={() => setAssocIdx(idx)}
                        className={`relative shrink-0 pb-1 text-[13px] transition-colors ${
                          active
                            ? 'font-semibold text-[#0F1115]'
                            : 'text-[#6B7280] hover:text-[#0F1115]'
                        }`}
                      >
                        {tabLabel}
                        {active && (
                          <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#111113]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* 1. GRCh38 Chromosome Ideogram — shown only when verified against GRCh38 */}
              {meta.hasVerifiedCytoband && (
                <div className="py-5">
                  <div className="mb-2 flex items-center justify-between text-[12px]">
                    <span className="font-medium text-[#6B7280]">{ui.drawerTitleChr}</span>
                    <span className="font-data font-semibold text-[#0F1115] tabular-nums">
                      {meta.genomeBuild} · Chr {meta.chromosome} ({meta.cytoband})
                    </span>
                  </div>

                  <svg viewBox="0 0 340 52" className="h-[52px] w-full select-none">
                    <rect
                      x={chrLeft}
                      y={18}
                      width={Math.max(12, cenX - chrLeft - 3)}
                      height={14}
                      rx={7}
                      fill="#F3F4F6"
                      stroke="rgba(15,17,21,0.18)"
                      strokeWidth="1"
                    />
                    <rect
                      x={cenX + 3}
                      y={18}
                      width={Math.max(12, chrRight - cenX - 3)}
                      height={14}
                      rx={7}
                      fill="#F3F4F6"
                      stroke="rgba(15,17,21,0.18)"
                      strokeWidth="1"
                    />
                    {[0.12, 0.24, 0.42, 0.58, 0.72, 0.86].map((frac) => {
                      const bx = chrLeft + frac * chrSpan;
                      if (Math.abs(bx - cenX) < 7) return null;
                      return (
                        <line
                          key={frac}
                          x1={bx}
                          y1={19}
                          x2={bx}
                          y2={31}
                          stroke="rgba(15,17,21,0.10)"
                          strokeWidth="2"
                        />
                      );
                    })}
                    <circle
                      cx={cenX}
                      cy={25}
                      r={3.5}
                      fill="#FFFFFF"
                      stroke="rgba(15,17,21,0.35)"
                      strokeWidth="1"
                    />
                    <motion.g
                      initial={false}
                      animate={{ x: markerX }}
                      transition={SPRINGS.gentle}
                    >
                      <line
                        x1={0}
                        y1={6}
                        x2={0}
                        y2={39}
                        stroke="#6366F1"
                        strokeWidth="1.2"
                        strokeDasharray="2 2"
                      />
                      <circle cx={0} cy={25} r={7.5} fill="#6366F1" opacity={0.16} />
                      <circle cx={0} cy={25} r={4} fill="#6366F1" stroke="#FFFFFF" strokeWidth="1.3" />
                    </motion.g>
                    <text x={chrLeft} y={49} fontFamily="var(--font-sans)" fontSize="11.5" fill="#71717A">
                      {meta.chromosome}pter
                    </text>
                    <text x={cenX} y={49} textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11.5" fill="#71717A">
                      cen
                    </text>
                    <text x={chrRight} y={49} textAnchor="end" fontFamily="var(--font-sans)" fontSize="11.5" fill="#71717A">
                      {meta.chromosome}qter
                    </text>
                  </svg>
                </div>
              )}

              {/* 2. Cancer-Specific Peer-Reviewed GWAS Evidence & Risk Curve */}
              {evidence ? (
                <div className="py-5">
                  <div className="mb-2 flex items-center justify-between text-[12px]">
                    <span className="font-medium text-[#6B7280]">{ui.drawerTitleRisk}</span>
                    <AnimatedOrValue
                      value={evidence.effectOr}
                      prefix="OR "
                      suffix="×"
                      className={`font-semibold ${
                        isHigh
                          ? 'text-[#E11D48]'
                          : isProtective
                            ? 'text-[#0D9488]'
                            : 'text-[#0F1115]'
                      }`}
                    />
                  </div>

                  <svg viewBox="0 0 340 92" className="h-[92px] w-full select-none">
                    <defs>
                      <linearGradient id="light-curve-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="0%"
                          stopColor={
                            isHigh
                              ? 'rgba(225, 29, 72, 0.14)'
                              : isProtective
                                ? 'rgba(13, 148, 136, 0.14)'
                                : 'rgba(99, 102, 241, 0.16)'
                          }
                        />
                        <stop
                          offset="100%"
                          stopColor={
                            isHigh
                              ? 'rgba(225, 29, 72, 0.01)'
                              : isProtective
                                ? 'rgba(13, 148, 136, 0.01)'
                                : 'rgba(99, 102, 241, 0.01)'
                          }
                        />
                      </linearGradient>
                    </defs>

                    <line x1={16} y1={80} x2={324} y2={80} stroke="rgba(0,0,0,0.10)" strokeWidth="1" />
                    <line
                      x1={curve.baselineX}
                      y1={16}
                      x2={curve.baselineX}
                      y2={80}
                      stroke="rgba(0,0,0,0.15)"
                      strokeWidth="1"
                      strokeDasharray="2 3"
                    />
                    <path
                      d={curve.baselineStroke}
                      fill="none"
                      stroke="#D1D5DB"
                      strokeWidth="1.25"
                    />
                    <motion.path
                      d={curve.locusArea}
                      animate={{ d: curve.locusArea }}
                      transition={SPRINGS.gentle}
                      fill="url(#light-curve-fill)"
                    />
                    <motion.path
                      d={curve.locusStroke}
                      animate={{ d: curve.locusStroke }}
                      transition={SPRINGS.gentle}
                      fill="none"
                      stroke="#111113"
                      strokeWidth="1.75"
                    />
                    <motion.g
                      initial={false}
                      animate={{ x: curve.markerX }}
                      transition={SPRINGS.gentle}
                    >
                      <line
                        x1={0}
                        y1={8}
                        x2={0}
                        y2={80}
                        stroke={isHigh ? '#E11D48' : isProtective ? '#0D9488' : '#6366F1'}
                        strokeWidth="1.2"
                        strokeDasharray="3 2"
                      />
                      <circle
                        cx={0}
                        cy={curve.markerY}
                        r={4}
                        fill={isHigh ? '#E11D48' : isProtective ? '#0D9488' : '#6366F1'}
                        stroke="#FFFFFF"
                        strokeWidth="1.3"
                      />
                    </motion.g>
                    <text x={16} y={90} fontFamily="var(--font-sans)" fontSize="11.5" fill="#71717A">
                      0.5×
                    </text>
                    <text x={curve.baselineX} y={90} textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11.5" fill="#52525B">
                      1.0×
                    </text>
                    <text x={324} y={90} textAnchor="end" fontFamily="var(--font-sans)" fontSize="11.5" fill="#71717A">
                      3.4×
                    </text>
                  </svg>

                  {/* Peer-Reviewed GWAS Statistical Citation Strip */}
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 rounded-[8px] border border-black/[0.06] bg-[#F7F7F8]/70 px-3.5 py-2.5 text-[11.5px]">
                    <div>
                      <dt className="text-[#71717A]">
                        {lang === 'zh'
                          ? '变异等位基因（正链 +）'
                          : lang === 'zh-TW'
                            ? '變異對偶基因（正鏈 +）'
                            : 'Variant (REF > ALT · +)'}
                      </dt>
                      <dd className="mt-0.5 font-data font-semibold text-[#0F1115]">
                        {evidence.nonEffectAllele} &gt; {evidence.effectAllele}
                        <span className="ml-1.5 font-normal text-[#6B7280]">
                          (EA: {evidence.effectAllele})
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#71717A]">OR (95% CI) · P</dt>
                      <dd className="mt-0.5 font-data font-medium text-[#0F1115]">
                        {evidence.effectOr.toFixed(2)}
                        {evidence.ci95 !== '—' ? ` (${evidence.ci95})` : ''} ·{' '}
                        {formatPValue(evidence.pValue, lang)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#71717A]">
                        {lang === 'zh' ? '研究人群' : lang === 'zh-TW' ? '研究族群' : 'Study Ancestry'}
                      </dt>
                      <dd className="mt-0.5 font-medium text-[#0F1115]">
                        {formatAncestryLabel(evidence.ancestry, lang)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#71717A]">
                        {lang === 'zh' ? '原始文献' : lang === 'zh-TW' ? '原始文獻' : 'Primary Citation'}
                      </dt>
                      <dd className="mt-0.5 font-data font-medium">
                        {(() => {
                          const url = getCitationUrl(evidence.citation);
                          if (!url) return <span className="text-[#0F1115]">{evidence.citation}</span>;
                          return (
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-0.5 text-[#6366F1] underline decoration-[#6366F1]/35 underline-offset-2 transition-colors hover:text-[#4F46E5] hover:decoration-[#4F46E5]"
                            >
                              <span>{evidence.citation}</span>
                              <ArrowUpRight className="h-3 w-3 shrink-0" strokeWidth={1.9} />
                            </a>
                          );
                        })()}
                      </dd>
                    </div>
                  </dl>
                </div>
              ) : (
                <div className="py-5">
                  <div className="rounded-[10px] border border-black/[0.08] bg-[#F7F7F8]/80 px-4 py-3.5 text-[12.5px] leading-[1.65] text-[#52525B]">
                    <div className="font-medium text-[#0F1115]">
                      {meta.hasVerifiedCytoband
                        ? lang === 'zh'
                          ? '当前癌种特异性 GWAS 效应量待补充'
                          : lang === 'zh-TW'
                            ? '當前癌種特異性 GWAS 效應量待補充'
                            : 'Cancer-Specific GWAS Effect Size Pending'
                        : lang === 'zh'
                          ? 'GWAS 细胞遗传学定位与效应量待注释'
                          : lang === 'zh-TW'
                            ? 'GWAS 細胞遺傳學定位與效應量待註釋'
                            : 'GWAS Cytogenetic & Effect Size Annotation Pending'}
                    </div>
                    <p className="mt-1 text-[#6B7280]">
                      {meta.hasVerifiedCytoband
                        ? lang === 'zh'
                          ? '已核验 GRCh38 染色体定位，但当前所选癌种的经同行评议效应等位基因、OR、95% CI 与 PMID 尚未接入本地；为保证科研严谨性，系统不跨癌种复用或估算 OR。'
                          : lang === 'zh-TW'
                            ? '已核驗 GRCh38 染色體定位，但當前所選癌種經同儕審查之效應對偶基因、OR、95% CI 與 PMID 尚未接入本地；為確保科研嚴謹性，系統不跨癌種複用或推估 OR。'
                            : 'GRCh38 cytogenetic position is verified, while cancer-specific peer-reviewed EA/NEA, OR, 95% CI, and PMID are not yet bundled locally. Cross-cancer reuse or estimated ORs are omitted for scientific rigor.'
                        : lang === 'zh'
                          ? '该位点已收录于检测面板知识库，但本地尚未接入其 GRCh38 精确染色体区段与经同行评议的 GWAS OR 效应量；为保证科研严谨性，系统不展示估算值。'
                          : lang === 'zh-TW'
                            ? '此位點已收錄於檢測面板知識庫，但本地尚未接入其 GRCh38 精確染色體區段與經同儕審查之 GWAS OR 效應量；為確保科研嚴謹性，系統不展示推估值。'
                            : 'This locus is curated in the panel knowledge base, but verified GRCh38 cytogenetic band and peer-reviewed GWAS OR are not yet bundled locally. Unverified estimates are omitted for scientific rigor.'}
                    </p>
                  </div>
                </div>
              )}

              {/* 3. Frameless Typographic Clinical Metadata & Summary */}
              <div className="space-y-4 py-5">
                <dl className="grid grid-cols-3 gap-3 border-b border-black/[0.06] pb-4 text-xs">
                  <div>
                    <dt className="text-[#6B7280]">{ui.referenceGenotypeLabel}</dt>
                    <dd className="mt-1 font-mono text-[13.5px] font-semibold text-[#0F1115] tabular-nums">
                      {activeAssoc.referenceGenotype}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#6B7280]">{ui.applicableSexLabel}</dt>
                    <dd className="mt-1 text-[13.5px] font-medium text-[#0F1115]">
                      {formatSexLabel(activeAssoc.applicableSex, ui)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#6B7280]">{ui.sourceLocationLabel}</dt>
                    <dd className="mt-1 text-[13.5px] font-medium text-[#0F1115]">
                      {formatSourceLocation(activeAssoc.sourceLocation, ui)}
                    </dd>
                  </div>
                </dl>

                <div className="pt-1">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[12px] font-medium text-[#6B7280]">
                      {ui.drawerTitleClinical}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenFullDetail(locus.rsid);
                      }}
                      className="inline-flex items-center gap-1 text-[12px] font-medium text-[#6366F1] hover:underline"
                    >
                      <span>{ui.inspectorFullMonograph}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                  <p className="text-[14px] leading-[1.7] text-[#374151]">
                    {getLocalizedCancerSummary(activeCancer, lang)}
                  </p>
                </div>
              </div>
            </div>

            {/* Sticky Bottom Pure-Black Sheen CTA */}
            <div className="sticky bottom-0 border-t border-black/[0.08] bg-white/80 px-6 py-4 backdrop-blur-md">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => onToggleReportRsid(locus.rsid)}
                className={`flex h-10 w-full items-center justify-center gap-2 rounded-full px-5 text-[14px] font-medium ${
                  inReport
                    ? 'border border-[#10B981]/35 bg-[#ECFDF5] text-[#047857]'
                    : 'btn-black-sheen'
                }`}
              >
                {inReport ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={2.2} />
                    <span>{ui.addedToReport}</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" strokeWidth={2} />
                    <span>{ui.addToA4ReportCta}</span>
                    <CornerDownLeft className="ml-0.5 h-3.5 w-3.5 opacity-75" strokeWidth={2} />
                  </>
                )}
              </motion.button>
            </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
