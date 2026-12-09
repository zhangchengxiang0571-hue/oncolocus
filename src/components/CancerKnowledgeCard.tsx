import { useEffect, useState, type ReactNode } from 'react';
import { getEnglishReferences } from '../utils/references';
import { motion } from 'motion/react';
import {
  Activity,
  AlertCircle,
  BookOpen,
  Dna,
  Microscope,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { formatSexLabel, UI_TEXT, type UIStrings } from '../i18n/ui';
import type { LocaleCode } from '../i18n/locales';
import { getLocalizedCancerSummary } from '../i18n/cancerSummaries';
import { getLocalizedLimitations, getLocalizedMonograph } from '../i18n/monographs';
import { EASINGS } from '../lib/motion';
import { BilingualText } from '../ui/BilingualText';
import type { CancerEntry, KnowledgeBase } from '../types/knowledge';

export type EditorialSectionKey =
  | 'etiology'
  | 'symptoms'
  | 'diagnosis'
  | 'prevention'
  | 'scientific_basis'
  | 'references'
  | 'limitations';

export type SectionKey = 'overview' | EditorialSectionKey;

interface CancerKnowledgeCardProps {
  cancer: CancerEntry;
  ui: UIStrings;
  lang?: LocaleCode;
  showOverview?: boolean;
  idPrefix?: string;
  kb?: KnowledgeBase;
  activeRsid?: string;
  onSelectRsid?: (rsid: string) => void;
}

export function stripLeadingNumber(text: string): string {
  return text.replace(/^\s*(?:\(\d+\)\s*|\d+\s*[\.、．\)）]\s*)/, '').trim();
}

const MAJOR_NUMBERED_HEADING = /^(\d+[.、)）]|\(\d+\))\s*\S+/;

/** Note blocks are detected by their localized lead-in word. */
const NOTE_PREFIX = /^(注|Note|Nota|Remarque|Hinweis|Примечание|Observação|참고)\s*[:：]/i;

function isNoteBlock(block: string): boolean {
  return NOTE_PREFIX.test(block);
}

function isHeading(block: string): boolean {
  if (!block || block.includes('\n')) return false;
  if (isNoteBlock(block)) return false;
  if (/[。！？.!?;；:：]$/.test(block)) return false;
  if (MAJOR_NUMBERED_HEADING.test(block) && block.length <= 72) return true;
  if (/[。！？；;，,]/.test(block)) return false;
  const hasCjk = /[\u4e00-\u9fff]/.test(block);
  return hasCjk ? block.length <= 24 : block.length <= 56;
}

type Block =
  | { kind: 'heading'; text: string }
  | { kind: 'note'; text: string }
  | { kind: 'list'; text: string; items: string[] }
  | { kind: 'para'; text: string };

interface ContentGroup {
  heading?: string;
  body: Block[];
  isBanner: boolean;
}

function classify(text: string): Block[] {
  return text
    .split(/\n\n+/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b): Block => {
      if (b.includes('\n• ')) {
        const lines = b.split('\n');
        return {
          kind: 'list',
          text: lines[0],
          items: lines.slice(1).map((l) => l.replace(/^•\s*/, '')),
        };
      }
      if (isNoteBlock(b)) return { kind: 'note', text: b };
      if (isHeading(b)) return { kind: 'heading', text: b };
      return { kind: 'para', text: b };
    });
}

function groupBlocks(blocks: Block[]): ContentGroup[] {
  const groups: ContentGroup[] = [];
  for (const b of blocks) {
    if (b.kind === 'heading') {
      groups.push({ heading: b.text, body: [], isBanner: false });
    } else if (groups.length === 0) {
      groups.push({ body: [b], isBanner: false });
    } else {
      groups[groups.length - 1].body.push(b);
    }
  }
  return groups.map((g) => ({
    ...g,
    isBanner: Boolean(g.heading && g.body.length === 0),
  }));
}

