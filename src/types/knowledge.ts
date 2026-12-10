export type LocaleCode = 'zh' | 'zh-TW' | 'en' | 'ja' | 'ko' | 'es' | 'fr' | 'de' | 'ru' | 'pt';
export type Language = LocaleCode;
export type ApplicableSex = 'both' | 'male' | 'female';
export type AppMode = 'search' | 'batch' | 'catalog' | 'methods';
export type RiskLevel = 'increased' | 'normal' | 'decreased' | 'unannotated';

export interface CancerEntry {
  id: string;
  name: string;
  nameZh: string;
  nameEn: string;
  applicableSex: ApplicableSex;
  maleLociCount: number;
  femaleLociCount: number;
  overview: string;
  etiology: string;
  symptoms: string;
  diagnosis: string;
  prevention: string;
  scientific_basis: string;
  references: string[];
  limitations: string[];
  rsids: string[];
}

export interface LocusAssociation {
  cancerId: string;
  cancerName: string;
  gene: string;
  referenceGenotype: string;
  sourceLocation: string;
  applicableSex: ApplicableSex;
  reportPresence: ApplicableSex;
  maleSourceLocation?: string;
  femaleSourceLocation?: string;
}

export interface LocusEntry {
  rsid: string;
  genes: string[];
  applicableSex: ApplicableSex;
  associations: LocusAssociation[];
}

export interface GeneEntry {
  gene: string;
  rsids: string[];
  cancerIds: string[];
}

export interface KnowledgeBase {
  lang: 'zh' | 'en';
  meta: {
    version: string;
    totalCancers: number;
    totalUniqueRsids: number;
    totalAssociations: number;
    multiCancerRsids: number;
    sourceFiles: string[];
  };
  readingGuide: {
    detectionNotes: string[];
    limitations: string[];
    riskLegend: {
      increased: string;
      normal: string;
      decreased: string;
    };
  };
  cancers: Record<string, CancerEntry>;
  loci: Record<string, LocusEntry>;
  genes: Record<string, GeneEntry>;
}

export type SuggestionKind = 'rsid' | 'gene' | 'cancer';

export interface SearchSuggestion {
  kind: SuggestionKind;
  value: string;
  label: string;
  subtitle: string;
}

export interface MultiRsidCancerGroup {
  cancer: CancerEntry;
  items: Array<{
    rsid: string;
    gene: string;
    referenceGenotype: string;
    sourceLocation: string;
    totalCancers: number;
  }>;
}

export type SearchResult =
  | { kind: 'rsid'; query: string; locus: LocusEntry }
  | {
      kind: 'multi_rsid';
      query: string;
      requestedRsids: string[];
      matchedLoci: LocusEntry[];
      unmatchedRsids: string[];
      cancerGroups: MultiRsidCancerGroup[];
    }
  | { kind: 'gene'; query: string; gene: GeneEntry; loci: LocusEntry[]; cancers: CancerEntry[] }
  | { kind: 'cancer'; query: string; cancer: CancerEntry; loci: LocusEntry[] }
  | { kind: 'not_found'; query: string; suggestions: SearchSuggestion[] };

export interface ImportedLocusRow {
  rowIndex: number;
  sheetName: string;
  rsid: string;
  cancerNameRaw?: string;
  geneRaw?: string;
  sampleGenotype?: string;
  referenceGenotypeRaw?: string;
  riskRaw?: string;
  riskLevel: RiskLevel;
  sourceLocationRaw?: string;
}

export interface ParsedSheet {
  name: string;
  totalRows: number;
  detectedRsidCount: number;
  hasCancerColumn: boolean;
  rows: ImportedLocusRow[];
}

export type StrandAlignmentStatus =
  | 'forward_match'
  | 'palindromic'
  | 'reverse_complement'
  | 'unverified';

export interface MatchedLocusItem {
  rsid: string;
  gene: string;
  sampleGenotype: string;
  referenceGenotype: string;
  riskLevel: RiskLevel;
  riskDisplay: string;
  sourceLocation: string;
  sheetName: string;
  /** True when the sample or reference genotype is a palindromic A/T or C/G SNP requiring strand QC. */
  isPalindromic?: boolean;
  /** Forward (+) strand alignment QC result for the sample genotype. */
  strandStatus?: StrandAlignmentStatus;
}

export interface MatchedCancerGroup {
  cancer: CancerEntry;
  loci: MatchedLocusItem[];
  increasedCount: number;
  decreasedCount: number;
  normalCount: number;
  unannotatedCount: number;
}

export interface BatchMatchResult {
  totalImportedRows: number;
  uniqueImportedRsids: number;
  matchedUniqueRsids: number;
  unmatchedRsids: string[];
  matchedCancers: MatchedCancerGroup[];
  palindromicCount?: number;
  reverseStrandCount?: number;
}

export interface SubjectInfo {
  reportTitle: string;
  nameOrId: string;
  sex: string;
  age: string;
  sampleId: string;
  reportDate: string;
}
