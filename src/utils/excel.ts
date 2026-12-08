import * as XLSX from 'xlsx';
import { formatSexLabel, type UIStrings } from '../i18n/ui';
import {
  assessStrandAlignment,
  getLocusVisualMeta,
  isPalindromicGenotype,
} from './locusMetrics';
import type {
  BatchMatchResult,
  ImportedLocusRow,
  KnowledgeBase,
  Language,
  MatchedCancerGroup,
  MatchedLocusItem,
  ParsedSheet,
  RiskLevel,
} from '../types/knowledge';

const RSID_PATTERN = /^rs\d+$/i;

function normalizeCell(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val).trim();
}

/** "rs 123", "RS123", "'rs123'" → "rs123". Empty if the cell is not an rsID after cleaning. */
export function normalizeRsid(val: unknown): string {
  const s = normalizeCell(val)
    .replace(/^['"`]|['"`]$/g, '')
    .replace(/\s+/g, '');
  return RSID_PATTERN.test(s) ? s.toLowerCase() : '';
}

const RISK_WORDS: Array<[RiskLevel, RegExp]> = [
  // Order matters: the arrow + specific phrases win before the generic English words.
  ['increased', /↑|升高|增高|偏高|高于|高风险|风险升高|风险高|elevated|increased|increase|raised|higher|\bhigh\b|positive/i],
  ['decreased', /↓|降低|偏低|低于|低风险|风险降低|风险低|decreased|decrease|reduced|reduce|lower|protective|\blow\b/i],
  ['unannotated', /^$|未标注|未知|unannotated|unknown|n\/a|none/i],
  ['normal', /—|正常|无风险|average|normal|typical|neutral|^[-]+$/i],
];

export function normalizeRiskIndicator(raw: string): RiskLevel {
  const s = raw.trim();
  for (const [level, re] of RISK_WORDS) if (re.test(s)) return level;
  return 'unannotated';
}

type ColumnField = 'rsid' | 'cancer' | 'sample' | 'ref' | 'risk' | 'gene' | 'source';

/** Column synonyms per logical field. Most specific first; a header may only be claimed once. */
const COLUMN_SYNONYMS: Array<[ColumnField, string[]]> = [
  ['rsid', ['检测位点', '位点编号', '位点', 'rsid', 'rs id', 'snp', 'variant', 'locus']],
  ['cancer', ['肿瘤名称', '癌种名称', '疾病名称', '肿瘤类型', '癌种', '肿瘤', 'cancer type', 'cancer', 'tumor', 'tumour', 'disease']],
  ['sample', ['样本检测结果', '受检者基因型', '受检者结果', '检测结果', '样本基因型', '基因型', 'sample genotype', 'sample result', 'genotype', 'sample']],
  ['ref', ['参考基因型', '参考结果', '野生型', 'reference', 'ref genotype', 'ref', 'wild type', '参考']],
  ['risk', ['风险提示', '风险等级', '风险度', '风险', 'risk indicator', 'risk']],
  ['gene', ['检测基因', '基因名称', '基因', 'gene symbol', 'gene']],
  ['source', ['来源位置', '收录来源', 'source location', 'source']],
];

const FULLWIDTH_TO_ASCII: Record<string, string> = {
  '（': '(', '）': ')', '：': ':', '，': ',', '；': ';', '［': '[', '］': ']', '【': '[', '】': ']',
};

/** Lowercase, ASCII punctuation, single spaces. Returns [as written, with "(…)" removed]. */
function normalizeHeader(h: string): [string, string] {
  const full = h
    .replace(/[（）［］【】：，；]/g, (c) => FULLWIDTH_TO_ASCII[c] ?? c)
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
  return [full, full.replace(/\s*\([^)]*\)/g, '').trim()];
}

function findColumnIndex(headers: string[], field: ColumnField): number {
  const synonyms = COLUMN_SYNONYMS.find(([k]) => k === field)?.[1] ?? [];
  for (const exact of [true, false]) {
    for (let i = 0; i < headers.length; i++) {
      const [full, bare] = normalizeHeader(headers[i]);
      // "样本编号" / "Sample ID" is an identifier, never a genotype.
      if (field === 'sample' && /编号|\bid\b|no\./.test(full)) continue;
      const hit = synonyms.some((syn) => (exact ? full === syn || bare === syn : full.startsWith(syn)));
      if (hit) return i;
    }
  }
  return -1;
}

/** A header row names the rsID column and at least one other recognised column. */
function looksLikeHeaderRow(row: string[]): boolean {
  const rsidAt = findColumnIndex(row, 'rsid');
  if (rsidAt === -1) return false;
  return (['cancer', 'sample', 'ref', 'risk', 'gene', 'source'] as ColumnField[]).some(
    (f) => findColumnIndex(row, f) !== -1
  );
}

export async function parseUploadedWorkbook(file: File): Promise<ParsedSheet[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const parsedSheets: ParsedSheet[] = [];

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: '',
      blankrows: false,
    });

    if (matrix.length === 0) {
      parsedSheets.push({ name: sheetName, totalRows: 0, detectedRsidCount: 0, hasCancerColumn: false, rows: [] });
      continue;
    }

    // The header row is the first row (within the first 10) that names the rsID column plus
    // another recognised column. A title row above it is skipped. No such row → headerless.
    const HEADER_SCAN = 10;
    const headerRowIdx = matrix.slice(0, HEADER_SCAN).findIndex((row) => looksLikeHeaderRow((row ?? []).map(normalizeCell)));
    const hasHeader = headerRowIdx !== -1;
    const headers: string[] = hasHeader ? matrix[headerRowIdx].map(normalizeCell) : [];
    const startRow = hasHeader ? headerRowIdx + 1 : 0;

    let rsidCol = hasHeader ? findColumnIndex(headers, 'rsid') : -1;
    const cancerCol = hasHeader ? findColumnIndex(headers, 'cancer') : -1;
    const geneCol = hasHeader ? findColumnIndex(headers, 'gene') : -1;
    const sampleCol = hasHeader ? findColumnIndex(headers, 'sample') : -1;
    const refCol = hasHeader ? findColumnIndex(headers, 'ref') : -1;
    const riskCol = hasHeader ? findColumnIndex(headers, 'risk') : -1;
    const sourceCol = hasHeader ? findColumnIndex(headers, 'source') : -1;

    // Fallback: auto-detect the rsID column by scanning row values
    if (rsidCol === -1) {
      const colCounts = new Map<number, number>();
      for (let r = startRow; r < Math.min(matrix.length, 30); r++) {
        const row = matrix[r] || [];
        for (let c = 0; c < row.length; c++) {
          if (normalizeRsid(row[c])) colCounts.set(c, (colCounts.get(c) || 0) + 1);
        }
      }
      let bestCol = -1;
      let bestCount = 0;
      for (const [col, cnt] of colCounts.entries()) {
        if (cnt > bestCount) {
          bestCol = col;
          bestCount = cnt;
        }
      }
      rsidCol = bestCol;
    }

    const rows: ImportedLocusRow[] = [];
    const seenRsids = new Set<string>();
    const numericRsidCol = rsidCol !== -1 && /rsid|位点|snp/i.test(headers[rsidCol] ?? '');

    if (rsidCol !== -1) {
      for (let r = startRow; r < matrix.length; r++) {
        const rawRow = matrix[r] || [];
        const cell = rawRow[rsidCol];
        // A bare number in a column headed "rsID" is an rsID with its prefix dropped by Excel.
        const rsid = normalizeRsid(cell) || (numericRsidCol && /^\d+(\.0+)?$/.test(normalizeCell(cell)) ? `rs${Math.trunc(Number(cell))}` : '');
        if (!rsid) continue;

        seenRsids.add(rsid);
        const riskRaw = riskCol !== -1 ? normalizeCell(rawRow[riskCol]) : '';

        rows.push({
          rowIndex: r + 1,
          sheetName,
          rsid,
          cancerNameRaw: cancerCol !== -1 ? normalizeCell(rawRow[cancerCol]) : undefined,
          geneRaw: geneCol !== -1 ? normalizeCell(rawRow[geneCol]) : undefined,
          sampleGenotype: sampleCol !== -1 ? normalizeCell(rawRow[sampleCol]) : undefined,
          referenceGenotypeRaw: refCol !== -1 ? normalizeCell(rawRow[refCol]) : undefined,
          riskRaw,
          riskLevel: normalizeRiskIndicator(riskRaw),
          sourceLocationRaw: sourceCol !== -1 ? normalizeCell(rawRow[sourceCol]) : undefined,
        });
      }
    }

    parsedSheets.push({
      name: sheetName,
      totalRows: Math.max(0, matrix.length - startRow),
      detectedRsidCount: seenRsids.size,
      hasCancerColumn: cancerCol !== -1,
      rows,
    });
  }

  return parsedSheets;
}

