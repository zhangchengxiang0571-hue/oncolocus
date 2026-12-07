import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import type { UIStrings } from '../i18n/ui';
import { EASINGS } from '../lib/motion';

interface BatchTraceAccordionProps {
  ui: UIStrings;
  matchedCount: number;
  highRiskCount: number;
  cancersCount?: number;
  elapsed?: string;
  onOpenStudio?: () => void;
}

/**
 * DeepSeek Harness-style collapsible 1-line execution trace in pure light (#F7F7F8).
 */
export function BatchTraceAccordion({
  ui,
  matchedCount,
  highRiskCount,
  cancersCount = 25,
  elapsed = '0.03s',
  onOpenStudio,
}: BatchTraceAccordionProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="w-full rounded-[12px] border border-black/[0.08] bg-[#F7F7F8] px-4 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="inline-flex min-w-0 items-center gap-2 text-left text-[12.5px] font-medium text-[#0F1115]"
        >
          <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#10B981]/15 text-[#10B981]">
            <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
          </span>
          <span className="truncate font-sans text-[13px] font-medium text-[#0F1115]">
            {ui.batchTraceSummary(cancersCount, matchedCount, highRiskCount, elapsed)}
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 text-[#6B7280] transition-transform duration-200 ${
              expanded ? 'rotate-180' : ''
            }`}
            strokeWidth={1.75}
          />
        </button>

        {onOpenStudio && (
          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-[#6366F1] hover:underline"
          >
            <span>{ui.batchTraceOpenStudio}</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: EASINGS.smoothOut }}
            className="overflow-hidden"
          >
            <ol className="mt-2.5 space-y-1.5 border-t border-black/[0.06] pb-1 pt-2.5 text-[12px] text-[#6B7280]">
              {ui.batchTraceSteps.map((step, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="font-mono text-[10.5px] text-[#9CA3AF] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
