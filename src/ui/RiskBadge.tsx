import type { ReactNode } from 'react';
import { RISK_BADGE, RISK_BADGE_DARK, type RiskBadgeLevel } from '../ui/tokens';

interface RiskBadgeProps {
  level: RiskBadgeLevel;
  label: ReactNode;
  className?: string;
  variant?: 'paper' | 'dark';
}

export function RiskBadge({
  level,
  label,
  className = '',
  variant = 'paper',
}: RiskBadgeProps) {
  const palette = variant === 'dark' ? RISK_BADGE_DARK : RISK_BADGE;
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-[4px] border px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums ${palette[level]} ${className}`}
    >
      {label}
    </span>
  );
}
