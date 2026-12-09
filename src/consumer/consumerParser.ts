import type { BatchMatchResult, ImportedLocusRow, KnowledgeBase, ParsedSheet } from '../types/knowledge';
import {
  matchImportedLoci,
  normalizeRiskIndicator,
  parsePastedLociText,
  parseUploadedWorkbook,
} from '../utils/excel';

export const CONSUMER_RISK_LABELS = {
  increased: '风险升高',
  decreased: '风险降低',
  normal: '正常',
  unannotated: '未标注',
} as const;

const GENOTYPE_TOKEN = /^(?:[ACGT]{2}|[ACGT][/\-|][ACGT])$/i;
const RSID_TOKEN = /^rs\d+$/i;

/** Read a consumer file: spreadsheets go through the shared workbook parser, raw text is scanned locally. */
export async function parseConsumerFile(file: File, kb: KnowledgeBase): Promise<ParsedSheet[]> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.txt') || lower.endsWith('.tsv')) {
    const text = await file.text();
    return parseConsumerText(text, file.name, kb);
  }
  return parseUploadedWorkbook(file);
}

/**
 * Parse 23andMe / 微基因 / 魔方-style raw text without loading the full genome into memory.
 * Comment lines are skipped and only the 327 locally covered rsIDs become rows.
 */
export function parseConsumerText(raw: string, sheetName: string, kb: KnowledgeBase): ParsedSheet[] {
  const known = new Set(Object.keys(kb.loci));
  const rows: ImportedLocusRow[] = [];
  const seen = new Set<string>();

  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    if (!line.toLowerCase().includes('rs')) continue;
    const tokens = line
      .split(/[\t,;，；\s]+/)
      .map((token) => token.trim())
      .filter(Boolean);
    let rsid = '';
    let rsidIndex = -1;
    for (let i = 0; i < tokens.length; i++) {
      if (RSID_TOKEN.test(tokens[i])) {
        rsid = tokens[i].toLowerCase();
        rsidIndex = i;
        break;
      }
    }
    if (!rsid || !known.has(rsid) || seen.has(rsid)) continue;
    seen.add(rsid);

    let sampleGenotype: string | undefined;
    let riskRaw = '';
    for (let i = rsidIndex + 1; i < tokens.length; i++) {
      const token = tokens[i];
      if (!sampleGenotype && GENOTYPE_TOKEN.test(token)) {
        sampleGenotype = token.replace(/[/\-|]/g, '').toUpperCase();
      } else if (!riskRaw && normalizeRiskIndicator(token) !== 'unannotated') {
        riskRaw = token;
      }
    }

    rows.push({
      rowIndex: rows.length + 1,
      sheetName,
      rsid,
      sampleGenotype,
      riskRaw: riskRaw || undefined,
      riskLevel: normalizeRiskIndicator(riskRaw),
    });
  }

  return [{
    name: sheetName,
    totalRows: rows.length,
    detectedRsidCount: rows.length,
    hasCancerColumn: false,
    rows,
  }];
}

/** Free-form paste entry, reusing the shared parser and dropping rsIDs outside the local KB. */
export function parseConsumerPaste(raw: string, kb: KnowledgeBase, sheetName: string): ParsedSheet[] {
  const parsed = parsePastedLociText(raw, sheetName);
  return parsed.map((sheet) => {
    const rows = sheet.rows.filter((row) => Boolean(kb.loci[row.rsid.toLowerCase()]));
    return { ...sheet, rows, totalRows: rows.length, detectedRsidCount: rows.length };
  });
}

export function matchConsumerSheets(
  sheets: ParsedSheet[],
  kb: KnowledgeBase,
  selectedSheetNames?: string[]
): BatchMatchResult {
  return matchImportedLoci(
    sheets,
    selectedSheetNames ?? sheets.map((sheet) => sheet.name),
    kb,
    CONSUMER_RISK_LABELS
  );
}

/** Neutral fallback filename; callers should pass a localized name from the UI dictionary. */
export const CONSUMER_SAMPLE_FILE_NAME = 'sample-report.txt';

/** A small, realistic consumer raw-data file used by the sample-report button. */
export const CONSUMER_SAMPLE_TEXT = [
  '# rsid\tchromosome\tposition\tgenotype\trisk',
  'rs4488809\t3\t189349215\tCC\t↑',
  'rs2274223\t10\t94303338\tAG\t风险升高',
  'rs6983267\t8\t116407975\tGT\t风险升高',
  'rs1805007\t16\t89919710\tCT\t↑',
  'rs17401966\t1\t17310403\tAG\t风险升高',
  'rs12542743\t8\t32537709\tCT\t—',
  'rs10993994\t10\t46028461\tCT\t正常',
  'rs7193144\t16\t53810801\tTT\t正常',
  'rs4282438\t6\t29795423\tTT\t正常',
  'rs78378222\t17\t7561950\tTG\t↑',
  'rs36600\t11\t110755225\tCT\t—',
].join('\n');

export function buildConsumerSample(
  kb: KnowledgeBase,
  fileName: string = CONSUMER_SAMPLE_FILE_NAME,
  sheetName: string = CONSUMER_SAMPLE_FILE_NAME
): { fileName: string; sheets: ParsedSheet[]; match: BatchMatchResult } {
  const sheets = parseConsumerText(CONSUMER_SAMPLE_TEXT, sheetName, kb);
  return {
    fileName,
    sheets,
    match: matchConsumerSheets(sheets, kb),
  };
}
