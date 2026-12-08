#!/usr/bin/env node
/**
 * Offline verification & enrichment script for OncoLocus 327 loci.
 * Queries:
 *   1. Ensembl GRCh38 Variation REST API + Assembly Karyotype Bands API
 *   2. NHGRI-EBI GWAS Catalog REST API v2 (Associations + Studies)
 * Outputs:
 *   src/data/gwas_catalog_verified.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const KB_PATH = path.join(ROOT, 'src/data/knowledge_zh.json');
const OUT_PATH = path.join(ROOT, 'src/data/gwas_catalog_verified.json');

const VALID_CHRS = new Set([
  '1', '2', '3', '4', '5', '6', '7', '8', '9', '10',
  '11', '12', '13', '14', '15', '16', '17', '18', '19', '20',
  '21', '22', 'X', 'Y',
]);

// Fallback GRCh38 chromosome lengths (bp) and centromere ratios
const FALLBACK_CHR_LEN = {
  '1': 248956422, '2': 242193529, '3': 198295559, '4': 190214555, '5': 181538259,
  '6': 170805979, '7': 159345973, '8': 145138636, '9': 138394717, '10': 133797422,
  '11': 135086622, '12': 133275309, '13': 114364328, '14': 107043718, '15': 101991189,
  '16': 90338345, '17': 83257441, '18': 80373285, '19': 58617616, '20': 64444167,
  '21': 46709983, '22': 50818468, X: 156040895, Y: 57227415,
};

const FALLBACK_CENTROMERE = {
  '1': 0.495, '2': 0.386, '3': 0.463, '4': 0.264, '5': 0.266,
  '6': 0.350, '7': 0.376, '8': 0.312, '9': 0.328, '10': 0.301,
  '11': 0.394, '12': 0.267, '13': 0.155, '14': 0.160, '15': 0.180,
  '16': 0.408, '17': 0.304, '18': 0.229, '19': 0.448, '20': 0.436,
  '21': 0.258, '22': 0.276, X: 0.389, Y: 0.185,
};

// Strict cancer trait whitelists (case-insensitive substring match)
const CANCER_WHITELISTS = {
  lung_cancer: [
    'lung cancer',
    'lung carcinoma',
    'lung adenocarcinoma',
    'non-small cell lung',
    'squamous cell lung',
    'small cell lung',
  ],
  pancreatic_cancer: [
    'pancreatic cancer',
    'pancreatic carcinoma',
    'pancreatic adenocarcinoma',
    'pancreatic ductal',
    'pancreas cancer',
  ],
  colorectal_cancer: [
    'colorectal cancer',
    'colorectal carcinoma',
    'colorectal neoplasm',
    'colon cancer',
    'colon carcinoma',
    'rectal cancer',
    'rectal carcinoma',
  ],
  gastric_cancer: [
    'gastric cancer',
    'gastric carcinoma',
    'gastric adenocarcinoma',
    'stomach cancer',
    'stomach carcinoma',
  ],
  esophageal_cancer: [
    'esophageal cancer',
    'oesophageal cancer',
    'esophageal carcinoma',
    'oesophageal carcinoma',
    'esophageal squamous',
    'oesophageal squamous',
    'esophageal adenocarcinoma',
    'oesophageal adenocarcinoma',
  ],
  liver_cancer: [
    'hepatocellular carcinoma',
    'liver cancer',
    'liver carcinoma',
  ],
  kidney_cancer: [
    'renal cell carcinoma',
    'kidney cancer',
    'kidney carcinoma',
    'renal carcinoma',
  ],
  bladder_cancer: [
    'bladder cancer',
    'bladder carcinoma',
    'urinary bladder',
  ],
  thyroid_cancer: [
    'thyroid cancer',
    'thyroid carcinoma',
  ],
  laryngeal_cancer: [
    'laryngeal cancer',
    'laryngeal carcinoma',
    'larynx cancer',
    'larynx carcinoma',
  ],
  oral_cancer: [
    'oral cancer',
    'oral cavity',
    'oropharyngeal',
    'oral squamous',
    'head and neck squamous',
  ],
  cll: [
    'chronic lymphocytic leukemia',
    'chronic lymphocytic leukaemia',
  ],
  lymphoma: [
    'lymphoma',
    'hodgkin',
    'diffuse large b-cell',
    'follicular lymphoma',
    'non-hodgkin',
  ],
  multiple_myeloma: [
    'multiple myeloma',
    'myeloma',
  ],
  basal_cell_carcinoma: [
    'basal cell carcinoma',
  ],
  glioma: [
    'glioma',
    'glioblastoma',
  ],
  nasopharyngeal_cancer: [
    'nasopharyngeal carcinoma',
    'nasopharyngeal cancer',
  ],
  melanoma: [
    'melanoma',
    'cutaneous melanoma',
  ],
  breast_cancer: [
    'breast cancer',
    'breast carcinoma',
  ],
  cervical_cancer: [
    'cervical cancer',
    'cervical carcinoma',
    'cervix cancer',
    'cervix carcinoma',
  ],
  ovarian_cancer: [
    'ovarian cancer',
    'ovarian carcinoma',
    'epithelial ovarian',
  ],
  uterine_fibroids: [
    'uterine fibroid',
    'uterine leiomyoma',
    'leiomyoma',
  ],
  male_breast_cancer: [
    'male breast cancer',
    'breast cancer',
    'breast carcinoma',
  ],
  prostate_cancer: [
    'prostate cancer',
    'prostate carcinoma',
  ],
  testicular_cancer: [
    'testicular germ cell',
    'testicular cancer',
    'testicular tumor',
    'testicular tumour',
  ],
};

const COMPLEMENT = { A: 'T', T: 'A', C: 'G', G: 'C' };

const SUP_DIGITS = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '-': '⁻',
};

function toSuperscript(num) {
  return String(num)
    .split('')
    .map((ch) => SUP_DIGITS[ch] ?? ch)
    .join('');
}

function formatPValue(mantissa, exp) {
  let m = Number(mantissa);
  let e = Number(exp);
  if (!Number.isFinite(m) || m <= 0 || !Number.isFinite(e)) return null;
  while (m >= 10) {
    m /= 10;
    e += 1;
  }
  while (m < 1) {
    m *= 10;
    e -= 1;
  }
  return `${m.toFixed(2)} × 10${toSuperscript(e)}`;
}

function formatCi95(assoc) {
  const lo = Number(assoc.ci_lower);
  const hi = Number(assoc.ci_upper);
  if (Number.isFinite(lo) && Number.isFinite(hi) && lo > 0 && hi > 0 && lo <= hi) {
    return `${lo.toFixed(2)}–${hi.toFixed(2)}`;
  }
  if (typeof assoc.range === 'string') {
    const m = assoc.range.match(/([\d.]+)\s*[-–—]\s*([\d.]+)/);
    if (m) {
      const a = parseFloat(m[1]);
      const b = parseFloat(m[2]);
      if (Number.isFinite(a) && Number.isFinite(b) && a > 0 && b > 0 && a <= b) {
        return `${a.toFixed(2)}–${b.toFixed(2)}`;
      }
    }
  }
  return '—';
}

function formatMaf(maf) {
  if (maf == null || !Number.isFinite(Number(maf))) return undefined;
  const pct = Number(maf) * 100;
  if (pct <= 0) return undefined;
  return pct < 1 ? `${pct.toFixed(2)}%` : `${pct.toFixed(1)}%`;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function round3(v) {
  return Math.round(v * 1000) / 1000;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJsonWithRetry(url, options = {}, retries = 4) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        ...options,
        headers: {
          Accept: 'application/json',
          ...(options.headers || {}),
        },
      });
      if (res.status === 404) return null;
      if (res.status === 429 || res.status >= 500) {
        lastErr = new Error(`HTTP ${res.status} for ${url}`);
        const retryAfter = Number(res.headers.get('Retry-After') || 0);
        const waitMs = Math.max(retryAfter * 1000, 800 * Math.pow(2, attempt));
        await sleep(waitMs);
        continue;
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      return await res.json();
    } catch (err) {
      lastErr = err instanceof Error ? err : new Error(String(err));
      if (attempt < retries) {
        await sleep(600 * Math.pow(2, attempt));
      }
    }
  }
  throw lastErr || new Error(`Failed to fetch ${url}`);
}

function mapAncestry(initialSampleSize, replicationSampleSize) {
  const text = `${initialSampleSize || ''} ${replicationSampleSize || ''}`.toLowerCase();
  const hasChinese = /\bchinese\b|\bhan\b/.test(text);
  const hasJapanese = /\bjapanese\b/.test(text);
  const hasEastAsian = /east asian|korean|chinese|japanese|taiwanese|singapore/.test(text);
  const hasEuropean = /european|british|finnish|icelandic|dutch|swedish|german|french|italian|spanish|danish|norwegian|polish|uk biobank/.test(text);
  const hasOther = /african|hispanic|latino|south asian|native american|ancestry/.test(text);

  if (hasEastAsian && hasEuropean) return 'Multi-ethnic (East Asian & European)';
  if (hasChinese && !hasJapanese) return 'East Asian (Chinese)';
  if (hasJapanese && !hasChinese) return 'East Asian (Japanese)';
  if (hasEastAsian) return 'East Asian (Meta-analysis)';
  if (hasEuropean && !/\bafrican\b|\bhispanic\b|\bsouth asian\b/.test(text)) return 'European';
  if (hasOther) return 'Multi-ethnic (Meta-analysis)';
  return 'Multi-ethnic (Meta-analysis)';
}

function ancestryPriority(ancestry) {
  if (ancestry === 'East Asian (Chinese)') return 4;
  if (ancestry === 'East Asian (Japanese)' || ancestry === 'East Asian (Meta-analysis)') return 3;
  if (ancestry === 'Multi-ethnic (East Asian & European)') return 2;
  return 1;
}

function matchesCancerWhitelist(cancerId, assoc) {
  const whitelist = CANCER_WHITELISTS[cancerId];
  if (!whitelist) return false;

  const traits = [
    ...(Array.isArray(assoc.reported_trait) ? assoc.reported_trait : []),
    ...(Array.isArray(assoc.efo_traits) ? assoc.efo_traits.map((t) => t.efo_trait || '') : []),
  ]
    .map((s) => String(s).trim().toLowerCase())
    .filter(Boolean);

  if (traits.length === 0) return false;

  // Exclude explicit pan-cancer / pleiotropy records
  if (traits.some((t) => /pleiotropy|pan-cancer|multiple cancers/.test(t))) {
    // Only allow if another trait string specifically names the cancer
    const nonPanTraits = traits.filter((t) => !/pleiotropy|pan-cancer|multiple cancers/.test(t));
    if (!nonPanTraits.some((t) => whitelist.some((kw) => t.includes(kw)))) {
      return false;
    }
  }

  return traits.some((t) => whitelist.some((kw) => t.includes(kw)));
}

function resolveAlleles(rawEffectAllele, ensemblAlleles) {
  const ea = String(rawEffectAllele || '').trim().toUpperCase();
  if (!/^[ACGT]$/.test(ea)) return null;
  if (!Array.isArray(ensemblAlleles) || ensemblAlleles.length < 2) return null;

  // Direct match on plus strand
  if (ensemblAlleles.includes(ea)) {
    const others = ensemblAlleles.filter((a) => a !== ea);
    if (others.length === 1) {
      return { effectAllele: ea, nonEffectAllele: others[0] };
    }
    // Multiallelic: use Ensembl ref allele if it's not EA
    if (ensemblAlleles[0] !== ea) {
      return { effectAllele: ea, nonEffectAllele: ensemblAlleles[0] };
    }
    return { effectAllele: ea, nonEffectAllele: others[0] };
  }

  // Try complement alignment only for non-palindromic biallelic variants
  if (ensemblAlleles.length === 2) {
    const [a0, a1] = ensemblAlleles;
    const isPalindromic = COMPLEMENT[a0] === a1;
    if (!isPalindromic) {
      const compEa = COMPLEMENT[ea];
      if (ensemblAlleles.includes(compEa)) {
        const nea = a0 === compEa ? a1 : a0;
        return { effectAllele: compEa, nonEffectAllele: nea };
      }
    }
  }

  return null;
}

function extractEffectAlleleFromAssoc(assoc, rsidLower) {
  if (Array.isArray(assoc.snp_allele)) {
    const hit = assoc.snp_allele.find(
      (s) => s?.rs_id && String(s.rs_id).toLowerCase() === rsidLower
    );
    if (hit?.effect_allele && /^[ACGT]$/i.test(hit.effect_allele)) {
      return hit.effect_allele.toUpperCase();
    }
  }
  if (Array.isArray(assoc.snp_effect_allele)) {
    for (const item of assoc.snp_effect_allele) {
      const m = String(item).match(/^(rs\d+)-([ACGT])$/i);
      if (m && m[1].toLowerCase() === rsidLower) {
        return m[2].toUpperCase();
      }
    }
  }
  return null;
}

async function runPool(items, concurrency, worker) {
  let idx = 0;
  const runners = Array.from({ length: concurrency }, async () => {
    while (idx < items.length) {
      const current = idx++;
      await worker(items[current], current);
    }
  });
  await Promise.all(runners);
}

async function main() {
  const kb = JSON.parse(fs.readFileSync(KB_PATH, 'utf8'));
  const lociEntries = Object.values(kb.loci);
  const rsids = lociEntries.map((l) => l.rsid.toLowerCase());

  console.log(`Loaded ${rsids.length} loci from knowledge_zh.json.`);

  // ── Step 1: Ensembl GRCh38 Variation batch fetch ─────────────────────────
  console.log('Step 1a: Fetching Ensembl GRCh38 variation mappings...');
  const ensemblRaw = {};
  const batchSize = 170;
  for (let i = 0; i < rsids.length; i += batchSize) {
    const batch = rsids.slice(i, i + batchSize);
    const data = await fetchJsonWithRetry('https://rest.ensembl.org/variation/homo_sapiens', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: batch }),
    });
    if (data) Object.assign(ensemblRaw, data);
    console.log(`  Ensembl batch ${Math.floor(i / batchSize) + 1}: received ${Object.keys(data || {}).length} entries`);
  }

  // Extract primary chromosome mappings & collect needed chromosomes
  const ensemblParsed = {};
  const neededChrs = new Set();

  for (const rsid of rsids) {
    const rec = ensemblRaw[rsid] || ensemblRaw[rsid.toUpperCase()];
    if (!rec || !Array.isArray(rec.mappings)) continue;

    const primary = rec.mappings.find(
      (m) =>
        m.coord_system === 'chromosome' &&
        VALID_CHRS.has(m.seq_region_name) &&
        (!m.assembly_name || m.assembly_name === 'GRCh38')
    );
    if (!primary) continue;

    const chr = primary.seq_region_name;
    neededChrs.add(chr);

    let alleles = String(primary.allele_string || '')
      .split('/')
      .map((a) => a.trim().toUpperCase())
      .filter((a) => /^[ACGT]$/.test(a));

    if (primary.strand === -1 && alleles.length > 0) {
      alleles = alleles.map((a) => COMPLEMENT[a] || a);
    }

    ensemblParsed[rsid] = {
      chromosome: chr,
      start: Number(primary.start),
      alleles,
      mafLabel: formatMaf(rec.MAF),
    };
  }

  console.log(`Step 1b: Fetching GRCh38 karyotype bands for ${neededChrs.size} chromosomes...`);
  const chrInfo = {};
  for (const chr of Array.from(neededChrs).sort()) {
    const data = await fetchJsonWithRetry(
      `https://rest.ensembl.org/info/assembly/homo_sapiens/${chr}?bands=1`
    );
    if (data) {
      const length = Number(data.length) || FALLBACK_CHR_LEN[chr];
      const bands = Array.isArray(data.karyotype_band) ? data.karyotype_band : [];
      const acenBands = bands.filter((b) => b.stain === 'acen');
      let centromerePos = FALLBACK_CENTROMERE[chr] ?? 0.35;
      if (acenBands.length > 0 && length > 0) {
        const minStart = Math.min(...acenBands.map((b) => Number(b.start)));
        const maxEnd = Math.max(...acenBands.map((b) => Number(b.end)));
        centromerePos = round3(clamp(((minStart + maxEnd) / 2) / length, 0.05, 0.95));
      }
      chrInfo[chr] = { length, bands, centromerePos };
    }
  }

  // Resolve cytobands
  let cytobandHits = 0;
  for (const rsid of rsids) {
    const p = ensemblParsed[rsid];
    if (!p) continue;
    const info = chrInfo[p.chromosome];
    const chrLen = info?.length || FALLBACK_CHR_LEN[p.chromosome];
    p.centromerePos = info?.centromerePos ?? FALLBACK_CENTROMERE[p.chromosome] ?? 0.35;
    p.armPosition = chrLen ? round3(clamp(p.start / chrLen, 0.02, 0.98)) : 0.5;
    const band = info?.bands?.find((b) => p.start >= b.start && p.start <= b.end);
    if (band?.id) {
      p.cytoband = `${p.chromosome}${band.id}`;
      cytobandHits++;
    } else {
      p.cytoband = '';
    }
  }
  console.log(`  GRCh38 cytoband resolved: ${cytobandHits}/${rsids.length}`);

  // ── Step 2: NHGRI-EBI GWAS Catalog REST API v2 ───────────────────────────
  console.log('Step 2: Querying GWAS Catalog REST API v2 across 327 rsIDs (concurrency=4)...');
  const gwasAssocsByRsid = new Map();
  let completed = 0;

  await runPool(rsids, 4, async (rsid) => {
    try {
      const firstPage = await fetchJsonWithRetry(
        `https://www.ebi.ac.uk/gwas/rest/api/v2/associations?rs_id=${encodeURIComponent(rsid)}&size=100`
      );
      let all = firstPage?._embedded?.associations ? [...firstPage._embedded.associations] : [];
      const totalPages = Math.min(firstPage?.page?.totalPages ?? 1, 5);
      for (let page = 1; page < totalPages; page++) {
        const nextPage = await fetchJsonWithRetry(
          `https://www.ebi.ac.uk/gwas/rest/api/v2/associations?rs_id=${encodeURIComponent(rsid)}&size=100&page=${page}`
        );
        if (nextPage?._embedded?.associations) {
          all.push(...nextPage._embedded.associations);
        }
      }
      gwasAssocsByRsid.set(rsid, all);
    } catch (err) {
      console.warn(`  [warn] GWAS fetch failed for ${rsid}: ${err?.message || err}`);
      gwasAssocsByRsid.set(rsid, []);
    } finally {
      completed++;
      if (completed % 50 === 0 || completed === rsids.length) {
        console.log(`  GWAS associations progress: ${completed}/${rsids.length}`);
      }
    }
  });

  // Cache studies for candidate associations that pass trait + field validation
  const studyCache = new Map();
  const neededStudyIds = new Set();

  const candidatesByPair = new Map(); // `${rsid}|${cancerId}` -> array of pre-validated items

  for (const locus of lociEntries) {
    const rsid = locus.rsid.toLowerCase();
    const ens = ensemblParsed[rsid];
    const assocs = gwasAssocsByRsid.get(rsid) || [];
    if (!ens || assocs.length === 0) continue;

    for (const locusAssoc of locus.associations || []) {
      const cancerId = locusAssoc.cancerId;
      const validCandidates = [];

      for (const a of assocs) {
        if (a.multi_snp_haplotype || a.snp_interaction) continue;
        if (!matchesCancerWhitelist(cancerId, a)) continue;

        const orVal = Number(a.or_per_copy_num);
        if (!Number.isFinite(orVal) || orVal <= 0 || orVal > 20) continue;

        const mantissa = Number(a.pvalue_mantissa);
        const exp = Number(a.pvalue_exponent);
        const pValueStr = formatPValue(mantissa, exp);
        if (!pValueStr) continue;

        const pubmedId = String(a.pubmed_id || '').trim();
        if (!pubmedId) continue;

        const rawEa = extractEffectAlleleFromAssoc(a, rsid);
        const aligned = resolveAlleles(rawEa, ens.alleles);
        if (!aligned) continue;

        const ci95 = formatCi95(a);
        const negLog10 = -(Math.log10(mantissa) + exp);
        if (!Number.isFinite(negLog10)) continue;

        if (a.accession_id) neededStudyIds.add(a.accession_id);

        validCandidates.push({
          accessionId: a.accession_id || '',
          effectAllele: aligned.effectAllele,
          nonEffectAllele: aligned.nonEffectAllele,
          effectOr: Number(orVal.toFixed(2)),
          ci95,
          pValue: pValueStr,
          citation: `PMID: ${pubmedId}`,
          negLog10,
        });
      }

      if (validCandidates.length > 0) {
        candidatesByPair.set(`${rsid}|${cancerId}`, validCandidates);
      }
    }
  }

  console.log(`Step 2b: Fetching ${neededStudyIds.size} unique GWAS study metadata records...`);
  let studyDone = 0;
  await runPool(Array.from(neededStudyIds), 8, async (accId) => {
    try {
      const study = await fetchJsonWithRetry(
        `https://www.ebi.ac.uk/gwas/rest/api/v2/studies/${encodeURIComponent(accId)}`
      );
      if (study) studyCache.set(accId, study);
    } catch (err) {
      console.warn(`  [warn] Study fetch failed for ${accId}: ${err.message}`);
    } finally {
      studyDone++;
      if (studyDone % 50 === 0 || studyDone === neededStudyIds.size) {
        console.log(`  Studies progress: ${studyDone}/${neededStudyIds.size}`);
      }
    }
  });

  // ── Step 3: Build final verified dataset ─────────────────────────────────
  const verified = {};
  const cancerStats = {};

  for (const cid of Object.keys(kb.cancers)) {
    cancerStats[cid] = { total: 0, enriched: 0 };
  }

  for (const locus of lociEntries) {
    const rsid = locus.rsid.toLowerCase();
    const ens = ensemblParsed[rsid];
    if (!ens || !ens.chromosome || !ens.cytoband) continue;

    const perCancer = {};
    for (const locusAssoc of locus.associations || []) {
      const cid = locusAssoc.cancerId;
      if (cancerStats[cid]) cancerStats[cid].total += 1;

      const list = candidatesByPair.get(`${rsid}|${cid}`);
      if (!list || list.length === 0) continue;

      const enrichedList = list.map((item) => {
        const study = item.accessionId ? studyCache.get(item.accessionId) : null;
        const ancestry = mapAncestry(
          study?.initial_sample_size,
          study?.replication_sample_size
        );
        return {
          ...item,
          ancestry,
          ancPriority: ancestryPriority(ancestry),
          hasCi: item.ci95 !== '—' ? 1 : 0,
        };
      });

      enrichedList.sort((a, b) => {
        if (b.ancPriority !== a.ancPriority) return b.ancPriority - a.ancPriority;
        if (b.hasCi !== a.hasCi) return b.hasCi - a.hasCi;
        return b.negLog10 - a.negLog10;
      });

      const best = enrichedList[0];
      perCancer[cid] = {
        effectAllele: best.effectAllele,
        nonEffectAllele: best.nonEffectAllele,
        effectOr: best.effectOr,
        ci95: best.ci95,
        pValue: best.pValue,
        ancestry: best.ancestry,
        citation: best.citation,
      };
      if (cancerStats[cid]) cancerStats[cid].enriched += 1;
    }

    const record = {
      chromosome: ens.chromosome,
      cytoband: ens.cytoband,
      centromerePos: ens.centromerePos,
      armPosition: ens.armPosition,
    };
    if (ens.mafLabel) record.mafLabel = ens.mafLabel;
    if (Object.keys(perCancer).length > 0) record.perCancer = perCancer;

    verified[rsid] = record;
  }

  // Count associations for loci that didn't even have cytobands (for accurate totals)
  for (const locus of lociEntries) {
    const rsid = locus.rsid.toLowerCase();
    if (verified[rsid]) continue;
    for (const locusAssoc of locus.associations || []) {
      const cid = locusAssoc.cancerId;
      if (cancerStats[cid]) cancerStats[cid].total += 1;
    }
  }

  fs.writeFileSync(OUT_PATH, JSON.stringify(verified, null, 2) + '\n', 'utf8');
  console.log(`\nWrote ${Object.keys(verified).length} verified loci to ${path.relative(ROOT, OUT_PATH)}.`);

  // Print audit report
  console.log('\n=== Coverage Audit Report ===');
  console.log(`GRCh38 Cytoband Coverage: ${Object.keys(verified).length} / ${rsids.length}`);
  let totalAssoc = 0;
  let totalEnriched = 0;
  for (const [cid, st] of Object.entries(cancerStats)) {
    totalAssoc += st.total;
    totalEnriched += st.enriched;
    console.log(`  ${cid.padEnd(24)} ${String(st.enriched).padStart(2)} / ${String(st.total).padStart(2)}`);
  }
  console.log(`Total GWAS Evidence Enriched: ${totalEnriched} / ${totalAssoc}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
