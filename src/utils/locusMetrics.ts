import type { LocusEntry } from '../types/knowledge';
import type { LocaleCode } from '../i18n/locales';
import gwasCatalogVerifiedRaw from '../data/gwas_catalog_verified.json';

export const REFERENCE_GENOME_BUILD = 'GRCh38 / hg38';

export interface GwasEvidence {
  /** Risk / effect allele reported in the cited study */
  effectAllele: string;
  /** Reference / non-effect allele */
  nonEffectAllele: string;
  /** Per-allele or allelic odds ratio (OR < 1 denotes protective effect) */
  effectOr: number;
  /** 95% confidence interval when reported in the primary source */
  ci95: string;
  /** Reported statistical significance */
  pValue: string;
  /** Study population / ancestry cohort */
  ancestry: string;
  /** Peer-reviewed primary citation identifier (PMID / PMC / DOI) */
  citation: string;
  /** Scope note when the cited estimate is pan-cancer or subgroup-specific */
  scopeNote?: string;
}

export interface LocusVisualMeta {
  genomeBuild: typeof REFERENCE_GENOME_BUILD;
  chromosome: string;
  cytoband: string;
  centromerePos: number; // 0..1 along chromosome length
  armPosition: number;   // 0..1 along chromosome length
  effectOr: number;      // 1.0 when evidence is null; exact peer-reviewed OR otherwise
  mafLabel: string;      // Reference allele frequency label (or '—')
  /** True when cytogenetic band is verified against GRCh38 */
  hasVerifiedCytoband: boolean;
  /** Peer-reviewed cancer-specific GWAS evidence, or null if not yet curated for this cancer */
  evidence: GwasEvidence | null;
  /** Legacy flag: true when neither GRCh38 band nor GWAS evidence is verified */
  isEstimated: boolean;
}

export const FEATURED_CORE_RSIDS = [
  'rs78378222',
  'rs10069690',
  'rs10936599',
  'rs1805007',
  'rs4488809',
  'rs36600',
  'rs17728461',
  'rs753955',
  'rs372883',
  'rs2274223',
] as const;

interface CuratedLocusRecord {
  chromosome: string;
  cytoband: string;
  centromerePos: number;
  armPosition: number;
  mafLabel?: string;
  /** Cancer-specific peer-reviewed GWAS statistics keyed by cancerId */
  perCancer?: Record<string, GwasEvidence>;
}

/**
 * Offline-verified Ensembl GRCh38 + NHGRI-EBI GWAS Catalog dataset, generated once
 * at build time by scripts/sync_gwas_catalog.mjs. This is a strict fallback: it is
 * read only when CURATED_LOCUS_META does not already cover a locus or cancer.
 * Cast through unknown so the JSON's literal types do not fight GwasEvidence.
 */
const GWAS_CATALOG_VERIFIED = gwasCatalogVerifiedRaw as unknown as Record<
  string,
  CuratedLocusRecord
>;

/**
 * GRCh38 cytogenetic positions and peer-reviewed cancer-specific GWAS evidence.
 * Every OR, 95% CI, P-value, ancestry, and citation below is strictly verified
 * against PubMed / PMC / peer-reviewed meta-analyses. Unverified fields are
 * intentionally omitted rather than estimated.
 */
