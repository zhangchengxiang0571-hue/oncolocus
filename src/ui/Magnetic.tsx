import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { SPRINGS } from '../lib/motion';

interface MagneticProps {
  children: ReactNode;
  className?: string;
  strength?: number;
  maxOffset?: number;
  tapScale?: number;
  disabled?: boolean;
}

/**
 * Subtle 2–4px pointer-following magnetic wrapper + crisp spring tap scale.
 */
export function Magnetic({
  children,
  className = 'inline-flex',
  strength = 0.24,
  maxOffset = 3.5,
  tapScale = 0.94,
  disabled = false,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRINGS.snappy);
  const y = useSpring(rawY, SPRINGS.snappy);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    rawX.set(Math.max(-maxOffset, Math.min(maxOffset, dx)));
    rawY.set(Math.max(-maxOffset, Math.min(maxOffset, dy)));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={reduced || disabled ? undefined : { x, y }}
      whileTap={reduced || disabled ? undefined : { scale: tapScale }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
    >
      {children}
    </motion.div>
  );
}
