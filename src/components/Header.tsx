import type { UIStrings } from '../i18n/ui';
import type { AppMode, Language } from '../types/knowledge';
import { DnaHelix } from '../ui/DnaHelix';

interface HeaderProps {
  lang: Language;
  mode: AppMode;
  ui: UIStrings;
  onToggleLang: () => void;
  onChangeMode: (mode: AppMode) => void;
  onResetHome: () => void;
}

const NAV_ITEMS: { mode: AppMode; labelKey: 'modeSearch' | 'modeBatch' | 'modeCatalog' }[] = [
  { mode: 'search', labelKey: 'modeSearch' },
  { mode: 'batch', labelKey: 'modeBatch' },
  { mode: 'catalog', labelKey: 'modeCatalog' },
];

export function Header({
  lang,
  mode,
  ui,
  onToggleLang,
  onChangeMode,
  onResetHome,
}: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-40 h-16 border-b border-[#DCD6CA] bg-[#F6F3EC]/92 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between gap-4 px-5 sm:px-8">
        {/* Left: Editorial serif wordmark + hairline DNA mark */}
        <button
          type="button"
          onClick={onResetHome}
          className="group flex min-w-0 items-center gap-2.5 text-left"
        >
          <DnaHelix variant="ink" className="h-[19px] w-[19px] shrink-0 transition-transform duration-300 ease-out group-hover:rotate-12" />
          <span className="font-serif-display whitespace-nowrap text-[19px] font-normal tracking-[-0.025em] text-[#14191F] transition-colors group-hover:text-[#0E416D]">
            {ui.brandName}
          </span>
          <span className="hidden h-3 w-px bg-[#CFC8BA] md:inline-block" aria-hidden="true" />
          <span className="hidden truncate font-mono text-[10px] uppercase tracking-[0.08em] text-[#5E6873] md:inline">
            {ui.offlineBadge}
          </span>
        </button>

        {/* Center: Architectural underline mode switcher with subtle active terracotta dot */}
        <nav
          aria-label={ui.ariaPrimaryNav}
          className="flex h-full shrink-0 items-center gap-5 sm:gap-8"
        >
          {NAV_ITEMS.map(({ mode: itemMode, labelKey }) => {
            const active = mode === itemMode;
            return (
              <button
                key={itemMode}
                type="button"
                onClick={() => onChangeMode(itemMode)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-full items-center gap-1.5 whitespace-nowrap text-[13.5px] transition-colors ${
                  active
                    ? 'font-medium text-[#14191F]'
                    : 'font-normal text-[#5E6873] hover:text-[#14191F]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full bg-[#A84B2F] transition-all duration-200 ${
                    active ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
                  }`}
                />
                <span>{ui[labelKey]}</span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-[-1px] h-[2px] bg-[#0E416D] transition-transform duration-200 ease-out ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Right: Crisp dual-segment language toggle */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={ui.ariaToggleLang}
            className="inline-flex items-center rounded-[5px] border border-[#CFC8BA] bg-[#ECE8DF] p-0.5 text-[11.5px] transition-colors hover:border-[#0E416D]/50 active:scale-[0.98]"
          >
            <span
              className={`rounded-[3px] px-2 py-0.5 transition-all duration-150 ${
                lang === 'zh'
                  ? 'bg-white font-medium text-[#0E416D] shadow-[0_1px_2px_rgba(20,25,31,0.08)]'
                  : 'text-[#5E6873]'
              }`}
            >
              中文
            </span>
            <span
              className={`rounded-[3px] px-2 py-0.5 transition-all duration-150 ${
                lang === 'en'
                  ? 'bg-white font-medium text-[#0E416D] shadow-[0_1px_2px_rgba(20,25,31,0.08)]'
                  : 'text-[#5E6873]'
              }`}
            >
              EN
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
