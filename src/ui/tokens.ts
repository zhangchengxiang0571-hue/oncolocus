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
  inkMuted: '#9CA3AF',
  accent: '#6366F1',
  riskHigh: '#E11D48',
  riskReady: '#10B981',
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
  increased: 'border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]',
  decreased: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]',
  normal: 'border-black/[0.10] bg-[#F7F7F8] text-[#4B5563]',
  unannotated: 'border-black/[0.08] bg-white text-[#9CA3AF]',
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