const CURATED_LOCUS_META: Record<string, CuratedLocusRecord> = {
  rs78378222: {
    chromosome: '17',
    cytoband: '17p13.1',
    centromerePos: 0.31,
    armPosition: 0.10,
    perCancer: {
      glioma: {
        effectAllele: 'C',
        nonEffectAllele: 'A',
        effectOr: 3.14,
        ci95: '—',
        pValue: '6.48 × 10⁻¹¹',
        ancestry: 'European',
        citation: 'PMID: 25907361',
        scopeNote: 'Per-allele (plus strand A>C; TP53 3′-UTR)',
      },
      // Note: Dedicated melanoma studies (Stacey et al. 2011; Guan et al. 2013 PMID: 23742673)
      // found no significant association for rs78378222 with melanoma (P = 0.68); pan-cancer OR omitted.
    },
  },
  rs10069690: {
    chromosome: '5',
    cytoband: '5p15.33',
    centromerePos: 0.27,
    armPosition: 0.05,
    // Meta-analysis PMID: 31454181 reports pan-cancer OR = 1.09 (1.06–1.12),
    // while glioma/leukemia subgroups were non-significant; cancer-specific OR omitted.
  },
  rs10936599: {
    chromosome: '3',
    cytoband: '3q26.2',
    centromerePos: 0.46,
    armPosition: 0.84,
  },
  rs1805007: {
    chromosome: '16',
    cytoband: '16q24.3',
    centromerePos: 0.39,
    armPosition: 0.93,
    perCancer: {
      basal_cell_carcinoma: {
        effectAllele: 'T',
        nonEffectAllele: 'C',
        effectOr: 1.55,
        ci95: '1.45–1.66',
        pValue: '4.3 × 10⁻¹⁷',
        ancestry: 'European',
        citation: 'PMID: 21700618',
        scopeNote: 'MC1R p.Arg151Cys',
      },
    },
  },
  rs4488809: {
    chromosome: '3',
    cytoband: '3q28',
    centromerePos: 0.46,
    armPosition: 0.92,
    perCancer: {
      lung_cancer: {
        effectAllele: 'G',
        nonEffectAllele: 'A',
        effectOr: 1.22,
        ci95: '1.17–1.27',
        pValue: '< 1 × 10⁻⁵',
        ancestry: 'East Asian (Meta-analysis)',
        citation: 'PMID: 24466311',
        scopeNote: 'Per-allele (lung adenocarcinoma enriched; DOI: 10.1371/journal.pone.0087004)',
      },
    },
  },
  rs36600: {
    chromosome: '22',
    cytoband: '22q12.2',
    centromerePos: 0.28,
    armPosition: 0.61,
    perCancer: {
      lung_cancer: {
        effectAllele: 'T',
        nonEffectAllele: 'C',
        effectOr: 1.29,
        ci95: '1.20–1.38',
        pValue: '6.20 × 10⁻¹³',
        ancestry: 'East Asian (Chinese)',
        citation: 'PMID: 21725308',
        scopeNote: 'Han Chinese GWAS (8,644 cases / 9,486 controls; GRCh38 + strand C>T)',
      },
    },
  },
  rs17728461: {
    chromosome: '22',
    cytoband: '22q12.2',
    centromerePos: 0.28,
    armPosition: 0.58,
    perCancer: {
      lung_cancer: {
        effectAllele: 'G',
        nonEffectAllele: 'C',
        effectOr: 1.20,
        ci95: '1.14–1.27',
        pValue: '1.10 × 10⁻¹¹',
        ancestry: 'East Asian (Chinese)',
        citation: 'PMID: 21725308',
        scopeNote: 'Han Chinese GWAS (8,644 cases / 9,486 controls; HORMAD2-LIF, palindromic C>G)',
      },
    },
  },
  rs753955: {
    chromosome: '13',
    cytoband: '13q12.12',
    centromerePos: 0.18,
    armPosition: 0.27,
    perCancer: {
      lung_cancer: {
        effectAllele: 'G',
        nonEffectAllele: 'A',
        effectOr: 1.18,
        ci95: '1.13–1.24',
        pValue: '1.50 × 10⁻¹²',
        ancestry: 'East Asian (Chinese)',
        citation: 'PMID: 21725308',
        scopeNote: 'Han Chinese GWAS (8,644 cases / 9,486 controls; MIPEP-TNFRSF19)',
      },
    },
  },
  rs372883: {
    chromosome: '21',
    cytoband: '21q21.3',
    centromerePos: 0.26,
    armPosition: 0.55,
    perCancer: {
      pancreatic_cancer: {
        effectAllele: 'C',
        nonEffectAllele: 'T',
        effectOr: 0.79,
        ci95: '0.75–0.84',
        pValue: '2.24 × 10⁻¹³',
        ancestry: 'East Asian (Chinese)',
        citation: 'PMID: 22158540',
        scopeNote: 'Chinese GWAS combined (BACH1 3′-UTR protective C allele)',
      },
    },
  },
  rs2274223: {
    chromosome: '10',
    cytoband: '10q23.33',
    centromerePos: 0.29,
    armPosition: 0.72,
    perCancer: {
      gastric_cancer: {
        effectAllele: 'G',
        nonEffectAllele: 'A',
        effectOr: 1.31,
        ci95: '1.19–1.43',
        pValue: '8.40 × 10⁻⁹',
        ancestry: 'East Asian (Chinese)',
        citation: 'PMID: 20729852',
        scopeNote: 'Chinese GWAS (2,240 gastric cancer cases / 3,302 controls; cardia OR 1.57)',
      },
    },
  },
  rs798766: {
    chromosome: '4',
    cytoband: '4p16.3',
    centromerePos: 0.26,
    armPosition: 0.06,
    perCancer: {
      bladder_cancer: {
        effectAllele: 'T',
        nonEffectAllele: 'C',
        effectOr: 1.27,
        ci95: '1.20–1.33',
        pValue: '< 0.001',
        ancestry: 'Multi-ethnic (Asian OR 1.33)',
        citation: 'PMID: 28655970',
        scopeNote: 'Allelic T vs. C',
      },
    },
  },
  rs6983267: {
    chromosome: '8',
    cytoband: '8q24.21',
    centromerePos: 0.31,
    armPosition: 0.87,
    perCancer: {
      colorectal_cancer: {
        effectAllele: 'G',
        nonEffectAllele: 'T',
        effectOr: 1.18,
        ci95: '1.16–1.21',
        pValue: '< 1 × 10⁻⁵',
        ancestry: 'Multi-ethnic (East Asian & European)',
        citation: 'PMID: 24375194',
        scopeNote: 'Meta-analysis (31 studies)',
      },
    },
  },
  rs7501939: {
    chromosome: '17',
    cytoband: '17q12',
    centromerePos: 0.31,
    armPosition: 0.52,
    perCancer: {
      testicular_cancer: {
        effectAllele: 'C',
        nonEffectAllele: 'T',
        effectOr: 1.26,
        ci95: '1.21–1.30',
        pValue: '1.5 × 10⁻²⁰',
        ancestry: 'European',
        citation: 'PMID: 28604728',
        scopeNote: 'TGCT GWAS meta-analysis (HNF1B locus; risk allele C vs. T)',
      },
    },
  },
  rs7193144:  { chromosome: '16', cytoband: '16q12.2',  centromerePos: 0.39, armPosition: 0.59 },
  rs10941679: { chromosome: '5',  cytoband: '5p12',     centromerePos: 0.27, armPosition: 0.23 },
  rs11249433: { chromosome: '1',  cytoband: '1p11.2',   centromerePos: 0.50, armPosition: 0.47 },
  rs1268974:  { chromosome: '10', cytoband: '10q22.3',  centromerePos: 0.29, armPosition: 0.61 },
  rs12241008: { chromosome: '10', cytoband: '10q25.2',  centromerePos: 0.29, armPosition: 0.81 },
  rs8022952:  { chromosome: '14', cytoband: '14q22.1',  centromerePos: 0.19, armPosition: 0.51 },
  rs2281135:  { chromosome: '22', cytoband: '22q13.31', centromerePos: 0.28, armPosition: 0.86 },
  rs17401966: {
    chromosome: '1',
    cytoband: '1p36.22',
    centromerePos: 0.50,
    armPosition: 0.08,
    perCancer: {
      liver_cancer: {
        effectAllele: 'G',
        nonEffectAllele: 'A',
        effectOr: 0.82,
        ci95: '0.72–0.93',
        pValue: '0.002',
        ancestry: 'East Asian (Chinese)',
        citation: 'PMID: 30947687',
        scopeNote: 'Protective G allele (HBV-related HCC)',
      },
    },
  },
  rs2596542: {
    chromosome: '6',
    cytoband: '6p21.33',
    centromerePos: 0.36,
    armPosition: 0.21,
    perCancer: {
      liver_cancer: {
        effectAllele: 'A',
        nonEffectAllele: 'G',
        effectOr: 1.39,
        ci95: '—',
        pValue: '4.21 × 10⁻¹³',
        ancestry: 'East Asian (Japanese)',
        citation: 'PMID: 21499248',
        scopeNote: 'HCV-induced HCC GWAS',
      },
    },
  },
  rs138213197: {
    chromosome: '17',
    cytoband: '17q21.32',
    centromerePos: 0.31,
    armPosition: 0.63,
    perCancer: {
      prostate_cancer: {
        effectAllele: 'T',
        nonEffectAllele: 'C',
        effectOr: 2.60,
        ci95: '1.94–3.52',
        pValue: '< 0.001',
        ancestry: 'Multi-ethnic (VA MVP Cohort)',
        citation: 'PMID: 40953603',
        scopeNote: 'HOXB13 p.Gly84Glu (VA MVP 592,158 men; 2025)',
      },
    },
  },
  rs11651052: { chromosome: '17', cytoband: '17q12',    centromerePos: 0.31, armPosition: 0.53 },
  rs10993994: {
    chromosome: '10',
    cytoband: '10q11.23',
    centromerePos: 0.29,
    armPosition: 0.38,
    perCancer: {
      prostate_cancer: {
        effectAllele: 'T',
        nonEffectAllele: 'C',
        effectOr: 1.27,
        ci95: '1.14–1.41',
        pValue: '< 0.001',
        ancestry: 'Multi-ethnic (Meta-analysis)',
        citation: 'PMID: 28212531',
        scopeNote: 'MSMB promoter (CT+TT vs. CC; PMC5438667)',
      },
    },
  },
};