function renderBody(body: Block[], compact = false): ReactNode {
  return body.map((b, i) => {
    switch (b.kind) {
      case 'list':
        return (
          <div key={i} className="print-avoid-break">
            <p className="mb-2 text-[16px] font-medium leading-[1.7] text-[#0F1115]">{b.text}</p>
            <ul className="space-y-2">
              {b.items.map((it, j) => (
                <li
                  key={j}
                  className={`relative pl-4 text-[#27272A] ${
                    compact ? 'text-[15.5px] leading-[1.8]' : 'text-[16px] leading-[1.85]'
                  }`}
                >
                  <span className="absolute left-0.5 top-[0.75rem] h-1 w-1 rounded-full bg-[#111113]" />
                  {it}
                </li>
              ))}
            </ul>
          </div>
        );
      case 'note':
        return (
          <p
            key={i}
            className="border-l-2 border-[#111113] bg-[#F7F7F8] px-4 py-3 text-[14.5px] leading-[1.78] text-[#27272A] print-avoid-break"
          >
            {b.text}
          </p>
        );
      default:
        return (
          <p
            key={i}
            className={`text-[#27272A] ${
              compact ? 'text-[15.5px] leading-[1.82]' : 'text-[16px] leading-[1.85]'
            }`}
          >
            {b.text}
          </p>
        );
    }
  });
}

type Segment =
  | { kind: 'prose'; body: Block[] }
  | { kind: 'banner'; heading: string }
  | { kind: 'cards'; items: Array<{ heading: string; body: Block[] }> };

function segmentGroups(groups: ContentGroup[]): Segment[] {
  const segments: Segment[] = [];
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i];
    if (!g.heading) {
      segments.push({ kind: 'prose', body: g.body });
    } else if (g.isBanner) {
      const next = groups[i + 1];
      const isOrphanEmptySub =
        !MAJOR_NUMBERED_HEADING.test(g.heading) && (!next || next.isBanner);
      if (isOrphanEmptySub) continue;
      segments.push({ kind: 'banner', heading: g.heading });
    } else {
      const prev = segments[segments.length - 1];
      if (prev && prev.kind === 'cards') {
        prev.items.push({ heading: g.heading, body: g.body });
      } else {
        segments.push({
          kind: 'cards',
          items: [{ heading: g.heading, body: g.body }],
        });
      }
    }
  }
  return segments;
}

