import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { EASINGS } from '../lib/motion';

interface DelayedTooltipProps {
  content: string;
  shortcut?: string;
  delayMs?: number;
  side?: 'top' | 'bottom';
  children: ReactNode;
  className?: string;
}

interface TooltipCoords {
  left: number;
  top: number;
  placedTop: boolean;
}

/**
 * Portal-mounted 1-second delayed explanation tooltip (`document.body`, `position: fixed`).
 * Clamps horizontal viewport bounds and flips vertically if top space < 60px,
 * ensuring it is never clipped by `overflow-hidden` / `overflow-y-auto` ancestors.
 */
export function DelayedTooltip({
  content,
  shortcut,
  delayMs = 850,
  side = 'top',
  children,
  className = 'relative inline-flex',
}: DelayedTooltipProps) {
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState<TooltipCoords | null>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<number | null>(null);
  const reduced = useReducedMotion();

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const updatePosition = () => {
    const triggerEl = triggerRef.current;
    if (!triggerEl) return;
    const rect = triggerEl.getBoundingClientRect();
    const tw = tooltipRef.current?.offsetWidth ?? 200;
    const th = tooltipRef.current?.offsetHeight ?? 34;

    const left = Math.max(
      12,
      Math.min(rect.left + rect.width / 2 - tw / 2, window.innerWidth - tw - 12)
    );

    const preferTop = side === 'top';
    const hasTopSpace = rect.top >= Math.max(60, th + 12);
    const hasBottomSpace = window.innerHeight - rect.bottom >= th + 12;

    const placedTop = preferTop ? hasTopSpace || !hasBottomSpace : !hasBottomSpace && hasTopSpace;
    const top = placedTop
      ? Math.max(8, rect.top - th - 8)
      : Math.min(window.innerHeight - th - 8, rect.bottom + 8);

    setCoords({ left, top, placedTop });
  };

  useLayoutEffect(() => {
    if (!visible) {
      setCoords(null);
      return;
    }
    updatePosition();
  }, [visible, content, shortcut, side]);

  const show = () => {
    if (!content) return;
    clearTimer();
    timerRef.current = window.setTimeout(() => setVisible(true), delayMs);
  };

  const hide = () => {
    clearTimer();
    setVisible(false);
  };

  const portalContent =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence>
            {visible && (
              <motion.span
                ref={tooltipRef}
                role="tooltip"
                initial={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: coords?.placedTop === false ? -4 : 4 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: EASINGS.smoothOut }}
                style={{
                  position: 'fixed',
                  zIndex: 9999,
                  left: coords?.left ?? -9999,
                  top: coords?.top ?? -9999,
                  pointerEvents: 'none',
                }}
                className="no-print max-w-[240px] whitespace-normal break-words rounded-lg border border-white/[0.12] bg-[#111113]/92 px-3 py-1.5 text-center text-[12.5px] font-normal leading-snug text-white shadow-[0_10px_28px_-6px_rgba(0,0,0,0.35)] backdrop-blur-xl"
              >
                <span>{content}</span>
                {shortcut && (
                  <span className="ml-1.5 rounded border border-white/20 bg-white/10 px-1 py-0.5 font-sans text-[11px] text-white/85">
                    {shortcut}
                  </span>
                )}
              </motion.span>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <span
      ref={triggerRef}
      className={className}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      onPointerDown={hide}
    >
      {children}
      {portalContent}
    </span>
  );
}
