import { useEffect, useState } from 'react';
import { useMotionValue, useMotionValueEvent, useReducedMotion, useSpring } from 'motion/react';

interface AnimatedOrValueProps {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

/**
 * Spring-interpolated Effect OR numeric readout (e.g. `OR 1.42× -> 1.88×`).
 */
export function AnimatedOrValue({
  value,
  prefix = '',
  suffix = '',
  className = '',
}: AnimatedOrValueProps) {
  const reduced = useReducedMotion();
  const target = useMotionValue(value);
  const spring = useSpring(target, { stiffness: 320, damping: 28, mass: 0.8 });
  const [display, setDisplay] = useState(() => value.toFixed(2));

  useEffect(() => {
    if (reduced) {
      setDisplay(value.toFixed(2));
      return;
    }
    target.set(value);
  }, [value, reduced, target]);

  useMotionValueEvent(spring, 'change', (latest) => {
    if (!reduced) {
      setDisplay(latest.toFixed(2));
    }
  });

  return (
    <span className={`font-mono tabular-nums ${className}`}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}
