import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Globe, Search } from 'lucide-react';
import { Button, Menu, SegmentedControl, type MenuEntry } from 'glisse';
import { LOCALE_LIST, type LocaleCode } from '../i18n/locales';
import { DelayedTooltip } from '../components/DelayedTooltip';
import { getConsumerUI } from './consumerI18n';

export type ConsumerTab = 'home' | 'atlas' | 'sheet' | 'guide';

interface ConsumerDockProps {
  activeTab: ConsumerTab;
  lang: LocaleCode;
  sheetCount: number;
  pulseKey?: number;
  onSelect: (tab: ConsumerTab) => void;
  onSelectLang: (lang: LocaleCode) => void;
  onOpenPalette: () => void;
}

/**
 * Top-centred Liquid Glass dock for the public edition, mirroring the research
 * `LiquidGlassDock`: three plain-language segments, a circular search orb, and
 * the identical circular globe language selector menu. Monochrome tint only.
 */
export function ConsumerDock({
  activeTab,
  lang,
  sheetCount,
  pulseKey = 0,
  onSelect,
  onSelectLang,
  onOpenPalette,
}: ConsumerDockProps) {
  const ui = getConsumerUI(lang);
  const [pulsing, setPulsing] = useState(false);
  const segmentedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pulseKey <= 0) return;
    setPulsing(true);
    const id = window.setTimeout(() => setPulsing(false), 1150);
    return () => window.clearTimeout(id);
  }, [pulseKey]);

  // Glisse gives every segment a fixed slot; localized labels plus the `(N)` counter
  // need a wider one so the thumb travel stays even. Measure the widest label.
  useLayoutEffect(() => {
    const bar = segmentedRef.current;
    if (!bar) return;
    const tabCount = 4;
    const fit = () => {
      let widest = 0;
      for (const node of bar.querySelectorAll('.lg-tab-text')) {
        const range = document.createRange();
        range.selectNodeContents(node);
        widest = Math.max(widest, range.getBoundingClientRect().width);
      }
      const isNarrow = window.innerWidth < 640;
      const desired = Math.max(isNarrow ? 56 : 88, Math.ceil(widest + (isNarrow ? 10 : 32)));
      const reservedOrbs = isNarrow ? 108 : 164;
      const maxPerTab = Math.max(52, Math.floor((window.innerWidth - reservedOrbs) / tabCount));
      bar.style.setProperty('--lg-tab-width', `${Math.min(desired, maxPerTab)}px`);
    };
    fit();
    window.addEventListener('resize', fit);
    const observer = new ResizeObserver(fit);
    observer.observe(bar);
    return () => {
      window.removeEventListener('resize', fit);
      observer.disconnect();
    };
  }, [lang, sheetCount]);

  const segments = [
    { value: 'home', label: <span className="whitespace-nowrap">{ui.navHome}</span> },
    { value: 'atlas', label: <span className="whitespace-nowrap">{ui.navAtlas}</span> },
    {
      value: 'sheet',
      label: (
        <span className="relative inline-flex max-w-full items-center gap-0.5 whitespace-nowrap leading-[1.45] sm:gap-1">
          <span className="truncate leading-[1.45]">{ui.navSheet}</span>
          <span
            className={`inline-flex overflow-hidden font-data text-[10px] leading-[1.45] tabular-nums transition-colors duration-300 sm:text-[12px] ${
              pulsing ? 'font-semibold opacity-100' : 'opacity-70'
            }`}
          >
            <span>(</span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={sheetCount}
                initial={{ y: 9, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -9, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.7 }}
                className="inline-block"
              >
                {sheetCount}
              </motion.span>
            </AnimatePresence>
            <span>)</span>
          </span>
        </span>
      ),
    },
    { value: 'guide', label: <span className="whitespace-nowrap">{ui.navGuide}</span> },
  ];

  const langItems: MenuEntry[] = LOCALE_LIST.map((item) => ({
    label: (
      <span className="flex w-full items-center justify-between gap-3">
        <span className="truncate">{item.nativeLabel}</span>
        {item.code === lang && (
          <Check className="h-3.5 w-3.5 shrink-0 text-[#111113]" strokeWidth={2.4} />
        )}
      </span>
    ),
    onSelect: () => onSelectLang(item.code),
  }));

  return (
    <div
      data-theme="light"
      className="glisse-dock no-print fixed left-1/2 top-8 z-50 flex max-w-[calc(100vw-16px)] -translate-x-1/2 items-center gap-1.5 sm:gap-2.5"
      style={
        {
          '--lg-foreground': 'rgba(15, 17, 21, 0.92)',
          '--lg-fill': '#111113',
        } as React.CSSProperties
      }
    >
      <nav aria-label={ui.ariaPrimaryNav} className="flex items-center gap-1.5 sm:gap-2.5">
        <div className="relative">
          <SegmentedControl
            ref={segmentedRef}
            aria-label={ui.ariaPrimaryNav}
            size="lg"
            items={segments}
            value={activeTab}
            onValueChange={(value) => onSelect(value as ConsumerTab)}
          />
          <AnimatePresence>
            {pulsing && (
              <motion.span
                key={`float-${pulseKey}`}
                aria-hidden="true"
                initial={{ opacity: 0, y: 6, scale: 0.85 }}
                animate={{ opacity: 1, y: -12, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.92 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute -top-1 right-4 z-20 inline-flex items-center rounded-full bg-[#111113] px-2 py-0.5 font-mono text-[10.5px] font-semibold leading-none text-white shadow-sm"
              >
                +1
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <DelayedTooltip content={ui.dockSearchTooltip} shortcut="⌘K" side="bottom">
          <Button
            size="lg"
            icon={<Search strokeWidth={1.8} />}
            aria-label={ui.dockSearchTooltip}
            onClick={onOpenPalette}
          />
        </DelayedTooltip>

        <DelayedTooltip content={ui.ariaToggleLang} side="bottom">
          <Menu
            aria-label={ui.ariaToggleLang}
            align="end"
            icon={<Globe strokeWidth={1.8} />}
            items={langItems}
          />
        </DelayedTooltip>
      </nav>
    </div>
  );
}