/**
 * Resolves a curated citation string (`PMID: ...`, `PMC...`, `DOI: ...`) into a
 * direct clickable PubMed / PMC / DOI URL. Returns null for non-identifier strings.
 */
export function getCitationUrl(citation: string | undefined): string | null {
  if (!citation) return null;
  const pmid = citation.match(/PMID:\s*(\d+)/i);
  if (pmid) return `https://pubmed.ncbi.nlm.nih.gov/${pmid[1]}/`;
  const pmc = citation.match(/\b(PMC\d+)\b/i);
  if (pmc) return `https://pmc.ncbi.nlm.nih.gov/articles/${pmc[1].toUpperCase()}/`;
  const doi = citation.match(/DOI:\s*(10\.[^\s;]+)/i);
  if (doi) return `https://doi.org/${doi[1]}`;
  return null;
}

const GWAS_SIG_LABELS: Record<LocaleCode, string> = {
  zh: '达全基因组显著性',
  'zh-TW': '達全基因組顯著性',
  en: 'GWAS-sig',
  ja: 'ゲノムワイド有意',
  ko: '전장유전체 유의',
  es: 'Sig. GWAS',
  fr: 'Sig. GWAS',
  de: 'GWAS-sig.',
  ru: 'GWAS-знач.',
  pt: 'Sig. GWAS',
};

