import { useId } from 'react';
import { motion } from 'motion/react';

interface DnaHelixProps {
  className?: string;
  variant?: 'dock' | 'ink';
  hovered?: boolean;
}

/**
 * Custom 20x20 minimal tilted dual-bezier DNA double helix:
 * - Zero wobble or rotation on hover
 * - Illuminates center base-pair rung to #6366F1 on hover
 */
export function DnaHelix({
  className = '',
  variant = 'dock',
  hovered = false,
}: DnaHelixProps) {
  const gradId = useId();

  const stopStart = variant === 'dock' ? '#FFFFFF' : '#111113';
  const stopEnd = variant === 'dock' ? '#A1A1AA' : '#52525B';
  const rungBase = variant === 'dock' ? 'rgba(255, 255, 255, 0.72)' : 'rgba(17, 17, 19, 0.65)';

  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="2" x2="16" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={stopStart} />
          <stop offset="100%" stopColor={stopEnd} />
        </linearGradient>
      </defs>

      <g transform="rotate(14 10 10)">
        <path
          d="M 6.5 2.5 C 6.5 6.2, 13.5 6.8, 13.5 10 C 13.5 13.2, 6.5 13.8, 6.5 17.5"
          stroke={`url(#${gradId})`}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
        <path
          d="M 13.5 2.5 C 13.5 6.2, 6.5 6.8, 6.5 10 C 6.5 13.2, 13.5 13.8, 13.5 17.5"
          stroke={`url(#${gradId})`}
          strokeWidth={1.5}
          strokeLinecap="round"
        />

        <line
          x1="7.4"
          y1="5.2"
          x2="12.6"
          y2="5.2"
          stroke={rungBase}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
        <line
          x1="7.4"
          y1="14.8"
          x2="12.6"
          y2="14.8"
          stroke={rungBase}
          strokeWidth={1.5}
          strokeLinecap="round"
        />

        <motion.line
          x1="7.8"
          y1="10"
          x2="12.2"
          y2="10"
          strokeWidth={1.5}
          strokeLinecap="round"
          initial={false}
          animate={{ stroke: hovered ? '#6366F1' : rungBase }}
          transition={{ duration: 0.18 }}
        />
      </g>
    </svg>
  );
}
