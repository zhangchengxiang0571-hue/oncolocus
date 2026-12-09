/**
 * Calibrated physical spring & easing system for OncoLocus / 位点图谱.
 * Research edition leans crisp & instrument-damped; Consumer edition leans warm & unhurried.
 */
export const SPRINGS = {
  /** Crisp, zero-overshoot instrument snap (segmented pills, tabs, micro-toggles) */
  snappy: { type: 'spring' as const, stiffness: 520, damping: 38, mass: 0.72 },
  /** Tactile micro-press and spring feedback on buttons / chips */
  tactile: { type: 'spring' as const, stiffness: 440, damping: 30, mass: 0.78 },
  /** Shared layout transitions (underlines, active pills, drawer glide) */
  layout: { type: 'spring' as const, stiffness: 420, damping: 36, mass: 0.85 },
  /** Physical A4 paper zoom, risk bars, and Manhattan stems */
  gentle: { type: 'spring' as const, stiffness: 260, damping: 30, mass: 1.0 },
  /** Warmer, slightly more unhurried spring for Consumer Edition surfaces */
  warm: { type: 'spring' as const, stiffness: 320, damping: 32, mass: 0.92 },
};

export const EASINGS = {
  /** Primary Swiss-editorial deceleration curve */
  smoothOut: [0.22, 1, 0.36, 1] as const,
  /** Subtle architectural page-turn deceleration */
  editorial: [0.16, 1, 0.3, 1] as const,
  out: [0.22, 1, 0.36, 1] as const,
};

export const PAGE_TRANSITION = {
  research: {
    initial: { opacity: 0, y: 6, scale: 0.996 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -4, scale: 0.996 },
    transition: { duration: 0.22, ease: EASINGS.editorial },
  },
  consumer: {
    initial: { opacity: 0, y: 8, scale: 0.995 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -4, scale: 0.996 },
    transition: { duration: 0.26, ease: EASINGS.editorial },
  },
} as const;
