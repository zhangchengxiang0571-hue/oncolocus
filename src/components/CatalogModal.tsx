import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { formatSexLabel, type UIStrings } from '../i18n/ui';
import type { ApplicableSex, KnowledgeBase } from '../types/knowledge';
import { BTN_SECONDARY, MONO_PILL } from '../ui/tokens';

interface CatalogModalProps {
  open: boolean;
  onClose: () => void;
  kb: KnowledgeBase;
  ui: UIStrings;
  onSelect: (query: string) => void;
}

const SEX_ORDER: ApplicableSex[] = ['both', 'female', 'male'];
const MAX_LOCUS_HITS = 50;

export function CatalogModal({ open, onClose, kb, ui, onSelect }: CatalogModalProps) {
  const [filter, setFilter] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setFilter('');
    inputRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const q = filter.trim().toLowerCase();

  const grouped = useMemo(
    () =>
      SEX_ORDER.map((sex) => ({
        sex,
        cancers: Object.values(kb.cancers).filter(
          (c) =>
            c.applicableSex === sex &&
            (!q || [c.name, c.nameZh, c.nameEn, c.id].some((s) => s.toLowerCase().includes(q)))
        ),
      })),
    [kb, q]
  );

  const locusHits = useMemo(() => {
    if (!q) return [];
    return Object.values(kb.loci).filter(
      (l) => l.rsid.toLowerCase().includes(q) || l.genes.some((g) => g.toLowerCase().includes(q))
    );
  }, [kb, q]);

  if (!open) return null;

  const isZh = kb.lang === 'zh';
  const shownLoci = locusHits.slice(0, MAX_LOCUS_HITS);
  const truncated = locusHits.length > MAX_LOCUS_HITS;
  const hasCancerMatch = grouped.some((g) => g.cancers.length > 0);
  const isEmpty = q !== '' && !hasCancerMatch && locusHits.length === 0;

  return (
    <div className="no-print fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-[#161614]/35 backdrop-blur-xs animate-[geno-catalog-fade_150ms_ease-out]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={ui.catalogTitle}
        className="absolute left-1/2 top-1/2 flex max-h-[85vh] w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[8px] border border-[#E6E4DD] bg-[#FAF9F6] shadow-[0_14px_36px_-12px_rgba(22,22,20,0.22)] animate-[geno-catalog-in_160ms_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E6E4DD] px-6 py-4">
          <div className="min-w-0">
            <h2 className="font-serif-editorial text-[19px] font-semibold tracking-[-0.015em] text-[#161614]">
              {ui.catalogTitle}
            </h2>
            <p className="mt-0.5 text-xs leading-5 text-[#6E6D66]">{ui.catalogSubtitle}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className={MONO_PILL}>{ui.lociCountLabel(kb.meta.totalUniqueRsids)}</span>
            <button
              type="button"
              onClick={onClose}
              aria-label={ui.ariaClose}
              title={ui.catalogClose}
              className={`${BTN_SECONDARY} h-8 w-8 p-0`}
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <div className="border-b border-[#E6E4DD] px-6 py-3">
          <div className="search-shell-compact flex h-9 items-center gap-2.5 rounded-[6px] bg-white px-3">
            <Search className="h-4 w-4 shrink-0 text-[#6E6D66]" strokeWidth={1.75} />
            <input
              ref={inputRef}
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={ui.catalogSearchPlaceholder}
              aria-label={ui.catalogSearchPlaceholder}
              className="w-full bg-transparent text-sm text-[#161614] placeholder:text-[#9A9890] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {isEmpty ? (
            <p className="py-12 text-center text-sm text-[#6E6D66]">{ui.catalogEmpty}</p>
          ) : (
            <div className="space-y-6">
              {shownLoci.length > 0 && (
                <div className="border-y-[1.5px] border-[#161614] bg-white divide-y divide-[#F0EEE8]">
                  {shownLoci.map((locus) => {
                    const cancerNames = Array.from(
                      new Set(locus.associations.map((a) => a.cancerName))
                    );
                    return (
                      <button
                        key={locus.rsid}
                        type="button"
                        onClick={() => onSelect(locus.rsid)}
                        aria-label={`${ui.suggestionTypeRsid}: ${locus.rsid}`}
                        className="flex w-full flex-wrap items-center gap-x-2.5 gap-y-1 px-3.5 py-2.5 text-left transition-colors hover:bg-[#FAF9F6]"
                      >
                        <span className="shrink-0 rounded-[4px] border border-[#123F3C]/25 bg-[#F0F7F5] px-1.5 py-0.5 text-[10.5px] font-medium text-[#123F3C]">
                          {ui.suggestionTypeRsid}
                        </span>
                        <span className="font-mono text-[13px] font-semibold text-[#123F3C]">
                          {locus.rsid}
                        </span>
                        <span className="flex flex-wrap items-center gap-1">
                          {locus.genes.map((g) => (
                            <span
                              key={g}
                              className="rounded-[4px] border border-[#E6E4DD] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#383834]"
                            >
                              {g}
                            </span>
                          ))}
                        </span>
                        {cancerNames.length > 0 && (
                          <span className="ml-auto min-w-0 truncate text-xs text-[#6E6D66]">
                            {cancerNames.join(' · ')}
                          </span>
                        )}
                      </button>
                    );
                  })}
                  {truncated && <p className="px-3.5 py-2 text-xs text-[#6E6D66]">…</p>}
                </div>
              )}

              {grouped.map(({ sex, cancers }) =>
                cancers.length === 0 ? null : (
                  <section key={sex}>
                    <h3 className="mb-2.5 flex items-baseline gap-2">
                      <span className="font-serif-editorial text-[15px] font-semibold text-[#161614]">
                        {formatSexLabel(sex, ui)}
                      </span>
                      <span className="font-mono text-xs text-[#6E6D66] tabular-nums">
                        ({cancers.length})
                      </span>
                    </h3>
                    <div className="grid border-y-[1.5px] border-[#161614] bg-white sm:grid-cols-2 [&>*]:-mb-px">
                      {cancers.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onSelect(c.name)}
                          aria-label={`${ui.suggestionTypeCancer}: ${c.name}`}
                          className="flex w-full items-center justify-between gap-3 border-b border-[#F0EEE8] px-4 py-2.5 text-left transition-colors hover:bg-[#FAF9F6] sm:odd:border-r sm:odd:border-r-[#F0EEE8]"
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-[13.5px] font-medium text-[#161614]">
                              {c.name}
                            </span>
                            <span className="block truncate text-[11.5px] text-[#6E6D66]">
                              {isZh ? c.nameEn : c.nameZh}
                            </span>
                          </span>
                          <span className="shrink-0 font-mono text-[11.5px] text-[#6E6D66] tabular-nums">
                            {c.rsids.length}
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
