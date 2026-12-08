import type { UIStrings } from '../i18n/ui';
import type { KnowledgeBase, SearchSuggestion } from '../types/knowledge';

/**
 * OncoLocus / 位点图谱 v2.1 — Pure Light-First Haute-Couture Minimalism Tokens
 */
export const T = {
  page: '#FFFFFF',
  subtle: '#F7F7F8',
  lightbox: '#F4F4F5',
  pillDark: '#111113',
  ink: '#0F1115',
  inkSecondary: '#6B7280',
  inkMuted: '#71717A',
  accent: '#6366F1',
  riskHigh: '#E11D48',
  riskReady: '#10B981',
} as const;

/** Typographic scale shared by every non-print surface. */
export const TYPE = {
  micro: 'text-[12px]',
  caption: 'text-[13px]',
  body: 'text-[14px]',
} as const;

/** Radius tier: controls 8px, cards 12px. Pills intentionally stay 999px. */
export const RADIUS = {
  control: 'rounded-[8px]',
  card: 'rounded-[12px]',
} as const;

/** Status semantics used by badges, icons and inline state text. */
export const STATUS = {
  success: '#10B981',
  successInk: '#047857',
  successSoft: '#ECFDF5',
  successBorder: '#A7F3D0',
  danger: '#E11D48',
  dangerInk: '#BE123C',
  dangerSoft: '#FFF1F2',
  dangerBorder: '#FECDD3',
  info: '#6366F1',
  neutral: '#6B7280',
  neutralMuted: '#71717A',
} as const;

export const ICON_STROKE = 1.65;

export const PANEL = 'border-b border-black/[0.08] bg-white';
export const CARD = PANEL;
export const RULE = 'border-black/[0.08]';
export const RULE_DOTTED = 'border-dotted border-black/[0.12]';

export const FIELD_LABEL = 'text-[11.5px] font-medium text-[#6B7280]';

export const MONO_PILL =
  'inline-flex items-center font-mono text-xs font-medium text-[#0F1115] tabular-nums';

export type RiskBadgeLevel = 'increased' | 'decreased' | 'normal' | 'unannotated';

/** Clean paper-surface risk badges (A4 ReportDocument & print). */
export const RISK_BADGE: Record<RiskBadgeLevel, string> = {
  increased: 'border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] text-[var(--status-danger-ink)]',
  decreased: 'border-[var(--status-success-border)] bg-[var(--status-success-soft)] text-[var(--status-success-ink)]',
  normal: 'border-black/[0.10] bg-[var(--bg-subtle)] text-[#4B5563]',
  unannotated: 'border-black/[0.08] bg-[var(--bg-paper)] text-[var(--text-muted)]',
};

/** Subtle monochrome light-UI risk badges. */
export const RISK_BADGE_DARK: Record<RiskBadgeLevel, string> = RISK_BADGE;

export const BTN_PRIMARY =
  'btn-black-sheen inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-xs font-medium disabled:opacity-45';

export const BTN_SECONDARY =
  'inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-black/[0.10] bg-white px-3.5 text-xs font-medium text-[#0F1115] transition-colors hover:border-black/[0.2] hover:bg-[#F7F7F8]';

export const BTN_GHOST = BTN_SECONDARY;

export const READING_WIDTH = 'max-w-[680px]';
export const RESULTS_WIDTH = 'mx-auto w-full max-w-[1160px]';

export type { UIStrings, KnowledgeBase, SearchSuggestion };
