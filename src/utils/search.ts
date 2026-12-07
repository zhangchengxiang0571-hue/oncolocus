import type { UIStrings } from '../i18n/ui';
import { getLocalizedCancerName, type LocaleCode } from '../i18n/locales';
import type {
  KnowledgeBase,
  LocusEntry,
  MultiRsidCancerGroup,
  SearchResult,
  SearchSuggestion,
} from '../types/knowledge';

const RSID_TOKEN = /^rs\d+$/i;

/** Lowercases, trims, and removes internal whitespace — so "Lung  Cancer" and "lung cancer" match alike. */
export function normalizeQuery(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, '');
}

/**
 * Extracts a deduplicated list of rsIDs when the user pastes or types multiple tokens
 * separated by commas, Chinese commas, semicolons, spaces, tabs, or newlines.
 * Returns null if the query is a single term rather than a multi-rsID batch.
 */
export function extractMultiRsids(raw: string): string[] | null {
  const tokens = raw
    .split(/[\s,，;；|、]+/)
    .map((t) => t.trim().replace(/^['"`]|['"`]$/g, ''))
    .filter(Boolean);

  if (tokens.length < 2) return null;

  const rsidTokens = tokens.filter((t) => RSID_TOKEN.test(t));
  const hasExplicitSeparator = /[,，;；\n\t|、]/.test(raw);
  if (rsidTokens.length < 2 && !(rsidTokens.length >= 1 && hasExplicitSeparator)) {
    return null;
  }

  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const tok of tokens) {
    if (!RSID_TOKEN.test(tok)) continue;
    const lower = tok.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      ordered.push(lower);
    }
  }
  return ordered.length >= 2 ? ordered : null;
}

/** Splits `text` into segments so the caller can bold the parts matching `query`. */
export function highlightSegments(
  text: string,
  query: string
): Array<{ text: string; match: boolean }> {
  const q = query.trim().toLowerCase();
  const segments: Array<{ text: string; match: boolean }> = [];
  if (!q) {
    segments.push({ text, match: false });
    return segments;
  }
  const lowerText = text.toLowerCase();
  let i = 0;
  while (i < text.length) {
    let runEnd = i;
    while (runEnd < text.length && lowerText.startsWith(q, runEnd)) {
      runEnd += q.length;
    }
    if (runEnd > i) {
      segments.push({ text: text.slice(i, runEnd), match: true });
      i = runEnd;
    } else {
      let j = i + 1;
      while (j < text.length && !lowerText.startsWith(q, j)) j++;
      segments.push({ text: text.slice(i, j), match: false });
      i = j;
    }
  }
  return segments;
}

function cancerHaystack(name: string, nameZh: string, nameEn: string, id: string): string {
  return `${normalizeQuery(name)} ${normalizeQuery(nameZh)} ${normalizeQuery(nameEn)} ${normalizeQuery(id)}`;
}

/** The cancer names shown in a suggestion, in the UI language. */
function localizedCancerNames(kb: KnowledgeBase, cancerIds: string[], lang: LocaleCode): string {
  return cancerIds
    .map((cid) => {
      const cancer = kb.cancers[cid];
      return cancer ? getLocalizedCancerName(cancer, lang) : cid;
    })
    .join(' / ');
}

export function getAutocompleteSuggestions(
  kb: KnowledgeBase,
  rawQuery: string,
  ui: UIStrings,
  limit = 10,
  lang: LocaleCode = 'zh'
): SearchSuggestion[] {
  // Multi-rsID paste shouldn't show a single-item dropdown over the chips.
  if (extractMultiRsids(rawQuery)) return [];

  const q = normalizeQuery(rawQuery);
  if (!q) return [];

  const rsidMatches: SearchSuggestion[] = [];
  const geneMatches: SearchSuggestion[] = [];
  const cancerMatches: SearchSuggestion[] = [];

  // 1. Match rsIDs (exact prefix first, then substring)
  const lociEntries = Object.values(kb.loci);
  lociEntries.sort((a, b) => {
    const al = a.rsid.toLowerCase();
    const bl = b.rsid.toLowerCase();
    const aStarts = al.startsWith(q) ? 0 : 1;
    const bStarts = bl.startsWith(q) ? 0 : 1;
    if (aStarts !== bStarts) return aStarts - bStarts;
    return al.localeCompare(bl);
  });

  for (const locus of lociEntries) {
    if (locus.rsid.toLowerCase().includes(q)) {
      const genesText = locus.genes.join(', ');
      const cancerText = localizedCancerNames(
        kb,
        locus.associations.map((a) => a.cancerId),
        lang
      );
      rsidMatches.push({
        kind: 'rsid',
        value: locus.rsid,
        label: locus.rsid,
        subtitle: `${genesText} · ${cancerText}`,
      });
      if (rsidMatches.length >= limit) break;
    }
  }

  // 2. Match genes
  const geneEntries = Object.values(kb.genes);
  geneEntries.sort((a, b) => {
    const al = a.gene.toLowerCase();
    const bl = b.gene.toLowerCase();
    const aStarts = al.startsWith(q) ? 0 : 1;
    const bStarts = bl.startsWith(q) ? 0 : 1;
    if (aStarts !== bStarts) return aStarts - bStarts;
    return al.localeCompare(bl);
  });

  for (const gene of geneEntries) {
    if (gene.gene.toLowerCase().includes(q)) {
      const cNames = localizedCancerNames(kb, gene.cancerIds, lang);
      geneMatches.push({
        kind: 'gene',
        value: gene.gene,
        label: gene.gene,
        subtitle: `${ui.lociCountLabel(gene.rsids.length)} · ${cNames}`,
      });
      if (geneMatches.length >= 6) break;
    }
  }

  // 3. Match cancers (every localized name works, whatever the UI language)
  for (const cancer of Object.values(kb.cancers)) {
    const localized = getLocalizedCancerName(cancer, lang);
    const matchName = cancerHaystack(
      `${cancer.name} ${localized}`,
      cancer.nameZh,
      cancer.nameEn,
      cancer.id
    ).includes(q);
    if (matchName) {
      // English stays only as a secondary annotation, and never in English mode.
      const secondary = lang === 'en' ? '' : cancer.nameEn;
      cancerMatches.push({
        kind: 'cancer',
        value: cancer.name,
        label: localized,
        subtitle: [secondary, ui.lociCountLabel(cancer.rsids.length)].filter(Boolean).join(' · '),
      });
    }
  }

  const combined = q.startsWith('rs')
    ? [...rsidMatches, ...geneMatches, ...cancerMatches]
    : [...cancerMatches, ...geneMatches, ...rsidMatches];

  return combined.slice(0, limit);
}

export function executeSearch(
  kb: KnowledgeBase,
  rawQuery: string,
  ui: UIStrings,
  lang: LocaleCode = 'zh'
): SearchResult {
  const q = rawQuery.trim();

  // 0. Multi-rsID batch paste lookup
  const multiRsids = extractMultiRsids(q);
  if (multiRsids) {
    const matchedLoci: LocusEntry[] = [];
    const unmatchedRsids: string[] = [];
    const byCancer = new Map<string, MultiRsidCancerGroup['items']>();

    for (const id of multiRsids) {
      const locus = kb.loci[id];
      if (!locus) {
        unmatchedRsids.push(id);
        continue;
      }
      matchedLoci.push(locus);
      for (const assoc of locus.associations) {
        const list = byCancer.get(assoc.cancerId) ?? [];
        if (!list.some((it) => it.rsid.toLowerCase() === locus.rsid.toLowerCase())) {
          list.push({
            rsid: locus.rsid,
            gene: assoc.gene,
            referenceGenotype: assoc.referenceGenotype,
            sourceLocation: assoc.sourceLocation,
            totalCancers: locus.associations.length,
          });
        }
        byCancer.set(assoc.cancerId, list);
      }
    }

    const cancerGroups: MultiRsidCancerGroup[] = [];
    for (const cid of Object.keys(kb.cancers)) {
      const items = byCancer.get(cid);
      if (items && items.length > 0) {
        cancerGroups.push({ cancer: kb.cancers[cid], items });
      }
    }

    return {
      kind: 'multi_rsid',
      query: q,
      requestedRsids: multiRsids,
      matchedLoci,
      unmatchedRsids,
      cancerGroups,
    };
  }

  const ql = normalizeQuery(q);

  if (!ql) {
    return {
      kind: 'not_found',
      query: q,
      suggestions: getDefaultSuggestions(kb, ui, lang),
    };
  }

  // 1. Exact rsID match
  if (kb.loci[ql]) {
    return { kind: 'rsid', query: q, locus: kb.loci[ql] };
  }

  // 2. Exact gene match
  if (kb.genes[ql]) {
    const gene = kb.genes[ql];
    const loci = gene.rsids.map((r) => kb.loci[r.toLowerCase()]).filter(Boolean);
    const cancers = gene.cancerIds.map((cid) => kb.cancers[cid]).filter(Boolean);
    return { kind: 'gene', query: q, gene, loci, cancers };
  }

  // 3. Exact cancer match (either language or id)
  const exactCancer = Object.values(kb.cancers).find(
    (c) =>
      normalizeQuery(c.name) === ql ||
      normalizeQuery(c.nameZh) === ql ||
      normalizeQuery(c.nameEn) === ql ||
      c.id === ql
  );
  if (exactCancer) {
    const loci = exactCancer.rsids.map((r) => kb.loci[r.toLowerCase()]).filter(Boolean);
    return { kind: 'cancer', query: q, cancer: exactCancer, loci };
  }

  // 4. Unambiguous partial name match (either language)
  const cancerPartial = Object.values(kb.cancers).filter((c) =>
    [c.name, c.nameZh, c.nameEn].some((n) => normalizeQuery(n).includes(ql))
  );
  if (cancerPartial.length === 1) {
    const cancer = cancerPartial[0];
    const loci = cancer.rsids.map((r) => kb.loci[r.toLowerCase()]).filter(Boolean);
    return { kind: 'cancer', query: q, cancer, loci };
  }

  const suggestions = getAutocompleteSuggestions(kb, q, ui, 6, lang);
  if (suggestions.length === 1) {
    const only = suggestions[0];
    if (only.kind === 'rsid' && kb.loci[only.value.toLowerCase()]) {
      return { kind: 'rsid', query: q, locus: kb.loci[only.value.toLowerCase()] };
    }
    if (only.kind === 'gene' && kb.genes[only.value.toLowerCase()]) {
      const gene = kb.genes[only.value.toLowerCase()];
      return {
        kind: 'gene',
        query: q,
        gene,
        loci: gene.rsids.map((r) => kb.loci[r.toLowerCase()]).filter(Boolean),
        cancers: gene.cancerIds.map((cid) => kb.cancers[cid]).filter(Boolean),
      };
    }
  }

  return {
    kind: 'not_found',
    query: q,
    suggestions: suggestions.length > 0 ? suggestions : getDefaultSuggestions(kb, ui, lang),
  };
}

function getDefaultSuggestions(
  kb: KnowledgeBase,
  ui: UIStrings,
  lang: LocaleCode
): SearchSuggestion[] {
  const examples = ['rs372883', 'rs78378222', 'TP63', kb.cancers.lung_cancer.name];
  const out: SearchSuggestion[] = [];
  for (const ex of examples) {
    const s = getAutocompleteSuggestions(kb, ex, ui, 1, lang);
    if (s[0]) out.push(s[0]);
  }
  return out;
}