/**
 * Formats a GWAS P-value string without producing `P=<` syntax errors.
 */
export function formatPValue(pValue: string, lang: LocaleCode = 'zh'): string {
  const trimmed = pValue.trim();
  if (!trimmed || trimmed === '—') return '—';
  if (/^[<>≤≥]/.test(trimmed)) return `P ${trimmed}`;
  if (trimmed === 'GWAS-sig') {
    return GWAS_SIG_LABELS[lang] ?? 'GWAS-sig';
  }
  return `P = ${trimmed}`;
}

const ANCESTRY_LOCALE_MAP: Record<string, Partial<Record<LocaleCode, string>>> = {
  European: {
    zh: '欧洲人群',
    'zh-TW': '歐洲族群',
    ja: '欧州系集団',
    ko: '유럽인 집단',
    es: 'Población europea',
    fr: 'Population européenne',
    de: 'Europäische Population',
    ru: 'Европейская популяция',
    pt: 'População europeia',
  },
  'East Asian (Chinese)': {
    zh: '东亚人群（中国队列）',
    'zh-TW': '東亞族群（華人佇列）',
    ja: '東アジア人（中国コホート）',
    ko: '동아시아인(중국 코호트)',
    es: 'Asia oriental (cohorte china)',
    fr: 'Asie de l’Est (cohorte chinoise)',
    de: 'Ostasiatisch (chinesische Kohorte)',
    ru: 'Восточноазиатская (китайская когорта)',
    pt: 'Leste Asiático (coorte chinesa)',
  },
  'East Asian (Japanese)': {
    zh: '东亚人群（日本队列）',
    'zh-TW': '東亞族群（日本佇列）',
    ja: '東アジア人（日本コホート）',
    ko: '동아시아인(일본 코호트)',
    es: 'Asia oriental (cohorte japonesa)',
    fr: 'Asie de l’Est (cohorte japonaise)',
    de: 'Ostasiatisch (japanische Kohorte)',
    ru: 'Восточноазиатская (японская когорта)',
    pt: 'Leste Asiático (coorte japonesa)',
  },
  'East Asian (Meta-analysis)': {
    zh: '东亚人群（Meta 分析）',
    'zh-TW': '東亞族群（統合分析）',
    ja: '東アジア人（メタ解析）',
    ko: '동아시아인(메타분석)',
    es: 'Asia oriental (metaanálisis)',
    fr: 'Asie de l’Est (méta-analyse)',
    de: 'Ostasiatisch (Meta-Analyse)',
    ru: 'Восточноазиатская (метаанализ)',
    pt: 'Leste Asiático (metanálise)',
  },
  'Multi-ethnic (Meta-analysis)': {
    zh: '多人群（Meta 分析）',
    'zh-TW': '多族群（統合分析）',
    ja: '多集団（メタ解析）',
    ko: '다인종(메타분석)',
    es: 'Multiétnica (metaanálisis)',
    fr: 'Multi-ethnique (méta-analyse)',
    de: 'Multiethnisch (Meta-Analyse)',
    ru: 'Мультиэтническая (метаанализ)',
    pt: 'Multiétnica (metanálise)',
  },
  'Multi-ethnic (East Asian & European)': {
    zh: '多人群（东亚与欧洲）',
    'zh-TW': '多族群（東亞與歐洲）',
    ja: '多集団（東アジア・欧州）',
    ko: '다인종(동아시아·유럽)',
    es: 'Multiétnica (Asia oriental y Europa)',
    fr: 'Multi-ethnique (Asie de l’Est & Europe)',
    de: 'Multiethnisch (Ostasiatisch & Europäisch)',
    ru: 'Мультиэтническая (Восточная Азия и Европа)',
    pt: 'Multiétnica (Leste Asiático e Europa)',
  },
  'Multi-ethnic (Asian OR 1.33)': {
    zh: '多人群（亚洲人群 OR 1.33）',
    'zh-TW': '多族群（亞洲族群 OR 1.33）',
    ja: '多集団（アジア人 OR 1.33）',
    ko: '다인종(아시아인 OR 1.33)',
    es: 'Multiétnica (asiática OR 1.33)',
    fr: 'Multi-ethnique (asiatique OR 1.33)',
    de: 'Multiethnisch (asiatisch OR 1,33)',
    ru: 'Мультиэтническая (азиатская OR 1.33)',
    pt: 'Multiétnica (asiática OR 1.33)',
  },
  'Multi-ethnic (VA MVP Cohort)': {
    zh: '多人群（VA MVP 队列）',
    'zh-TW': '多族群（VA MVP 佇列）',
    ja: '多集団（VA MVP コホート）',
    ko: '다인종(VA MVP 코호트)',
    es: 'Multiétnica (cohorte VA MVP)',
    fr: 'Multi-ethnique (cohorte VA MVP)',
    de: 'Multiethnisch (VA-MVP-Kohorte)',
    ru: 'Мультиэтническая (когорта VA MVP)',
    pt: 'Multiétnica (coorte VA MVP)',
  },
};

