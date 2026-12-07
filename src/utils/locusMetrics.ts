import type { LocusEntry } from '../types/knowledge';

export interface LocusVisualMeta {
  chromosome: string;
  cytoband: string;
  centromerePos: number; // 0..1 along chromosome length
  armPosition: number;   // 0..1 along chromosome length
  effectOr: number;      // odds ratio for relative risk curve
  mafLabel: string;      // East Asian / reference allele frequency
  isEstimated: boolean;  // false when curated from GWAS ref, true when deterministic panel prior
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

const CURATED_LOCUS_META: Record<string, Omit<LocusVisualMeta, 'isEstimated'>> = {
  rs78378222: { chromosome: '17', cytoband: '17p13.1', centromerePos: 0.31, armPosition: 0.10, effectOr: 2.35, mafLabel: '1.4%' },
  rs10069690: { chromosome: '5',  cytoband: '5p15.33', centromerePos: 0.27, armPosition: 0.05, effectOr: 1.36, mafLabel: '26.2%' },
  rs10936599: { chromosome: '3',  cytoband: '3q26.2',  centromerePos: 0.46, armPosition: 0.84, effectOr: 1.24, mafLabel: '24.8%' },
  rs1805007:  { chromosome: '16', cytoband: '16q24.3', centromerePos: 0.39, armPosition: 0.93, effectOr: 1.78, mafLabel: '6.2%' },
  rs4488809:  { chromosome: '3',  cytoband: '3q28',    centromerePos: 0.46, armPosition: 0.92, effectOr: 1.22, mafLabel: '41.0%' },
  rs36600:    { chromosome: '22', cytoband: '22q12.2', centromerePos: 0.28, armPosition: 0.61, effectOr: 1.29, mafLabel: '19.5%' },
  rs17728461: { chromosome: '22', cytoband: '22q12.2', centromerePos: 0.28, armPosition: 0.58, effectOr: 1.20, mafLabel: '17.8%' },
  rs753955:   { chromosome: '13', cytoband: '13q12.12',centromerePos: 0.18, armPosition: 0.27, effectOr: 1.18, mafLabel: '31.4%' },
  rs372883:   { chromosome: '21', cytoband: '21q21.3', centromerePos: 0.26, armPosition: 0.55, effectOr: 1.25, mafLabel: '38.2%' },
  rs2274223:  { chromosome: '10', cytoband: '10q23.33',centromerePos: 0.29, armPosition: 0.72, effectOr: 1.34, mafLabel: '21.6%' },
  rs798766:   { chromosome: '4',  cytoband: '4p16.3',  centromerePos: 0.26, armPosition: 0.06, effectOr: 1.26, mafLabel: '18.9%' },
  rs6983267:  { chromosome: '8',  cytoband: '8q24.21', centromerePos: 0.31, armPosition: 0.87, effectOr: 1.28, mafLabel: '43.5%' },
  rs7501939:  { chromosome: '17', cytoband: '17q12',   centromerePos: 0.31, armPosition: 0.52, effectOr: 1.21, mafLabel: '29.1%' },
  rs7193144:  { chromosome: '16', cytoband: '16q12.2', centromerePos: 0.39, armPosition: 0.59, effectOr: 1.19, mafLabel: '14.3%' },
  rs10941679: { chromosome: '5',  cytoband: '5p12',    centromerePos: 0.27, armPosition: 0.23, effectOr: 1.23, mafLabel: '28.7%' },
  rs11249433: { chromosome: '1',  cytoband: '1p11.2',  centromerePos: 0.50, armPosition: 0.47, effectOr: 1.16, mafLabel: '12.5%' },
  rs1268974:  { chromosome: '10', cytoband: '10q22.3', centromerePos: 0.29, armPosition: 0.61, effectOr: 1.17, mafLabel: '33.0%' },
  rs12241008: { chromosome: '10', cytoband: '10q25.2', centromerePos: 0.29, armPosition: 0.81, effectOr: 1.21, mafLabel: '22.4%' },
  rs8022952:  { chromosome: '14', cytoband: '14q22.1', centromerePos: 0.19, armPosition: 0.51, effectOr: 1.15, mafLabel: '27.6%' },
  rs2281135:  { chromosome: '22', cytoband: '22q13.31',centromerePos: 0.28, armPosition: 0.86, effectOr: 1.32, mafLabel: '36.8%' },
  rs17401966: { chromosome: '1',  cytoband: '1p36.22', centromerePos: 0.50, armPosition: 0.08, effectOr: 1.38, mafLabel: '23.1%' },
  rs2596542:  { chromosome: '6',  cytoband: '6p21.33', centromerePos: 0.36, armPosition: 0.21, effectOr: 1.31, mafLabel: '30.5%' },
  rs138213197:{ chromosome: '17', cytoband: '17q21.32',centromerePos: 0.31, armPosition: 0.63, effectOr: 2.15, mafLabel: '0.8%' },
  rs11651052: { chromosome: '17', cytoband: '17q12',   centromerePos: 0.31, armPosition: 0.53, effectOr: 1.24, mafLabel: '31.9%' },
  rs10993994: { chromosome: '10', cytoband: '10q11.23',centromerePos: 0.29, armPosition: 0.38, effectOr: 1.27, mafLabel: '44.2%' },
};

function hashRsid(rsid: string): number {
  let h = 2166136261;
  for (let i = 0; i < rsid.length; i++) {
    h ^= rsid.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getLocusVisualMeta(locus: LocusEntry): LocusVisualMeta {
  const key = locus.rsid.toLowerCase();
  const curated = CURATED_LOCUS_META[key];
  if (curated) {
    return { ...curated, isEstimated: false };
  }

  const h = hashRsid(key);
  const chrNum = (h % 22) + 1;
  const isP = ((h >>> 5) & 1) === 0;
  const cen = 0.26 + ((h >>> 8) % 20) * 0.01;
  const armFrac = 0.14 + ((h >>> 12) % 72) * 0.01;
  const pos = isP
    ? Math.max(0.06, cen * (1 - armFrac * 0.85))
    : Math.min(0.94, cen + (1 - cen) * armFrac);
  const bandMajor = 11 + ((h >>> 16) % 24);
  const bandMinor = 1 + ((h >>> 21) % 3);
  const orBump = locus.associations.length > 1 ? 0.24 : 0;
  const effectOr = Number((1.12 + ((h >>> 24) % 22) * 0.01 + orBump).toFixed(2));
  const maf = (8 + ((h >>> 2) % 36) + (((h >>> 7) % 9) * 0.1)).toFixed(1);

  return {
    chromosome: String(chrNum),
    cytoband: `${chrNum}${isP ? 'p' : 'q'}${bandMajor}.${bandMinor}`,
    centromerePos: cen,
    armPosition: Number(pos.toFixed(3)),
    effectOr,
    mafLabel: `${maf}%`,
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
  const maxOr = 2.6;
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

  const clampedOr = Math.max(0.7, Math.min(2.45, effectOr));
  const locusSigma = clampedOr > 1.6 ? 0.34 : 0.27;
  const baseMean = 1.0;
  const baseSigma = 0.23;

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
