import { useMemo, useState } from 'react';
import { ArrowRight, Check, LayoutGrid, Search, Sparkles } from 'lucide-react';
import type { CancerEntry, KnowledgeBase } from '../types/knowledge';
import { getLocalizedCancerName, type LocaleCode } from '../i18n/locales';
import { RESULTS_WIDTH } from '../ui/tokens';
import { BODY_SYSTEMS, getCancerScreeningMeta, type BodySystem } from './cancerScreeningMeta';
import { SexBadge } from './ConsumerUI';
import { getBodySystemLabel, getConsumerUI } from './consumerI18n';
import { getSystemTheme, SYSTEM_THEMES } from './systemTheme';

type SexFilter = 'all' | 'male' | 'female';
type SystemFilter = 'all' | BodySystem;

interface BodyAtlasViewProps {
  kb: KnowledgeBase;
  lang: LocaleCode;
  sheetIds: string[];
  onToggleSheet: (cancerId: string) => void;
  onOpenDetail: (cancerId: string) => void;
}

/**
 * Apple Health / Precision Clinical Screening Atlas:
 * floating system-tinted cards with instant scannability and one-tap sheet add.
 */
export function BodyAtlasView({ kb, lang, sheetIds, onToggleSheet, onOpenDetail }: BodyAtlasViewProps) {
  const ui = getConsumerUI(lang);
  const [sexFilter, setSexFilter] = useState<SexFilter>('all');
  const [systemFilter, setSystemFilter] = useState<SystemFilter>('all');
  const [search, setSearch] = useState('');

  const sexOptions: Array<{ id: SexFilter; label: string }> = [
    { id: 'all', label: ui.sexAll },
    { id: 'male', label: ui.sexMale },
    { id: 'female', label: ui.sexFemale },
  ];

  const q = search.trim().toLowerCase();
  const totalCancers = Object.keys(kb.cancers).length;

  const groups = useMemo(
    () =>
      BODY_SYSTEMS.filter((system) => systemFilter === 'all' || system.id === systemFilter)
        .map((system) => ({
          system,
          cancers: Object.values(kb.cancers)
            .filter((cancer) => getCancerScreeningMeta(cancer.id, lang)?.bodySystem === system.id)
            .filter((cancer) => {
              if (sexFilter === 'male' && cancer.applicableSex === 'female') return false;
              if (sexFilter === 'female' && cancer.applicableSex === 'male') return false;
              return true;
            })
            .filter((cancer) => {
              if (!q) return true;
              const meta = getCancerScreeningMeta(cancer.id, lang);
              const localized = getLocalizedCancerName(cancer, lang);
              const hay = `${localized} ${cancer.name} ${cancer.nameEn} ${meta?.oneLiner ?? ''} ${meta?.screeningAction.exam ?? ''}`.toLowerCase();
              return hay.includes(q);
            }),
        }))
        .filter((group) => group.cancers.length > 0),
    [kb, lang, sexFilter, systemFilter, q]
  );

  const shownCount = groups.reduce((sum, group) => sum + group.cancers.length, 0);

  return (
    <main className={`${RESULTS_WIDTH} relative z-10 px-5 pb-20 pt-24 sm:px-8 sm:pt-28`}>
      <header className="rise-in pb-4 text-[#0F172A]">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/85 px-3 py-1 text-[11.5px] font-medium text-[#475569] shadow-[0_1px_3px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.05]">
          <Sparkles className="h-3.5 w-3.5 text-[#0071E3]" strokeWidth={2} />
          <span>{ui.atlasEyebrow}</span>
        </div>

        <div className="mt-3.5 flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="text-[32px] font-semibold tracking-[-0.03em] text-[#0F172A] sm:text-[40px] leading-[1.12]">
              {ui.atlasTitle}
            </h1>
            <p className="mt-2 max-w-[58ch] text-[14.5px] leading-[1.65] text-[#475569]">{ui.atlasSubtitle}</p>
          </div>
          <div className="companion-panel flex items-center gap-3 rounded-[16px] px-4 py-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-[11px] bg-[#E0F2FE] text-[#0284C7]">
              <LayoutGrid className="h-4 w-4" strokeWidth={2} />
            </span>
            <div>
              <div className="text-[11px] font-medium text-[#64748B]">{ui.atlasCoverageLabel}</div>
              <div className="font-mono text-[20px] font-semibold leading-tight tabular-nums text-[#0F172A]">
                {String(shownCount).padStart(2, '0')}
                <span className="ml-1 text-[12px] font-normal text-[#64748B]">
                  / {String(totalCancers).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3.5">
          <div className="companion-panel flex h-11 min-w-[240px] max-w-md flex-1 items-center gap-2.5 rounded-full px-4 transition-all focus-within:ring-2 focus-within:ring-[#0071E3]/25">
            <Search className="h-4 w-4 shrink-0 text-[#64748B]" strokeWidth={1.8} />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={ui.atlasSearchPlaceholder}
              aria-label={ui.atlasSearchPlaceholder}
              className="w-full bg-transparent text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
            />
          </div>

          <div
            role="tablist"
            aria-label={ui.labelSex}
            className="relative grid grid-cols-3 overflow-hidden rounded-full bg-[#E2E8F0]/70 p-1"
          >
            <span
              aria-hidden="true"
              style={{ transform: `translate3d(${Math.max(0, sexOptions.findIndex((o) => o.id === sexFilter)) * 100}%, 0, 0)` }}
              className="seg-thumb pointer-events-none absolute bottom-1 left-1 top-1 w-[calc((100%-8px)/3)] rounded-full bg-white shadow-[0_1px_3px_rgba(15,23,42,0.12)]"
            />
            {sexOptions.map((option) => {
              const active = sexFilter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSexFilter(option.id)}
                  className={`relative z-10 whitespace-nowrap rounded-full px-4 py-1.5 text-[12.5px] font-medium transition-colors focus:outline-none ${
                    active ? 'text-[#0F172A]' : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Color-Coded Body System Filter Strip */}
      <div className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto py-1">
        <button
          type="button"
          onClick={() => setSystemFilter('all')}
          className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-medium transition-all ${
            systemFilter === 'all'
              ? 'bg-[#0F172A] text-white shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)]'
              : 'bg-white/85 text-[#475569] shadow-[0_1px_2px_rgba(15,23,42,0.05)] ring-1 ring-slate-900/[0.05] hover:bg-white hover:text-[#0F172A]'
          }`}
        >
          <LayoutGrid className="h-3.5 w-3.5" strokeWidth={2} />
          <span>{ui.allBodyParts}</span>
        </button>

        {BODY_SYSTEMS.map((s) => {
          const active = systemFilter === s.id;
          const theme = SYSTEM_THEMES[s.id];
          const Icon = theme.icon;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSystemFilter(s.id)}
              style={
                active
                  ? {
                      backgroundColor: '#FFFFFF',
                      color: theme.ink,
                      boxShadow: `0 6px 18px -6px ${theme.accent}40, 0 0 0 1.5px ${theme.accent}`,
                    }
                  : undefined
              }
              className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-2 pr-3.5 text-[13px] font-medium transition-all ${
                active
                  ? ''
                  : 'bg-white/85 text-[#475569] shadow-[0_1px_2px_rgba(15,23,42,0.05)] ring-1 ring-slate-900/[0.05] hover:bg-white hover:text-[#0F172A]'
              }`}
            >
              <span
                className="inline-flex h-6 w-6 items-center justify-center rounded-full"
                style={{
                  backgroundColor: active ? theme.accent : theme.softBg,
                  color: active ? '#FFFFFF' : theme.accent,
                }}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={2.1} />
              </span>
              <span>{getBodySystemLabel(s.id, lang)}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-7">
        {groups.length === 0 ? (
          <div className="companion-panel rounded-[20px] py-16 text-center text-[13.5px] text-[#64748B]">
            {ui.atlasEmpty}
          </div>
        ) : (
          <div className="space-y-9">
            {groups.map(({ system, cancers }) => {
              const theme = SYSTEM_THEMES[system.id];
              const Icon = theme.icon;
              return (
                <section key={system.id}>
                  <div className="mb-3.5 flex items-center justify-between gap-3 px-1">
                    <h2 className="flex items-center gap-2.5">
                      <span
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[10px]"
                        style={{ backgroundColor: theme.softBg, color: theme.accent }}
                      >
                        <Icon className="h-4 w-4" strokeWidth={2.1} />
                      </span>
                      <span className="text-[18px] font-semibold tracking-[-0.02em] text-[#0F172A]">
                        {getBodySystemLabel(system.id, lang)}
                      </span>
                    </h2>
                    <span
                      className="rounded-full px-2.5 py-0.5 font-mono text-[11.5px] font-semibold tabular-nums"
                      style={{ backgroundColor: theme.softBg, color: theme.ink }}
                    >
                      {String(cancers.length).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {cancers.map((cancer) => (
                      <AtlasCard
                        key={cancer.id}
                        cancer={cancer}
                        lang={lang}
                        added={sheetIds.includes(cancer.id)}
                        onAdd={() => onToggleSheet(cancer.id)}
                        onOpen={() => onOpenDetail(cancer.id)}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

function AtlasCard({
  cancer,
  lang,
  added,
  onAdd,
  onOpen,
}: {
  cancer: CancerEntry;
  lang: LocaleCode;
  added: boolean;
  onAdd: () => void;
  onOpen: () => void;
}) {
  const ui = getConsumerUI(lang);
  const meta = getCancerScreeningMeta(cancer.id, lang);
  const displayName = getLocalizedCancerName(cancer, lang);
  const theme = getSystemTheme(meta?.bodySystem);

  return (
    <div className="companion-panel group flex flex-col justify-between gap-3.5 rounded-[18px] p-4.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-12px_rgba(15,23,42,0.14)]">
      <button type="button" onClick={onOpen} className="block w-full text-left">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: theme.accent }}
              aria-hidden="true"
            />
            <span className="truncate text-[16px] font-semibold tracking-[-0.015em] text-[#0F172A] transition-colors group-hover:text-[#0071E3]">
              {displayName}
            </span>
            <SexBadge sex={cancer.applicableSex} lang={lang} />
          </div>
          <ArrowRight
            className="mt-1 h-4 w-4 shrink-0 text-[#94A3B8] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#0071E3]"
            strokeWidth={1.8}
          />
        </div>
        <p className="mt-2 line-clamp-2 text-[13px] leading-[1.65] text-[#64748B]">
          {meta?.oneLiner ?? cancer.overview}
        </p>
      </button>

      <div className="flex items-center justify-between gap-2.5 border-t border-slate-100 pt-3">
        <span className="min-w-0 truncate rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[11.5px] font-medium text-[#475569]">
          {ui.coreScreeningPrefix}
          {meta?.screeningAction.exam ?? '—'}
        </span>
        <button
          type="button"
          onClick={onAdd}
          className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-3 text-[12px] font-medium transition-all ${
            added
              ? 'bg-[#E0F2FE] text-[#0369A1] ring-1 ring-[#BAE6FD]'
              : 'bg-[#F1F5F9] text-[#0F172A] hover:bg-[#0071E3] hover:text-white'
          }`}
        >
          {added ? (
            <>
              <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
              {ui.btnAdded}
            </>
          ) : (
            ui.btnAdd
          )}
        </button>
      </div>
    </div>
  );
}
