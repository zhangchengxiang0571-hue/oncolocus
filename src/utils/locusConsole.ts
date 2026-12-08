export interface ParsedPValue {
  mantissa: number;
  exp: number;
  negLog10: number;
  isUpperBound: boolean;
}

export const GRCH38_CHR_LEN: Record<string, number> = {
  '1': 248.96, '2': 242.19, '3': 198.3, '4': 190.21, '5': 181.54,
  '6': 170.81, '7': 159.35, '8': 145.14, '9': 138.39, '10': 133.8,
  '11': 135.09, '12': 133.28, '13': 114.36, '14': 107.04, '15': 101.99,
  '16': 90.34, '17': 83.26, '18': 80.37, '19': 58.62, '20': 64.44,
  '21': 46.71, '22': 50.82, X: 156.04,
};

export const GRCH38_CHR_ORDER = [
  '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12',
  '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', 'X',
] as const;

const SUP_TO_ASCII: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
  '⁻': '-', '−': '-',
};

export function parseCuratedPValue(raw?: string): ParsedPValue | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  const isUpperBound = trimmed.startsWith('<');
  const ascii = trimmed
    .replace(/^<\s*/, '')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻−]/g, (ch) => SUP_TO_ASCII[ch] ?? ch);

  const sciMatch = ascii.match(/^([\d.]+)\s*[×xX*]\s*10\s*\^?\s*(-?\d+)$/);
  if (sciMatch) {
    const mantissa = parseFloat(sciMatch[1]);
    const exp = parseInt(sciMatch[2], 10);
    if (Number.isFinite(mantissa) && mantissa > 0 && Number.isFinite(exp)) {
      return { mantissa, exp, negLog10: -(Math.log10(mantissa) + exp), isUpperBound };
    }
  }

  const eMatch = ascii.match(/^([\d.]+)[eE](-?\d+)$/);
  if (eMatch) {
    const mantissa = parseFloat(eMatch[1]);
    const exp = parseInt(eMatch[2], 10);
    if (Number.isFinite(mantissa) && mantissa > 0 && Number.isFinite(exp)) {
      return { mantissa, exp, negLog10: -(Math.log10(mantissa) + exp), isUpperBound };
    }
  }

  const num = parseFloat(ascii);
  if (Number.isFinite(num) && num > 0) {
    const exp = Math.floor(Math.log10(num));
    const mantissa = num / Math.pow(10, exp);
    return { mantissa, exp, negLog10: -Math.log10(num), isUpperBound };
  }

  return null;
}

export function parseCi95(raw?: string): [number, number] | null {
  if (!raw || raw.trim() === '—') return null;
  const parts = raw.split(/[–—-]/).map((s) => parseFloat(s.trim()));
  if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
    return [parts[0], parts[1]];
  }
  return null;
}

export function detectGenotypeFileFormat(text: string, fileName: string): string {
  if (/^##fileformat=VCF/m.test(text) || /\.vcf(\.gz)?$/i.test(fileName)) return 'VCF';
  if (/23andMe/i.test(text)) return '23andMe';
  if (/AncestryDNA/i.test(text)) return 'AncestryDNA';
  if (/\.(xlsx|xls)$/i.test(fileName)) return 'Excel';
  if (/\.csv$/i.test(fileName)) return 'CSV';
  if (/\.tsv$/i.test(fileName)) return 'TSV';
  return 'Text';
}

export function extractRsidsFromText(text: string): string[] {
  const matches = text.match(/rs\d{3,10}/gi) ?? [];
  return Array.from(new Set(matches.map((s) => s.toLowerCase())));
}
