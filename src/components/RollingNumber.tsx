import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { SPRINGS } from '../lib/motion';

interface RollingNumberProps {
  value: number;
  minDigits?: number;
  className?: string;
}

/**
 * Mechanical vertical digit counter (e.g. `00` -> `01`) using GPU transform & popLayout.
 */
export function RollingNumber({
  value,
  minDigits = 2,
  className = '',
}: RollingNumberProps) {
  const reduced = useReducedMotion();
  const prevRef = useRef(value);
  const direction = value >= prevRef.current ? 1 : -1;

  useEffect(() => {
    prevRef.current = value;
  }, [value]);

  const formatted = String(Math.max(0, Math.floor(value))).padStart(minDigits, '0');
  const digits = formatted.split('');

  return (
    <span
      className={`inline-flex items-center font-mono tabular-nums leading-none ${className}`}
      aria-label={formatted}
    >
      {digits.map((digit, pos) => (
        <span
          key={`slot-${digits.length - pos}`}
          className="relative inline-flex h-[1.15em] w-[0.64em] items-center justify-center overflow-hidden"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={`${digits.length - pos}-${digit}`}
              initial={
                reduced
                  ? { opacity: 0 }
                  : { y: direction >= 0 ? '100%' : '-100%', opacity: 0 }
              }
              animate={{ y: '0%', opacity: 1 }}
              exit={
                reduced
                  ? { opacity: 0 }
                  : { y: direction >= 0 ? '-100%' : '100%', opacity: 0 }
              }
              transition={SPRINGS.snappy}
              className="inline-block"
            >
              {digit}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}
