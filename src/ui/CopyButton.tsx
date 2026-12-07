import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { UIStrings } from '../i18n/ui';
import { DelayedTooltip } from '../components/DelayedTooltip';
import { useToast } from './Toast';

interface CopyButtonProps {
  /** The exact string to copy, e.g. "rs78378222" or "TP53". */
  text: string;
  /** Bilingual strings from the parent. */
  ui: UIStrings;
  /** Extra classes merged onto the button. */
  className?: string;
  /** Default true: icon-only compact button; false shows ui.copyLabel too. */
  iconOnly?: boolean;
}

/** Legacy execCommand fallback for non-secure contexts (file://, plain http). */
function legacyCopy(text: string): boolean {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return legacyCopy(text);
  }
}

export function CopyButton({ text, ui, className = '', iconOnly = true }: CopyButtonProps) {
  const { show } = useToast();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    // These buttons sit inside clickable table rows — never trigger the parent.
    e.stopPropagation();
    const ok = await copyText(text);
    if (ok) {
      show(ui.copiedToast(text));
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1200);
    } else {
      show(ui.copyFailedToast);
    }
  };

  return (
    <DelayedTooltip content={`${ui.copyLabel} ${text}`} side="top">
      <button
        type="button"
        onClick={handleClick}
        aria-label={`${ui.copyLabel} ${text}`}
        className={`no-print inline-flex shrink-0 items-center justify-center rounded-full text-[#9CA3AF] transition-colors hover:bg-[#F3F4F6] hover:text-[#0F1115] ${
          iconOnly ? 'h-6 w-6' : 'h-6 gap-1 px-1.5'
        } ${className}`}
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-[#10B981]" strokeWidth={1.65} />
        ) : (
          <Copy className="h-3.5 w-3.5" strokeWidth={1.65} />
        )}
        {!iconOnly && <span className="text-[13px] font-medium">{ui.copyLabel}</span>}
      </button>
    </DelayedTooltip>
  );
}