/** Collapses whitespace and lowercases so "Lung   Cancer" and "lung cancer" compare equal. */
const squash = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();

/**
 * Resolves a cancer name from a sheet against the knowledge base. Exact matches only
 * (either language, or the id); a unique "contains" match is accepted, but an ambiguous
 * one returns null — never guess with medical data.
 */
function resolveCancerIdByName(rawName: string | undefined, kb: KnowledgeBase): string | null {
  if (!rawName) return null;
  const q = squash(rawName).replace(/[.。;；,，\s]+$/, '');
  if (!q) return null;
  const cancers = Object.values(kb.cancers);

  for (const field of ['name', 'nameZh', 'nameEn', 'id'] as const) {
    const hit = cancers.find((c) => squash(c[field]) === q);
    if (hit) return hit.id;
  }
  const partial = cancers.filter((c) =>
    ([c.name, c.nameZh, c.nameEn] as string[]).some((n) => squash(n).includes(q) || q.includes(squash(n)))
  );
  return partial.length === 1 ? partial[0].id : null;
}

function deriveRiskIfMissing(
  explicitRisk: RiskLevel,
  rawRiskText: string | undefined,
  sampleGenotype: string | undefined,
  referenceGenotype: string
): RiskLevel {
  if (explicitRisk !== 'unannotated') return explicitRisk;
  // Preserve explicit "未标注" / "unannotated" rather than overriding it
  if (rawRiskText && rawRiskText.trim().length > 0) return 'unannotated';
  if (sampleGenotype && referenceGenotype && sampleGenotype.toUpperCase() === referenceGenotype.toUpperCase()) {
    return 'normal';
  }
  return 'unannotated';
}