/**
 * Maps English GWAS ancestry labels to localized labels across supported locales,
 * falling back to the standard English label.
 */
export function formatAncestryLabel(ancestry: string, lang: LocaleCode): string {
  const mapped = ANCESTRY_LOCALE_MAP[ancestry]?.[lang];
  return mapped ?? ancestry;
}

const COMPLEMENT_BASE: Record<string, string> = {
  A: 'T',
  T: 'A',
  C: 'G',
  G: 'C',
};

/**
 * Detects palindromic SNP genotypes (A/T or C/G) whose strand orientation
 * cannot be inferred from allele letters alone during batch Excel matching.
 */
export function isPalindromicGenotype(genotype: string | undefined): boolean {
  if (!genotype) return false;
  const cleaned = genotype.replace(/[^ACGT]/gi, '').toUpperCase();
  return cleaned === 'AT' || cleaned === 'TA' || cleaned === 'CG' || cleaned === 'GC';
}

/**
 * Evaluates whether a sample genotype aligns with the expected forward (+) strand
 * alleles (from curated EA/NEA and/or panel reference genotype), is a palindromic
 * A/T or C/G variant, or matches only after Watson-Crick reverse-complementation.
 */
export function assessStrandAlignment(
  sampleGenotype: string | undefined,
  referenceGenotype: string | undefined,
  effectAllele?: string,
  nonEffectAllele?: string
): 'forward_match' | 'palindromic' | 'reverse_complement' | 'unverified' {
  if (!sampleGenotype || sampleGenotype === '—') return 'unverified';
  const sampleBases = sampleGenotype.replace(/[^ACGT]/gi, '').toUpperCase().split('');
  if (sampleBases.length === 0) return 'unverified';

  if (isPalindromicGenotype(sampleGenotype)) return 'palindromic';
  if (effectAllele && nonEffectAllele && isPalindromicGenotype(`${effectAllele}${nonEffectAllele}`)) {
    return 'palindromic';
  }

  const gwasBases = new Set<string>();
  if (effectAllele && /^[ACGT]$/i.test(effectAllele)) gwasBases.add(effectAllele.toUpperCase());
  if (nonEffectAllele && /^[ACGT]$/i.test(nonEffectAllele)) gwasBases.add(nonEffectAllele.toUpperCase());

  const refBases = new Set<string>();
  if (referenceGenotype) {
    for (const ch of referenceGenotype.replace(/[^ACGT]/gi, '').toUpperCase()) {
      refBases.add(ch);
    }
  }

  // When both GWAS EA/NEA are curated (non-palindromic biallelic), distinguish
  // panel notation strand from true sample reverse-complement mismatches.
  if (gwasBases.size === 2) {
    if (sampleBases.every((b) => gwasBases.has(b))) return 'forward_match';
    const gwasComp = new Set(Array.from(gwasBases, (b) => COMPLEMENT_BASE[b] ?? ''));
    if (sampleBases.every((b) => gwasComp.has(b))) {
      // If the panel reference genotype itself uses the complement alphabet (e.g. ref=TT for A>G),
      // a sample on that same complement alphabet (e.g. CC) aligns with the panel strand.
      const panelUsesComp =
        refBases.size > 0 && Array.from(refBases).every((b) => gwasComp.has(b) && !gwasBases.has(b));
      return panelUsesComp ? 'forward_match' : 'reverse_complement';
    }
    return 'unverified';
  }

  const expected = new Set<string>([...gwasBases, ...refBases]);
  if (expected.size === 0) return 'unverified';

  if (expected.size >= 2) {
    const allMatchForward = sampleBases.every((b) => expected.has(b));
    if (allMatchForward) return 'forward_match';
    const allMatchComplement = sampleBases.every((b) => expected.has(COMPLEMENT_BASE[b] ?? ''));
    if (allMatchComplement) return 'reverse_complement';
    return 'unverified';
  }

  const [refBase] = Array.from(expected);
  const compBase = COMPLEMENT_BASE[refBase];
  if (sampleBases.includes(refBase)) return 'forward_match';
  if (sampleBases.every((b) => b === compBase)) return 'reverse_complement';
  return 'unverified';
}

