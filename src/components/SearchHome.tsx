import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Cpu,
  FileSpreadsheet,
  FileText,
  Sparkles,
  Upload,
} from 'lucide-react';
import { formatSexLabel, type UIStrings } from '../i18n/ui';
import type { ApplicableSex, KnowledgeBase } from '../types/knowledge';
import { GenomicHelixArt, SequencingBarcodeRule } from '../ui/GenomicHelixArt';
import { SearchBar } from './SearchBar';

interface SearchHomeProps {
  kb: KnowledgeBase;
  ui: UIStrings;
  query: string;
  onChangeQuery: (val: string) => void;
  onSubmitSearch: (query: string) => void;
  onOpenCatalog: () => void;
  onOpenBatch: () => void;
  onOpenSampleBatch: () => void;
  onUploadExcel: (file: File) => void;
}

type SexFilter = 'all' | ApplicableSex;
const SEX_FILTERS: SexFilter[] = ['all', 'both', 'female', 'male'];

export function SearchHome({
  kb,
  ui,
  query,
  onChangeQuery,
  onSubmitSearch,
  onOpenCatalog,
  onOpenBatch,
  onOpenSampleBatch,
  onUploadExcel,
}: SearchHomeProps) {
  const [sexFilter, setSexFilter] = useState<SexFilter>('all');
  const [dropActive, setDropActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isZh = kb.lang === 'zh';

  const quickExamples = [
    { label: 'rs372883', mono: true },
    { label: 'rs78378222', mono: true },
    { label: 'TP63', mono: true },
    { label: 'PLCE1', mono: true },
    { label: kb.cancers.lung_cancer.name, mono: false },
  ];

  // Dynamically derive top curated cancer panels + representative genes from local JSON
  const { panels, maxLoci } = useMemo(() => {
    const all = Object.values(kb.cancers);
    const maxCount = Math.max(1, ...all.map((c) => c.rsids.length));
    const filtered = all
      .filter((c) => sexFilter === 'all' || c.applicableSex === sexFilter)
      .sort((a, b) => b.rsids.length - a.rsids.length)
      .slice(0, 8)
      .map((c) => {
        const geneSet = new Set<string>();
        for (const rsid of c.rsids) {
          const locus = kb.loci[rsid.toLowerCase()];
          if (!locus) continue;
          const match = locus.associations.find((a) => a.cancerId === c.id);
          if (match?.gene) geneSet.add(match.gene);
          if (geneSet.size >= 3) break;
        }
        return { cancer: c, genes: Array.from(geneSet) };
      });
    return { panels: filtered, maxLoci: maxCount };
  }, [kb, sexFilter]);

  // Dynamically derive pleiotropic loci (associated with >= 2 cancers)
  const pleiotropicLoci = useMemo(() => {
    return Object.values(kb.loci)
      .filter((l) => l.associations.length >= 2)
      .sort((a, b) =>
        b.associations.length !== a.associations.length
          ? b.associations.length - a.associations.length
          : a.rsid.localeCompare(b.rsid)
      )
      .slice(0, 5);
  }, [kb]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) onUploadExcel(f);
    e.target.value = '';
  };

  return (
    <main className="paper-grain relative overflow-x-clip">
      <div
        aria-hidden="true"
        className="monograph-ambient pointer-events-none absolute inset-x-0 top-0 h-[520px]"
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1240px] px-5 pb-14 pt-6 sm:px-8 lg:pt-8">
        {/* TOP EDITORIAL FOLIO / DOUBLE-RULE MASTHEAD STRIP */}
        <div className="anim-rise editorial-double-rule flex flex-wrap items-center justify-between gap-3 pb-3 pt-4 font-mono text-[10.5px] uppercase tracking-[0.09em] text-[#5E6873]">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2 items-center justify-center" aria-hidden="true">
              <span className="status-breathe absolute inline-flex h-2 w-2 rounded-full bg-[#157A6E]" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#157A6E]" />
            </span>
            <span className="font-semibold text-[#14191F]">
              {isZh ? '肿瘤易感基因专著 · 本地离线版' : 'GENOMIC MONOGRAPH · OFFLINE EDITION'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
            <span>{isZh ? `${kb.meta.totalCancers} 种肿瘤` : `${kb.meta.totalCancers} PANELS`}</span>
            <span className="text-[#CFC8BA]">·</span>
            <span>{isZh ? `${kb.meta.totalUniqueRsids} 个位点` : `${kb.meta.totalUniqueRsids} LOCI`}</span>
            <span className="text-[#CFC8BA]">·</span>
            <span>
              {isZh
                ? `${Object.keys(kb.genes).length} 个基因`
                : `${Object.keys(kb.genes).length} GENES`}
            </span>
          </div>
        </div>

        {/* HERO: ASYMMETRIC 12-COL EDITORIAL SPREAD */}
        <div className="mt-6 grid grid-cols-1 items-center gap-10 border-b border-[#DCD6CA] pb-12 lg:grid-cols-12 lg:gap-12">
          {/* Left 7 columns: High-contrast Display Serif + Command Search + Numbered Index */}
          <section className="lg:col-span-7">
            <h1 className="anim-rise anim-delay-1 font-serif-display text-[38px] font-normal leading-[1.1] tracking-[-0.03em] text-[#14191F] sm:text-[50px] lg:text-[58px]">
              {isZh ? (
                <>
                  <span>肿瘤易感</span>
                  <span className="text-[#A84B2F]">基因位点</span>
                  <span className="block sm:inline">检索图谱</span>
                </>
              ) : (
                <>
                  <span>Cancer Susceptibility </span>
                  <span className="italic text-[#A84B2F]">Locus Atlas</span>
                </>
              )}
            </h1>

            <p className="anim-rise anim-delay-2 mt-4 max-w-[54ch] text-[15px] leading-[1.78] text-[#5E6873] sm:text-[15.5px]">
              {ui.homeSubtitle}
            </p>

            {/* Elevated Command Search Console */}
            <div className="anim-rise anim-delay-2 relative z-30 mt-7 max-w-[620px]">
              <SearchBar
                kb={kb}
                ui={ui}
                value={query}
                onChange={onChangeQuery}
                onSubmit={onSubmitSearch}
                size="lg"
                autoFocus
              />
              <p className="mt-2.5 text-xs text-[#8A929B]">{ui.multiRsidHint}</p>
            </div>

            {/* Numbered archival quick-access index */}
            <div className="anim-rise anim-delay-3 mt-5 flex flex-wrap items-center gap-2 text-[12.5px]">
              <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[#8A929B]">
                {ui.quickExamplesLabel}
              </span>
              {quickExamples.map((ex, idx) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => {
                    onChangeQuery(ex.label);
                    onSubmitSearch(ex.label);
                  }}
                  className="group inline-flex items-center gap-1.5 rounded-[4px] border border-[#DCD6CA] bg-white/90 px-2.5 py-1 transition-all duration-150 hover:-translate-y-[1px] hover:border-[#0E416D] hover:bg-white hover:shadow-[0_3px_10px_-4px_rgba(14,65,109,0.2)] active:translate-y-0"
                >
                  <span className="font-mono text-[10px] text-[#A84B2F] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`transition-colors group-hover:text-[#0E416D] ${
                      ex.mono ? 'font-mono text-[12px] text-[#14191F]' : 'text-[#2E3742]'
                    }`}
                  >
                    {ex.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Quick editorial utility actions */}
            <div className="anim-rise anim-delay-3 mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-dotted border-[#CFC8BA] pt-5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDropActive(true);
                }}
                onDragLeave={() => setDropActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDropActive(false);
                  const dropped = e.dataTransfer.files?.[0];
                  if (dropped) onUploadExcel(dropped);
                }}
                className={`group inline-flex items-center gap-2 text-[13px] font-medium transition-colors ${
                  dropActive ? 'text-[#A84B2F]' : 'text-[#0E416D] hover:text-[#A84B2F]'
                }`}
              >
                <Upload className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" strokeWidth={1.65} />
                <span className="underline decoration-[#0E416D]/35 underline-offset-4 group-hover:decoration-[#A84B2F]">
                  {dropActive ? ui.homeDropActive : ui.homeUploadCta}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenSampleBatch}
                className="group inline-flex items-center gap-1.5 text-[13px] text-[#2E3742] transition-colors hover:text-[#0E416D]"
              >
                <span>{ui.bentoTrySample}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-[#8A929B] transition-transform duration-150 group-hover:translate-x-1 group-hover:text-[#0E416D]"
                  strokeWidth={1.65}
                />
              </button>

              <button
                type="button"
                onClick={onOpenCatalog}
                className="group inline-flex items-center gap-1.5 text-[13px] text-[#2E3742] transition-colors hover:text-[#0E416D]"
              >
                <span>{ui.bentoPanelsViewAll(kb.meta.totalCancers)}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-[#8A929B] transition-transform duration-150 group-hover:translate-x-1 group-hover:text-[#0E416D]"
                  strokeWidth={1.65}
                />
              </button>
            </div>
          </section>

          {/* Right 5 columns: Framed Interactive Scientific Print Plate */}
          <aside className="anim-rise anim-delay-3 lg:col-span-5">
            <GenomicHelixArt onSelectRsid={onSubmitSearch} lang={kb.lang} kb={kb} />
          </aside>
        </div>

        {/* LOWER MONOGRAPH BAND: LIVE SPECIMEN INDEX + DEEP OBSIDIAN-NAVY CONTRAST PANEL */}
        <section className="anim-rise anim-delay-4 mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Left 7 cols: Curated Oncology Specimen Index */}
          <div className="flex flex-col lg:col-span-7">
            <div className="editorial-double-rule flex flex-wrap items-end justify-between gap-3 pb-3 pt-4">
              <div>
                <div className="font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-[#A84B2F]">
                  INDEX 01 · {ui.bentoPanelsKicker}
                </div>
                <h2 className="font-serif-display mt-0.5 text-[24px] font-normal tracking-[-0.02em] text-[#14191F]">
                  {ui.bentoPanelsTitle}
                </h2>
              </div>

              <button
                type="button"
                onClick={onOpenCatalog}
                className="group inline-flex items-center gap-1 text-xs font-medium text-[#0E416D] hover:text-[#A84B2F]"
              >
                <span>{ui.bentoPanelsViewAll(kb.meta.totalCancers)}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={1.65}
                />
              </button>
            </div>

            {/* Sex filter tabs */}
            <div className="mb-2 flex flex-wrap items-center gap-1.5 border-b border-[#DCD6CA] pb-3 pt-1">
              {SEX_FILTERS.map((opt) => {
                const active = sexFilter === opt;
                const label = opt === 'all' ? ui.catalogAllFilter : formatSexLabel(opt, ui);
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSexFilter(opt)}
                    className={`rounded-[4px] px-2.5 py-1 text-[11.5px] font-medium transition-all duration-150 ${
                      active
                        ? 'bg-[#102333] text-[#F6F3EC]'
                        : 'bg-[#ECE8DF]/80 text-[#5E6873] hover:bg-[#E2DDD2] hover:text-[#14191F]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Precision interactive rows */}
            <div className="flex-1 divide-y divide-dotted divide-[#CFC8BA]">
              {panels.map(({ cancer, genes }, idx) => {
                const ratio = Math.max(10, Math.round((cancer.rsids.length / maxLoci) * 100));
                return (
                  <button
                    key={cancer.id}
                    type="button"
                    onClick={() => onSubmitSearch(cancer.name)}
                    className="group flex w-full items-center justify-between gap-3 px-2 py-3.5 text-left transition-all duration-150 hover:bg-white/80 hover:pl-3.5"
                  >
                    <div className="flex min-w-0 flex-1 items-baseline gap-3">
                      <span className="w-5 shrink-0 font-mono text-[11px] text-[#8A929B] tabular-nums transition-colors group-hover:text-[#A84B2F]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <span className="truncate text-[14.5px] font-medium text-[#14191F] transition-colors group-hover:text-[#0E416D]">
                            {cancer.name}
                          </span>
                          <span className="hidden truncate text-xs text-[#8A929B] sm:inline">
                            {isZh ? cancer.nameEn : cancer.nameZh}
                          </span>
                        </div>
                        {genes.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1">
                            {genes.map((g) => (
                              <span
                                key={g}
                                className="rounded-[3px] border border-[#E2DDD2] bg-[#FAF8F4] px-1.5 py-0.2 font-mono text-[10.5px] text-[#5E6873]"
                              >
                                {g}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-[#E8E3D9] sm:block sm:w-20">
                        <div
                          className="h-full rounded-full bg-[#0E416D]/75 transition-all duration-500 ease-out group-hover:bg-[#A84B2F]"
                          style={{ width: `${ratio}%` }}
                        />
                      </div>
                      <span className="w-14 text-right font-mono text-xs font-medium text-[#5E6873] tabular-nums group-hover:text-[#14191F]">
                        {ui.bentoLociShort(cancer.rsids.length)}
                      </span>
                      <ChevronRight
                        className="h-3.5 w-3.5 text-[#8A929B] transition-transform duration-150 group-hover:translate-x-1 group-hover:text-[#A84B2F]"
                        strokeWidth={1.65}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 5 cols: Deep Archival Obsidian-Navy Contrast Monograph Panel */}
          <div className="obsidian-grid flex flex-col justify-between overflow-hidden rounded-[6px] border border-[#0B1926] bg-[#102333] text-[#F6F3EC] shadow-[0_18px_40px_-16px_rgba(16,35,51,0.45)] lg:col-span-5">
            {/* Upper: Pleiotropic Multi-Cancer Hotspots */}
            <div className="p-6">
              <div className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#E89D82]">
                INDEX 02 · {ui.bentoPleiotropicKicker}
              </div>
              <h2 className="font-serif-display mt-1 text-[22px] font-normal tracking-[-0.02em] text-white">
                {ui.bentoPleiotropicTitle}
              </h2>
              <p className="mt-1 text-xs text-[#A8BCCB]">{ui.bentoPleiotropicSub}</p>

              <div className="mt-4 divide-y divide-white/10 border-t border-white/15">
                {pleiotropicLoci.map((locus) => {
                  const uniqueCancers = Array.from(
                    new Set(locus.associations.map((a) => a.cancerName))
                  );
                  return (
                    <button
                      key={locus.rsid}
                      type="button"
                      onClick={() => onSubmitSearch(locus.rsid)}
                      className="group block w-full py-3 text-left transition-all duration-150 hover:pl-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="font-mono text-[13px] font-semibold text-white transition-colors group-hover:text-[#E89D82]">
                            {locus.rsid}
                          </span>
                          <span className="truncate font-mono text-[11px] text-[#9BB2C4]">
                            {locus.genes.slice(0, 2).join(' / ')}
                          </span>
                        </div>
                        <span className="shrink-0 rounded-[3px] border border-[#E89D82]/35 bg-[#A84B2F]/25 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#F4B9A3] tabular-nums">
                          ×{locus.associations.length}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {uniqueCancers.slice(0, 3).map((name) => (
                          <span
                            key={name}
                            className="rounded-[3px] bg-white/[0.07] px-1.5 py-0.5 text-[10.5px] text-[#CBD8E3]"
                          >
                            {name}
                          </span>
                        ))}
                        {uniqueCancers.length > 3 && (
                          <span className="rounded-[3px] bg-white/[0.07] px-1.5 py-0.5 font-mono text-[10px] text-[#9BB2C4]">
                            +{uniqueCancers.length - 3}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Lower: Clinical A4 Report Workbench CTA */}
            <div className="border-t border-white/15 bg-black/15 p-6">
              <div className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#7FC9BE]">
                {ui.bentoBatchKicker}
              </div>
              <h3 className="font-serif-display mt-1 text-[20px] font-normal text-white">
                {ui.bentoBatchTitle}
              </h3>

              <div className="mt-3.5 flex items-center justify-between gap-1.5 rounded-[5px] border border-white/15 bg-white/[0.05] px-3 py-2 font-mono text-[11px] text-[#DDE8F0]">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <FileSpreadsheet className="h-3.5 w-3.5 text-[#7FC9BE]" strokeWidth={1.65} />
                  <span>XLSX</span>
                </span>
                <ArrowRight className="h-3 w-3 shrink-0 text-white/35" strokeWidth={1.65} />
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Cpu className="h-3.5 w-3.5 text-[#7FC9BE]" strokeWidth={1.65} />
                  <span>{ui.bentoStepMatch}</span>
                </span>
                <ArrowRight className="h-3 w-3 shrink-0 text-white/35" strokeWidth={1.65} />
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <FileText className="h-3.5 w-3.5 text-[#7FC9BE]" strokeWidth={1.65} />
                  <span>A4 PDF</span>
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenSampleBatch}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-[5px] bg-[#F6F3EC] px-3.5 text-xs font-semibold text-[#102333] transition-all duration-150 hover:bg-white active:scale-[0.985]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#A84B2F]" strokeWidth={1.7} />
                  <span>{ui.bentoTrySample}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenBatch}
                  className="inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-[5px] border border-white/25 bg-white/8 px-3.5 text-xs font-medium text-white transition-all duration-150 hover:bg-white/15 active:scale-[0.985]"
                >
                  <Upload className="h-3.5 w-3.5" strokeWidth={1.65} />
                  <span>{ui.bentoUploadTable}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* BOTTOM SWISS COLOPHON STRIP */}
        <footer className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-dotted border-[#CFC8BA] pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <SequencingBarcodeRule className="hidden sm:block" />
            <span className="font-mono text-[11px] tracking-[0.04em] text-[#5E6873]">
              {isZh
                ? `${kb.meta.totalCancers} 种肿瘤病种 · ${kb.meta.totalUniqueRsids} 个独立 rsID · 100% 本地离线零上传`
                : `${kb.meta.totalCancers} CANCERS · ${kb.meta.totalUniqueRsids} UNIQUE LOCI · 100% OFFLINE`}
            </span>
          </div>
          <p className="max-w-xl text-[11.5px] leading-5 text-[#8A929B] lg:text-right">
            {ui.disclaimerLine}
          </p>
        </footer>
      </div>
    </main>
  );
}