function translateSourceLocation(rawLoc: string | undefined, fallbackLoc: string, lang: Language): string {
  if (!rawLoc) return fallbackLoc;
  if (lang === 'en') {
    if (rawLoc === '正文主表') return 'Main Report Table';
    if (rawLoc === '附录列表') return 'Appendix Locus List';
  }
  return rawLoc;
}

export function matchImportedLoci(
  sheets: ParsedSheet[],
  selectedSheetNames: string[],
  kb: KnowledgeBase,
  riskLabels: Record<RiskLevel, string>
): BatchMatchResult {
  const selectedSet = new Set(selectedSheetNames);
  const selectedRows = sheets
    .filter((s) => selectedSet.has(s.name))
    .flatMap((s) => s.rows);

  const uniqueImportedSet = new Set<string>();
  const matchedUniqueSet = new Set<string>();
  const unmatchedSet = new Set<string>();

  // Group matched entries by cancerId, deduplicating (cancerId, rsid.toLowerCase())
  const cancerMap = new Map<string, Map<string, MatchedLocusItem>>();

  for (const row of selectedRows) {
    const rsidLower = row.rsid.toLowerCase();
    uniqueImportedSet.add(rsidLower);

    const locus = kb.loci[rsidLower];
    if (!locus) {
      unmatchedSet.add(row.rsid);
      continue;
    }

    matchedUniqueSet.add(rsidLower);

    // Every association of a matched rsID is emitted — a row naming one cancer never
    // hides the locus's other cancers. When a row explicitly names one cancer, its own
    // reference genotype / risk hint apply only to that cancer (since e.g. rs78378222
    // is TT for glioma but GG for melanoma). When a simplified sheet omits the cancer
    // column altogether, sample genotype & risk hints are preserved while canonical
    // per-cancer reference genotypes come from the local KB for multi-cancer loci.
    const explicitCancerId = resolveCancerIdByName(row.cancerNameRaw, kb);

    for (const assoc of locus.associations) {
      const isExplicit = explicitCancerId !== null && assoc.cancerId === explicitCancerId;
      const appliesRowAnnotation = explicitCancerId === null || isExplicit;

      const refGenotype =
        isExplicit && row.referenceGenotypeRaw
          ? row.referenceGenotypeRaw
          : explicitCancerId === null && locus.associations.length === 1 && row.referenceGenotypeRaw
            ? row.referenceGenotypeRaw
            : assoc.referenceGenotype;

      const riskLevel = appliesRowAnnotation
        ? deriveRiskIfMissing(row.riskLevel, row.riskRaw, row.sampleGenotype, refGenotype)
        : deriveRiskIfMissing('unannotated', undefined, undefined, refGenotype);

      const lociByRsid = cancerMap.get(assoc.cancerId) ?? new Map<string, MatchedLocusItem>();
      cancerMap.set(assoc.cancerId, lociByRsid);

      const sampleGeno = appliesRowAnnotation && row.sampleGenotype ? row.sampleGenotype : '—';
      const meta = getLocusVisualMeta(locus.rsid, assoc.cancerId);
      const ev = meta.evidence;
      const strandStatus = assessStrandAlignment(
        sampleGeno,
        refGenotype,
        ev?.effectAllele,
        ev?.nonEffectAllele
      );
      const isPalindromic =
        strandStatus === 'palindromic' ||
        isPalindromicGenotype(sampleGeno) ||
        isPalindromicGenotype(refGenotype);

      const item: MatchedLocusItem = {
        rsid: locus.rsid,
        gene: isExplicit && row.geneRaw ? row.geneRaw : assoc.gene,
        sampleGenotype: sampleGeno,
        referenceGenotype: refGenotype,
        riskLevel,
        riskDisplay: riskLabels[riskLevel],
        sourceLocation: isExplicit
          ? translateSourceLocation(row.sourceLocationRaw, assoc.sourceLocation, kb.lang)
          : assoc.sourceLocation,
        sheetName: row.sheetName,
        isPalindromic,
        strandStatus,
      };

      // Keep the best row per (cancer, rsID): an annotated beat an unannotated one.
      const existing = lociByRsid.get(rsidLower);
      if (!existing || (existing.riskLevel === 'unannotated' && item.riskLevel !== 'unannotated')) {
        lociByRsid.set(rsidLower, item);
      }
    }
  }

  // Order cancers by the canonical KB order
  const kbCancerOrder = Object.keys(kb.cancers);
  const matchedCancers: MatchedCancerGroup[] = [];

  for (const cid of kbCancerOrder) {
    const lociMap = cancerMap.get(cid);
    if (!lociMap || lociMap.size === 0) continue;
    const cancer = kb.cancers[cid];
    const items = Array.from(lociMap.values());

    let increasedCount = 0;
    let decreasedCount = 0;
    let normalCount = 0;
    let unannotatedCount = 0;

    for (const item of items) {
      if (item.riskLevel === 'increased') increasedCount++;
      else if (item.riskLevel === 'decreased') decreasedCount++;
      else if (item.riskLevel === 'normal') normalCount++;
      else unannotatedCount++;
    }

    matchedCancers.push({
      cancer,
      loci: items,
      increasedCount,
      decreasedCount,
      normalCount,
      unannotatedCount,
    });
  }

  const palindromicRsids = new Set<string>();
  const reverseStrandRsids = new Set<string>();
  for (const g of matchedCancers) {
    for (const loc of g.loci) {
      if (loc.isPalindromic) palindromicRsids.add(loc.rsid.toLowerCase());
      if (loc.strandStatus === 'reverse_complement') reverseStrandRsids.add(loc.rsid.toLowerCase());
    }
  }

  return {
    totalImportedRows: selectedRows.length,
    uniqueImportedRsids: uniqueImportedSet.size,
    matchedUniqueRsids: matchedUniqueSet.size,
    unmatchedRsids: Array.from(unmatchedSet),
    matchedCancers,
    palindromicCount: palindromicRsids.size,
    reverseStrandCount: reverseStrandRsids.size,
  };
}