export function getLocusVisualMeta(
  locus: LocusEntry | string,
  cancerId?: string
): LocusVisualMeta {
  const key = (typeof locus === 'string' ? locus : locus.rsid).toLowerCase();
  const curated = CURATED_LOCUS_META[key];
  const verified = GWAS_CATALOG_VERIFIED[key];

  // Resolve cancer-specific GWAS evidence with strict curated-first priority.
  const resolveEvidence = (
    perCancer?: Record<string, GwasEvidence>
  ): GwasEvidence | null => {
    if (!perCancer) return null;
    if (cancerId && cancerId !== 'all') {
      return perCancer[cancerId] ?? null;
    }
    if (typeof locus !== 'string') {
      // Resolve evidence for the locus's own primary association when no cancer is given.
      for (const a of locus.associations) {
        if (perCancer[a.cancerId]) return perCancer[a.cancerId];
      }
    }
    return null;
  };

  // Part II merge strategy: chromosome / GRCh38 band from the human-curated gold
  // standard first, then fall back to the offline-verified dataset. Cancer-specific
  // evidence is taken from curated perCancer first (protecting the 15 authored gold
  // records), then from the verified dataset.
  if (curated || verified) {
    const chromosome = curated?.chromosome ?? verified?.chromosome ?? '';
    const cytoband = curated?.cytoband ?? verified?.cytoband ?? '';
    const centromerePos = curated?.centromerePos ?? verified?.centromerePos ?? 0.35;
    const armPosition = curated?.armPosition ?? verified?.armPosition ?? 0.5;
    const mafLabel = curated?.mafLabel ?? verified?.mafLabel ?? '—';

    const evidence =
      resolveEvidence(curated?.perCancer) ?? resolveEvidence(verified?.perCancer);

    const hasVerifiedCytoband = cytoband !== '';

    return {
      genomeBuild: REFERENCE_GENOME_BUILD,
      chromosome,
      cytoband,
      centromerePos,
      armPosition,
      effectOr: evidence ? evidence.effectOr : 1.0,
      mafLabel,
      hasVerifiedCytoband,
      evidence,
      isEstimated: !hasVerifiedCytoband && !evidence,
    };
  }

  return {
    genomeBuild: REFERENCE_GENOME_BUILD,
    chromosome: '',
    cytoband: '',
    centromerePos: 0.35,
    armPosition: 0.5,
    effectOr: 1.0,
    mafLabel: '—',
    hasVerifiedCytoband: false,
    evidence: null,
    isEstimated: true,
  };
}

