import type { LocaleCode } from '../i18n/locales';

interface BilingualTextProps {
  primary: string;
  en: string;
  locale: LocaleCode;
  className?: string;
  enClassName?: string;
}

/**
 * Ironclad bilingual annotation rule:
 * - When `locale === 'en'`, render ONLY the English string (zero secondary text).
 * - For all other 8 languages, render `primary` alongside a subtle English label.
 */
export function BilingualText({
  primary,
  en,
  locale,
  className = '',
  enClassName = 'text-[11px] font-normal text-[#9CA3AF] ml-1.5 tracking-wide',
}: BilingualTextProps) {
  if (locale === 'en') {
    return <span className={className}>{en}</span>;
  }

  return (
    <span className={className}>
      <span>{primary}</span>
      {en && en !== primary && <span className={enClassName}>{en}</span>}
    </span>
  );
}