function StructuredSectionBody({
  text,
}: {
  text: string;
  section: 'etiology' | 'symptoms' | 'diagnosis' | 'prevention';
}) {
  const segments = segmentGroups(groupBlocks(classify(text)));

  return (
    <div className="space-y-6">
      {segments.map((seg, sIdx) => {
        if (seg.kind === 'prose') {
          return (
            <div key={sIdx} className="max-w-[66ch] space-y-3.5">
              {renderBody(seg.body, false)}
            </div>
          );
        }

        if (seg.kind === 'banner') {
          return (
            <div
              key={sIdx}
              className="print-keep-with-next border-b border-black/[0.08] pb-2 pt-2 first:pt-0"
            >
              <h4 className="text-[17px] font-semibold text-[#0F1115]">
                {seg.heading}
              </h4>
            </div>
          );
        }

        return (
          <div key={sIdx} className="grid grid-cols-1 gap-x-9 gap-y-7 md:grid-cols-2">
            {seg.items.map((item, cIdx) => {
              const numLabel = String(cIdx + 1).padStart(2, '0');
              const cleanHeading = stripLeadingNumber(item.heading) || item.heading;
              return (
                <div
                  key={cIdx}
                  className="group print-avoid-break border-t border-black/[0.08] pt-4 transition-colors duration-200 hover:border-[#0F1115]"
                >
                  <div className="mb-2.5 flex items-baseline gap-2.5">
                    <span className="font-mono text-[12.5px] font-medium text-[#9CA3AF] tabular-nums transition-all duration-200 group-hover:-translate-y-0.5 group-hover:text-[#111113]">
                      {numLabel}
                    </span>
                    <h4 className="text-[16px] font-semibold leading-[1.4] text-[#0F1115] sm:text-[17px]">
                      {cleanHeading}
                    </h4>
                  </div>
                  <div className="max-w-[66ch] space-y-2.5">{renderBody(item.body, true)}</div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export function FormattedProse({
  text,
}: {
  text: string;
  variant?: 'paper' | 'dark';
}) {
  const groups = groupBlocks(classify(text));
  return (
    <div className="max-w-[66ch] space-y-4 text-[16px]">
      {groups.map((g, i) => (
        <div key={i} className="print-keep-with-next">
          {g.heading && (
            <h4 className="print-keep-with-next mb-2 text-[16.5px] font-semibold leading-[1.45] text-[#0F1115]">
              {g.heading}
            </h4>
          )}
          <div className="space-y-3">{renderBody(g.body, false)}</div>
        </div>
      ))}
    </div>
  );
}

export function ReferenceList({
  references,
}: {
  references: string[];
  variant?: 'paper' | 'dark';
}) {
  return (
    <ol className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
      {references.map((ref, idx) => (
        <li
          key={idx}
          className="flex items-start gap-3 py-3.5 text-[15px] leading-[1.8] text-[#52525B] print-avoid-break"
        >
          <span className="mt-1 shrink-0 font-mono text-[12px] font-medium text-[#9CA3AF] tabular-nums">
            [{String(idx + 1).padStart(2, '0')}]
          </span>
          <span className="min-w-0 flex-1 break-words">{stripLeadingNumber(ref)}</span>
        </li>
      ))}
    </ol>
  );
}

const EDITORIAL_SECTIONS: {
  key: EditorialSectionKey;
  num: string;
  Icon: typeof Dna;
}[] = [
  { key: 'etiology', num: '01', Icon: Dna },
  { key: 'symptoms', num: '02', Icon: Activity },
  { key: 'diagnosis', num: '03', Icon: Stethoscope },
  { key: 'prevention', num: '04', Icon: ShieldCheck },
  { key: 'scientific_basis', num: '05', Icon: Microscope },
  { key: 'references', num: '06', Icon: BookOpen },
  { key: 'limitations', num: '07', Icon: AlertCircle },
];

function SectionBody({
  cancer,
  section,
  lang,
}: {
  cancer: CancerEntry;
  section: EditorialSectionKey;
  lang: LocaleCode;
}) {
  // Citations stay in their published form; the prose around them is localized.
  if (section === 'references') {
    return <ReferenceList references={getEnglishReferences(cancer)} />;
  }

  const monograph = getLocalizedMonograph(cancer, lang);

  if (section === 'limitations') {
    const items = getLocalizedLimitations(lang) ?? cancer.limitations;
    return (
      <ol className="divide-y divide-black/[0.08] border-y border-black/[0.08] text-[15px] leading-[1.8] text-[#27272A]">
        {items.map((lim, idx) => (
          <li key={idx} className="flex gap-3 py-3.5 print-avoid-break">
            <span className="mt-1 w-6 shrink-0 text-right font-mono text-xs font-medium text-[#9CA3AF] tabular-nums">
              {String(idx + 1).padStart(2, '0')}
            </span>
            <span className="max-w-[66ch]">{stripLeadingNumber(lim)}</span>
          </li>
        ))}
      </ol>
    );
  }
  if (section === 'scientific_basis') {
    const raw = monograph?.scientific_basis ?? cancer.scientific_basis;
    const text = cancer.id === 'lung_cancer' ? raw.replace(/12q12\.2/g, '22q12.2') : raw;
    return (
      <div className="border-l-2 border-[#111113] pl-5">
        <FormattedProse text={text} />
      </div>
    );
  }
  return (
    <StructuredSectionBody text={monograph?.[section] ?? cancer[section]} section={section} />
  );
}

export function CancerKnowledgeCard({
  cancer,
  ui,
  lang = 'zh',
  showOverview = true,
  idPrefix = 'sec',
  kb,
  activeRsid,
  onSelectRsid,
}: CancerKnowledgeCardProps) {
  const [activeKey, setActiveKey] = useState<EditorialSectionKey>('etiology');
  const hasLocalizedBody =
    lang === 'zh' || lang === 'en' || getLocalizedMonograph(cancer, lang) !== null;

  useEffect(() => {
    setActiveKey('etiology');
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          const key = visible[0].target.getAttribute('data-section-key') as EditorialSectionKey | null;
          if (key) setActiveKey(key);
        }
      },
      { rootMargin: '-128px 0px -55% 0px' }
    );
    EDITORIAL_SECTIONS.forEach(({ key }) => {
      const el = document.getElementById(`${idPrefix}-${cancer.id}-${key}`);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [cancer.id, idPrefix]);

  const jumpTo = (key: EditorialSectionKey) => {
    setActiveKey(key);
    document
      .getElementById(`${idPrefix}-${cancer.id}-${key}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="pt-8">
      <nav
        aria-label={ui.tocTitle}
        className="no-print no-scrollbar mb-6 flex items-center gap-4 overflow-x-auto border-b border-black/[0.08] pb-3 lg:hidden"
      >
        {EDITORIAL_SECTIONS.map(({ key, num }) => {
          const active = activeKey === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => jumpTo(key)}
              className={`inline-flex shrink-0 items-baseline gap-1.5 whitespace-nowrap text-xs transition-colors ${
                active ? 'font-semibold text-[#0F1115]' : 'text-[#6B7280] hover:text-[#0F1115]'
              }`}
            >
              <span className="font-mono text-[12px] tabular-nums">{num}</span>
              <span>{ui.sections[key]}</span>
            </button>
          );
        })}
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-12">
        <aside className="no-print hidden lg:block">
          <div className="sticky top-32 space-y-6">
            <nav aria-label={ui.tocTitle} className="border-r border-black/[0.08] pr-4">
              <div className="mb-3 font-mono text-[12px] uppercase tracking-[0.08em] text-[#71717A]">
                {ui.tocTitle}
              </div>
              <ul className="space-y-0.5">
                {EDITORIAL_SECTIONS.map(({ key, num, Icon }) => {
                  const active = activeKey === key;
                  return (
                    <li key={key}>
                      <button
                        type="button"
                        onClick={() => jumpTo(key)}
                        className={`relative flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left text-[14px] transition-colors ${
                          active
                            ? 'font-semibold text-[#0F1115]'
                            : 'text-[#6B7280] hover:bg-[#F7F7F8]/70 hover:text-[#0F1115]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="outline-pill"
                            transition={{ duration: 0.22, ease: EASINGS.smoothOut }}
                            className="outline-pill-glass absolute inset-0 rounded-[8px]"
                          />
                        )}
                        <span
                          className={`relative z-10 font-mono text-[12px] tabular-nums ${
                            active ? 'font-semibold text-[#111113]' : 'text-[#71717A]'
                          }`}
                        >
                          {num}
                        </span>
                        <Icon
                          className={`relative z-10 h-3.5 w-3.5 shrink-0 ${
                            active ? 'text-[#0F1115]' : 'text-[#71717A]'
                          }`}
                          strokeWidth={1.65}
                        />
                        <span className="relative z-10 min-w-0 flex-1 truncate">
                          <BilingualText
                            primary={ui.sections[key]}
                            en={UI_TEXT.en.sections[key]}
                            locale={lang}
                            enClassName="block text-[12px] font-normal text-[#71717A] tracking-wide"
                          />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {kb && onSelectRsid && cancer.rsids.length > 0 && (
              <div className="pr-2">
                <div className="mb-2 flex items-center justify-between gap-2 border-b border-black/[0.08] pb-2">
                  <span className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-[#9CA3AF]">
                    {ui.panelLociSidebarTitle}
                  </span>
                  <span className="font-mono text-[12px] font-semibold text-[#0F1115] tabular-nums">
                    {cancer.rsids.length}
                  </span>
                </div>
                <ul className="no-scrollbar max-h-[260px] space-y-0.5 overflow-y-auto">
                  {cancer.rsids.map((id) => {
                    const entry = kb.loci[id];
                    const assoc =
                      entry?.associations.find((a) => a.cancerId === cancer.id) ??
                      entry?.associations[0];
                    const isActive = activeRsid === id;
                    return (
                      <li key={id}>
                        <button
                          type="button"
                          onClick={() => onSelectRsid(id)}
                          className={`flex w-full items-center justify-between gap-2 rounded-[7px] px-2.5 py-2 text-left transition-colors ${
                            isActive
                              ? 'bg-[#111113] font-semibold text-white'
                              : 'text-[#374151] hover:bg-[#F7F7F8]'
                          }`}
                        >
                          <span className="font-mono text-[13.5px] tabular-nums">{id}</span>
                          {assoc && (
                            <span
                              className={`truncate font-mono text-[12.5px] ${
                                isActive ? 'text-white/75' : 'text-[#9CA3AF]'
                              }`}
                            >
                              {assoc.gene}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </aside>

        <div className="min-w-0">
          {ui.englishFallbackNotice && !hasLocalizedBody && (
            <p className="no-print mb-6 border-l-2 border-[#111113]/45 bg-[#F7F7F8] px-3.5 py-2 text-[12.5px] leading-[1.6] text-[#6B7280]">
              {ui.englishFallbackNotice}
            </p>
          )}
          {showOverview && cancer.overview && (
            <section
              aria-label={ui.sections.overview}
              className="print-overview-card mb-9 border-l-2 border-[#111113] pl-5"
            >
              <p className="max-w-[66ch] text-[16px] leading-[1.85] text-[#27272A]">
                {getLocalizedCancerSummary(cancer, lang)}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[12px] text-[#6B7280] tabular-nums">
                <span>{ui.lociCountLabel(cancer.rsids.length)}</span>
                <span>·</span>
                <span>{ui.referencesCountLabel(cancer.references.length)}</span>
                <span>·</span>
                <span>{formatSexLabel(cancer.applicableSex, ui)}</span>
              </div>
            </section>
          )}

          <div className="divide-y divide-black/[0.08]">
            {EDITORIAL_SECTIONS.map(({ key, num, Icon }, idx) => {
              const countMeta =
                key === 'references'
                  ? ui.referencesCountLabel(cancer.references.length)
                  : key === 'limitations'
                    ? ui.itemsCountLabel(cancer.limitations.length)
                    : null;

              return (
                <section
                  key={key}
                  id={`${idPrefix}-${cancer.id}-${key}`}
                  data-section-key={key}
                  className={`scroll-mt-32 ${idx === 0 ? 'pb-11' : 'py-11 last:pb-0'}`}
                >
                  <div className="print-keep-with-next mb-6 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif-editorial flex items-baseline gap-3 text-[26px] font-semibold leading-[1.25] tracking-[-0.02em] text-[#0F1115] sm:text-[28px]">
                      <span className="font-mono text-[14px] font-medium text-[#9CA3AF] tabular-nums">
                        {num}
                      </span>
                      <Icon className="h-[18px] w-[18px] self-center text-[#0F1115]" strokeWidth={1.65} />
                      <BilingualText
                        primary={ui.sections[key]}
                        en={UI_TEXT.en.sections[key]}
                        locale={lang}
                        enClassName="ml-2 font-sans text-[13px] font-normal text-[#9CA3AF] tracking-wide"
                      />
                    </h3>
                    {countMeta && (
                      <span className="font-mono text-[12px] text-[#9CA3AF] tabular-nums">
                        {countMeta}
                      </span>
                    )}
                  </div>
                  <SectionBody cancer={cancer} section={key} lang={lang} />
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