export interface GaussianCurvePaths {
  baselineStroke: string;
  locusStroke: string;
  locusArea: string;
  markerX: number;
  markerY: number;
  baselineX: number;
}

/**
 * Generates exact 33-point SVG Gaussian paths so Motion `<motion.path animate={{ d }} />`
 * interpolates smoothly across every locus without vertex count mismatch.
 */
export function buildGaussianPaths(
  effectOr: number,
  width = 340,
  height = 88
): GaussianCurvePaths {
  const minOr = 0.5;
  const maxOr = 3.4;
  const padX = 16;
  const baseY = height - 12;
  const peakHeight = height - 24;
  const spanX = width - padX * 2;
  const steps = 32; // 33 points total (0..32)

  const toX = (orVal: number) =>
    padX + ((Math.max(minOr, Math.min(maxOr, orVal)) - minOr) / (maxOr - minOr)) * spanX;

  const evalGauss = (xVal: number, mean: number, sigma: number) => {
    const z = (xVal - mean) / sigma;
    return Math.exp(-0.5 * z * z);
  };

  const clampedOr = Math.max(0.6, Math.min(3.25, effectOr));
  const locusSigma = clampedOr > 1.8 ? 0.36 : 0.25;
  const baseMean = 1.0;
  const baseSigma = 0.22;

  const basePts: Array<[number, number]> = [];
  const locusPts: Array<[number, number]> = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const orX = minOr + t * (maxOr - minOr);
    const px = padX + t * spanX;

    const by = baseY - evalGauss(orX, baseMean, baseSigma) * (peakHeight * 0.72);
    const ly = baseY - evalGauss(orX, clampedOr, locusSigma) * peakHeight;

    basePts.push([Number(px.toFixed(1)), Number(by.toFixed(1))]);
    locusPts.push([Number(px.toFixed(1)), Number(ly.toFixed(1))]);
  }

  const toLinePath = (pts: Array<[number, number]>) =>
    pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ');

  const locusStroke = toLinePath(locusPts);
  const lastX = locusPts[locusPts.length - 1][0];
  const firstX = locusPts[0][0];
  const locusArea = `${locusStroke} L${lastX},${baseY} L${firstX},${baseY} Z`;

  return {
    baselineStroke: toLinePath(basePts),
    locusStroke,
    locusArea,
    markerX: Number(toX(clampedOr).toFixed(1)),
    markerY: Number((baseY - peakHeight).toFixed(1)),
    baselineX: Number(toX(1.0).toFixed(1)),
  };
}