export function downloadExcelTemplate(lang: Language): void {
  const isZhTw = lang === 'zh-TW';
  const isZh = lang === 'zh';
  const headers = isZhTw
    ? ['檢測位點(rsID)', '樣本檢測結果(選填)', '參考結果(選填)', '風險提示(選填)', '檢測基因(選填)']
    : isZh
      ? ['检测位点(rsID)', '样本检测结果(选填)', '参考结果(选填)', '风险提示(选填)', '检测基因(选填)']
      : ['Locus(rsID)', 'Sample Genotype(Optional)', 'Reference(Optional)', 'Risk Indicator(Optional)', 'Gene(Optional)'];

  const sampleRows = [
    ['rs372883', 'TC', 'TT', '↓', 'BACH1'],
    ['rs78378222', 'TG', 'GG', '↓', 'TP53'],
    ['rs4488809', 'CC', 'TT', '↑', 'TP63'],
    ['rs2274223', 'AG', 'AA', '↑', 'PLCE1'],
    ['rs10936599', 'CC', 'TT', '↑', 'MYNN'],
    ['rs798766', 'TC', 'CC', '↑', 'TACC3'],
  ];

  const ws = XLSX.utils.aoa_to_sheet([headers, ...sampleRows]);
  ws['!cols'] = [
    { wch: 18 },
    { wch: 22 },
    { wch: 18 },
    { wch: 20 },
    { wch: 18 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    wb,
    ws,
    isZhTw ? '位點匯入範本' : isZh ? '位点导入模板' : 'Loci_Template'
  );
  XLSX.writeFile(
    wb,
    isZhTw
      ? 'OncoLocus_基因位點匯入範本.xlsx'
      : isZh
        ? 'OncoLocus_基因位点导入模板.xlsx'
        : 'OncoLocus_Loci_Template.xlsx'
  );
}

/**
 * Deterministic demo workbook so the report can be tried without picking a file.
 * Three sheets exercise the tolerant parser: full columns, a headerless rsID-only list,
 * and a sheet with no loci (which must not be auto-selected).
 */
export function buildSampleSheets(kb?: KnowledgeBase, ui?: UIStrings): ParsedSheet[] {
  const refOf = (rsid: string, fallback: string) => kb?.loci[rsid]?.associations[0]?.referenceGenotype || fallback;
  const geneOf = (rsid: string, fallback: string) => kb?.loci[rsid]?.genes[0] || fallback;
  const mk = (sheetName: string) => (row: [string, string, string, string], i: number): ImportedLocusRow => {
    const [rsid, sampleGenotype, riskRaw, geneFallback] = row;
    const ref = refOf(rsid, 'TT');
    return {
      rowIndex: i + 2,
      sheetName,
      rsid,
      sampleGenotype,
      referenceGenotypeRaw: ref,
      riskRaw,
      riskLevel: normalizeRiskIndicator(riskRaw),
      geneRaw: geneOf(rsid, geneFallback),
    };
  };

  // Risk hints deliberately mix arrows, Chinese and English spellings.
  const full: Array<[string, string, string, string]> = [
    ['rs372883', 'TC', '↓', 'BACH1'],
    ['rs4488809', 'CC', '↑', 'TP63'],
    ['rs2274223', 'AG', '风险升高', 'PLCE1'],
    ['rs10936599', 'CC', 'Elevated', 'MYNN'],
    ['rs798766', 'TC', '风险降低', 'TACC3'],
    ['rs1805007', 'CC', '风险升高', 'MC1R'],
    ['rs10069690', 'CC', '—', 'TERT'],
    ['rs78378222', 'TG', '↑', 'TP53'],
    ['rs2853677', 'TC', '降低', 'TERT-CLPTM1L'],
    ['rs7501939', 'TC', '正常', 'PSCA'],
    ['rs6983267', 'GT', '风险高', 'MYNN'],
    ['rs4430796', 'AG', '↑', 'SLC28A1'],
    ['rs10486567', 'TC', '↓', 'JAZF1'],
    ['rs17586814', 'TC', '', 'PDE4D'],
  ];
  const only: string[] = ['rs753955', 'rs17728461', 'rs36600'];

  const isZh = kb?.lang === 'zh';
  const fullName = ui?.sampleSheetFull ?? (isZh ? '示例 · 完整位点表' : 'Sample · Full');
  const onlyName = ui?.sampleSheetOnly ?? (isZh ? '示例 · 仅 rsID' : 'Sample · rsID only');
  const notesName = ui?.sampleSheetNotes ?? (isZh ? '说明' : 'Notes');

  return [
    {
      name: fullName,
      totalRows: full.length,
      detectedRsidCount: full.length,
      hasCancerColumn: false,
      rows: full.map(mk(fullName)),
    },
    {
      name: onlyName,
      totalRows: only.length,
      detectedRsidCount: only.length,
      hasCancerColumn: false,
      rows: only.map((rsid, i) => ({ rowIndex: i + 1, sheetName: onlyName, rsid, riskLevel: 'unannotated' })),
    },
    { name: notesName, totalRows: 2, detectedRsidCount: 0, hasCancerColumn: false, rows: [] },
  ];
}

/** Build a virtual ParsedSheet from pasted rsIDs so users can jump straight to A4 report preview. */
export function buildSheetsFromRsids(rsids: string[], sheetName: string): ParsedSheet[] {
  const unique = Array.from(
    new Set(rsids.map((r) => r.trim().toLowerCase()).filter((r) => RSID_PATTERN.test(r)))
  );
  return [
    {
      name: sheetName,
      totalRows: unique.length,
      detectedRsidCount: unique.length,
      hasCancerColumn: false,
      rows: unique.map((rsid, idx) => ({
        rowIndex: idx + 1,
        sheetName,
        rsid,
        riskLevel: 'unannotated',
      })),
    },
  ];
}

const GENOTYPE_TOKEN = /^(?:[ACGT]{2}|[ACGT][/\-|][ACGT]|I\/?D|D\/?I|I{2}|D{2})$/i;

/**
 * Parse free-form pasted text containing rsIDs and optional sample genotypes / risk hints.
 * Supports:
 * - One rsID per line or separated by commas / spaces / semicolons (`rs4488809, rs2274223`)
 * - Tab/space/comma-delimited rows with genotype and optional risk (`rs4488809\tCC\t↑` or `rs2274223 A/G`)
 */
export function parsePastedLociText(rawText: string, sheetName: string): ParsedSheet[] {
  const rows: ImportedLocusRow[] = [];
  const seen = new Set<string>();
  const lines = rawText.split(/\r?\n/);

  let rowCounter = 0;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const rsidMatches = line.match(/rs\d+/gi);
    if (!rsidMatches || rsidMatches.length === 0) continue;

    if (rsidMatches.length > 1) {
      for (const m of rsidMatches) {
        const rsid = m.toLowerCase();
        if (seen.has(rsid)) continue;
        seen.add(rsid);
        rowCounter++;
        rows.push({
          rowIndex: rowCounter,
          sheetName,
          rsid,
          riskLevel: 'unannotated',
        });
      }
      continue;
    }

    const tokens = line
      .split(/[\t,;，；\s]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    const rsidIdx = tokens.findIndex((t) => Boolean(normalizeRsid(t)));
    if (rsidIdx === -1) continue;
    const rsid = normalizeRsid(tokens[rsidIdx]);
    if (!rsid || seen.has(rsid)) continue;
    seen.add(rsid);
    rowCounter++;

    let sampleGenotype: string | undefined;
    let riskRaw = '';
    for (let i = rsidIdx + 1; i < tokens.length; i++) {
      const tok = tokens[i];
      if (!sampleGenotype && GENOTYPE_TOKEN.test(tok)) {
        sampleGenotype = tok.replace(/[/\-|]/g, '').toUpperCase();
      } else if (!riskRaw && normalizeRiskIndicator(tok) !== 'unannotated') {
        riskRaw = tok;
      }
    }

    rows.push({
      rowIndex: rowCounter,
      sheetName,
      rsid,
      sampleGenotype,
      riskRaw: riskRaw || undefined,
      riskLevel: normalizeRiskIndicator(riskRaw),
    });
  }

  return [
    {
      name: sheetName,
      totalRows: rows.length,
      detectedRsidCount: rows.length,
      hasCancerColumn: false,
      rows,
    },
  ];
}

function formatStrandQcLabel(loc: MatchedLocusItem, ui: UIStrings): string {
  if (loc.strandStatus === 'reverse_complement') {
    return ui.strandQcReverse;
  }
  if (loc.isPalindromic || loc.strandStatus === 'palindromic') {
    return ui.strandQcPalindromic;
  }
  if (loc.strandStatus === 'forward_match') {
    return ui.strandQcForward;
  }
  return '—';
}

function buildExportMatrix(
  groups: MatchedCancerGroup[],
  ui: UIStrings
): { headers: string[]; rows: string[][] } {
  const headers = [
    ui.reportColCancer,
    ui.reportColSex,
    ui.reportColGene,
    ui.reportColRsid,
    ui.reportColSampleResult,
    ui.reportColRefResult,
    ui.reportColRiskHint,
    'GRCh38_Cytoband',
    'REF_ALT_Forward',
    'Effect_Allele',
    'GWAS_OR',
    'CI_95',
    'P_Value',
    'Population_Ancestry',
    'Citation_PMID_DOI',
    'Strand_QC',
    ui.reportColSource,
  ];

  const rows: string[][] = [];
  for (const g of groups) {
    const sexLabel = formatSexLabel(g.cancer.applicableSex, ui);
    for (const loc of g.loci) {
      const meta = getLocusVisualMeta(loc.rsid, g.cancer.id);
      const ev = meta.evidence;
      rows.push([
        g.cancer.name,
        sexLabel,
        loc.gene,
        loc.rsid,
        loc.sampleGenotype,
        loc.referenceGenotype,
        loc.riskDisplay,
        meta.hasVerifiedCytoband ? meta.cytoband : '—',
        ev ? `${ev.nonEffectAllele}>${ev.effectAllele}` : '—',
        ev ? ev.effectAllele : '—',
        ev ? ev.effectOr.toFixed(2) : '—',
        ev ? ev.ci95 : '—',
        ev ? ev.pValue : '—',
        ev ? ev.ancestry : '—',
        ev ? ev.citation : '—',
        formatStrandQcLabel(loc, ui),
        loc.sourceLocation,
      ]);
    }
  }
  return { headers, rows };
}

/** Export the cleaned, matched (and checked) locus rows to a local .xlsx workbook. */
export function exportMatchedDetailsExcel(
  groups: MatchedCancerGroup[],
  ui: UIStrings,
  lang: Language
): void {
  const isZhTw = lang === 'zh-TW';
  const isZh = lang === 'zh';
  const { headers, rows } = buildExportMatrix(groups, ui);

  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  ws['!cols'] = [
    { wch: 22 },
    { wch: 12 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 16 },
    { wch: 14 },
    { wch: 12 },
    { wch: 10 },
    { wch: 16 },
    { wch: 16 },
    { wch: 26 },
    { wch: 24 },
    { wch: 30 },
    { wch: 16 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    wb,
    ws,
    isZhTw ? '清洗後匹配明細' : isZh ? '清洗后匹配明细' : 'Matched_Details'
  );
  const dateTag = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(
    wb,
    isZhTw
      ? `OncoLocus_匹配位點明細_${dateTag}.xlsx`
      : isZh
        ? `OncoLocus_匹配位点明细_${dateTag}.xlsx`
        : `OncoLocus_Matched_Loci_${dateTag}.xlsx`
  );
}

function csvEscape(cell: string): string {
  if (/[",\n\r]/.test(cell)) {
    return `"${cell.replace(/"/g, '""')}"`;
  }
  return cell;
}

/** Export atomic research-grade CSV (UTF-8 BOM) ready for R / Python downstream analysis. */
export function exportMatchedDetailsCsv(
  groups: MatchedCancerGroup[],
  ui: UIStrings,
  lang: Language
): void {
  const isZhTw = lang === 'zh-TW';
  const isZh = lang === 'zh';
  const { headers, rows } = buildExportMatrix(groups, ui);
  const csvBody = [headers, ...rows]
    .map((row) => row.map((cell) => csvEscape(cell)).join(','))
    .join('\r\n');
  const blob = new Blob([`\uFEFF${csvBody}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateTag = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = isZhTw
    ? `OncoLocus_匹配位點明細_${dateTag}.csv`
    : isZh
      ? `OncoLocus_匹配位点明细_${dateTag}.csv`
      : `OncoLocus_Matched_Loci_${dateTag}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
