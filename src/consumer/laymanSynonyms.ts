import type { CancerEntry, KnowledgeBase, LocusEntry, SearchSuggestion } from '../types/knowledge';
import { getUIText } from '../i18n/localeDicts';
import { executeSearch, extractMultiRsids, normalizeQuery } from '../utils/search';
import { CANCER_SCREENING_META } from './cancerScreeningMeta';

export interface LaymanSynonymEntry {
  terms: string[];
  cancerIds: string[];
}

/** Colloquial words, symptoms and checkup items mapped to the 25 local cancer IDs. */
export const LAYMAN_SYNONYMS: LaymanSynonymEntry[] = [
  { terms: ['抽烟', '抽菸', '吸烟', '吸菸', '二手烟', '烟民', '长期咳嗽', '肺结节', '咯血', '胸闷', 'smoking', 'smoker', 'secondhand smoke', 'cough', 'lung nodule', '喫煙', '흡연', 'tabaco', 'tabac', 'rauchen', 'курение', 'tabagismo'], cancerIds: ['lung_cancer', 'laryngeal_cancer', 'oral_cancer', 'esophageal_cancer'] },
  { terms: ['ct', '低剂量ct', '胸部ct', '胸片', '肺ct', 'ldct', 'low-dose ct', 'chest ct'], cancerIds: ['lung_cancer'] },
  { terms: ['胃镜', '胃鏡', '胃痛', '胃胀', '烧心', '反酸', '幽门螺杆菌', 'hp', 'hp阳性', 'hp感染', 'gastroscopy', 'endoscopy', 'upper endoscopy', 'h. pylori', 'h pylori', 'stomach pain', 'heartburn', '胃カメラ', '위내시경', 'gastroscopia', 'gastroscopie', 'magenspiegelung', 'гастроскопия', 'endoscopia'], cancerIds: ['gastric_cancer'] },
  { terms: ['肠镜', '腸鏡', '大腸鏡', '大肠癌', '结肠癌', '直肠癌', '便血', '肠息肉', '大便隐血', '排便习惯改变', 'colonoscopy', 'fit', 'polyp', 'colon polyp', 'bowel', '大腸カメラ', '대장내시경', 'colonoscopia', 'coloscopie', 'darmspiegelung', 'колоноскопия'], cancerIds: ['colorectal_cancer'] },
  { terms: ['肝癌', '乙肝', '丙肝', '肝硬化', '转氨酶', '甲胎蛋白', 'afp', '脂肪肝', 'hepatitis', 'hbv', 'hcv', 'fatty liver', 'cirrhosis', 'liver ultrasound'], cancerIds: ['liver_cancer'] },
  { terms: ['胰腺癌', '胰腺', 'ca19-9', '上腹痛', '背痛', '新发糖尿病', 'pancreas', 'pancreatitis'], cancerIds: ['pancreatic_cancer'] },
  { terms: ['食管癌', '食道癌', '吞咽困难', '吞咽异物感', '烫食', '腌制食物', 'dysphagia', 'swallowing'], cancerIds: ['esophageal_cancer'] },
  { terms: ['肾癌', '肾脏', '肾结石', '血尿', '腰部肿块', '肾超声', 'kidney', 'renal', 'renal ultrasound'], cancerIds: ['kidney_cancer'] },
  { terms: ['膀胱癌', '膀胱', '尿频', '尿急', '无痛血尿', '泌尿系超声', 'bladder', 'cystoscopy', 'hematuria', 'urinalysis'], cancerIds: ['bladder_cancer'] },
  { terms: ['甲状腺结节', '甲状腺', '脖子肿块', '颈部结节', 'tsh', '甲功', 'thyroid', 'thyroid nodule', 'neck lump'], cancerIds: ['thyroid_cancer'] },
  { terms: ['喉癌', '声音嘶哑', '嗓子哑', '喉镜', '声带', 'hoarseness', 'laryngoscopy'], cancerIds: ['laryngeal_cancer'] },
  { terms: ['口腔癌', '口腔溃疡', '口腔白斑', '舌癌', '槟榔', '口腔黏膜', 'mouth ulcer', 'oral ulcer', 'betel nut'], cancerIds: ['oral_cancer'] },
  { terms: ['白血病', '慢性淋巴细胞白血病', 'cll', '淋巴细胞升高', '血常规异常', 'leukemia', 'cbc', 'lymphocyte'], cancerIds: ['cll'] },
  { terms: ['淋巴瘤', '淋巴结肿大', '淋巴', '盗汗', '不明原因发热', 'lymph node', 'swollen node', 'night sweats'], cancerIds: ['lymphoma'] },
  { terms: ['骨髓瘤', '多发性骨髓瘤', '骨痛', 'm蛋白', '肾功能不全', 'myeloma', 'bone pain'], cancerIds: ['multiple_myeloma'] },
  { terms: ['基底细胞癌', '皮肤癌', '日晒', '面部小疙瘩', '皮肤溃疡', 'skin cancer', 'sun exposure'], cancerIds: ['basal_cell_carcinoma'] },
  { terms: ['脑瘤', '胶质瘤', '头痛', '癫痫', '头晕', '头颅mri', 'brain tumor', 'brain mri', 'seizure'], cancerIds: ['glioma'] },
  { terms: ['鼻咽癌', '鼻塞', '鼻涕带血', '耳鸣', 'eb病毒', '鼻咽镜', 'ebv', 'tinnitus', 'nasopharyngoscopy'], cancerIds: ['nasopharyngeal_cancer'] },
  { terms: ['黑色素瘤', '黑痣', '痣变大', '防晒', '皮肤镜', 'abcde', 'mole', 'dermoscopy', 'sunscreen', 'uv'], cancerIds: ['melanoma'] },
  { terms: ['乳腺癌', '乳癌', '乳腺结节', '乳房肿块', '钼靶', '乳腺超声', 'brca', 'mammogram', 'mammography', 'breast ultrasound', 'breast lump', '乳がん', '유방암', 'cáncer de mama', 'cancer du sein', 'brustkrebs', 'рак груди', 'câncer de mama'], cancerIds: ['breast_cancer', 'male_breast_cancer'] },
  { terms: ['宫颈癌', 'hpv', 'tct', '宫颈筛查', '接触性出血', '宫颈糜烂', 'pap smear', 'cervical screening'], cancerIds: ['cervical_cancer'] },
  { terms: ['卵巢癌', '卵巢囊肿', 'ca125', '腹胀', '盆腔包块', 'ovarian', 'ovarian cyst', 'bloating'], cancerIds: ['ovarian_cancer'] },
  { terms: ['子宫肌瘤', '月经量多', '经期延长', '子宫超声', '下腹坠胀', 'fibroid', 'fibroids', 'heavy period', 'ultrasound'], cancerIds: ['uterine_fibroids', 'breast_cancer', 'thyroid_cancer', 'liver_cancer'] },
  { terms: ['男性乳腺癌', '男性乳房肿块', '乳头溢液', 'male breast'], cancerIds: ['male_breast_cancer'] },
  { terms: ['前列腺癌', '前列腺', 'psa', '排尿困难', '夜尿多', '直肠指检', 'prostate'], cancerIds: ['prostate_cancer'] },
  { terms: ['睾丸癌', '睾丸肿块', '阴囊', '睾丸自检', 'testicular', 'scrotal'], cancerIds: ['testicular_cancer'] },
  { terms: ['体检', '常规体检', '全身检查', '防癌体检', 'checkup', 'routine checkup', 'screening'], cancerIds: [] },
];

export interface LaymanLocusHit {
  locus: LocusEntry;
  /** Genotype the user pasted for this rsID, when present. */
  sampleGenotype?: string;
}

export type LaymanSearchResult =
  | { kind: 'loci'; query: string; hits: LaymanLocusHit[]; unmatchedRsids: string[]; via: 'rsid' }
  | { kind: 'cancers'; query: string; cancers: CancerEntry[]; matchedTerms: string[]; via: 'synonym' | 'cancer' | 'gene' }
  | { kind: 'not_found'; query: string; suggestions: SearchSuggestion[] };

const RSID_TOKEN = /rs\d+/gi;
const GENOTYPE_TOKEN = /^(?:[ACGT]{2}|[ACGT][/\-|][ACGT])$/i;

function findGenotypeAfterRsid(raw: string, rsid: string): string | undefined {
  for (const line of raw.split(/\r?\n/)) {
    const lower = line.toLowerCase();
    const idx = lower.indexOf(rsid.toLowerCase());
    if (idx === -1) continue;
    const tokens = line
      .slice(idx + rsid.length)
      .split(/[\t,;，；\s]+/)
      .map((token) => token.trim())
      .filter(Boolean);
    const genotype = tokens.find((token) => GENOTYPE_TOKEN.test(token));
    if (genotype) return genotype.replace(/[/\-|]/g, '').toUpperCase();
  }
  return undefined;
}

function uniqueCancers(kb: KnowledgeBase, ids: string[]): CancerEntry[] {
  const seen = new Set<string>();
  const out: CancerEntry[] = [];
  for (const id of ids) {
    const cancer = kb.cancers[id];
    if (!cancer || seen.has(id)) continue;
    seen.add(id);
    out.push(cancer);
  }
  return out;
}

function cancerNameMatches(kb: KnowledgeBase, q: string): CancerEntry[] {
  const shortAscii = /^[a-z0-9-]{1,4}$/.test(q);
  return Object.values(kb.cancers).filter((cancer) =>
    [cancer.name, cancer.nameZh, cancer.nameEn, cancer.id].some((name) => {
      const normalized = normalizeQuery(name);
      return shortAscii ? normalized === q : normalized.includes(q);
    })
  );
}

/** Expand the special 体检 entry through the general_checkup metadata flag. */
function generalCheckupCancers(kb: KnowledgeBase): CancerEntry[] {
  return Object.values(CANCER_SCREENING_META)
    .filter((meta) => meta.lifestyleTriggers.includes('general_checkup'))
    .map((meta) => kb.cancers[meta.cancerId])
    .filter((cancer): cancer is CancerEntry => Boolean(cancer));
}

function toSuggestion(cancer: CancerEntry, subtitle: string): SearchSuggestion {
  return { kind: 'cancer', value: cancer.name, label: cancer.name, subtitle };
}

/** Layman-first search: rsID/genotype paste, then common words and cancer names, then gene symbols. */
export function searchLayman(kb: KnowledgeBase, rawQuery: string): LaymanSearchResult {
  const query = rawQuery.trim();
  const q = normalizeQuery(query);

  if (!q) {
    return { kind: 'not_found', query, suggestions: defaultSuggestions(kb) };
  }

  // 1. rsID or pasted report line(s) — reuse the research search engine for canonical lookup.
  const rsidTokens = Array.from(new Set((query.match(RSID_TOKEN) ?? []).map((token) => token.toLowerCase())));
  const multiRsids = extractMultiRsids(query);
  if (rsidTokens.length > 0 || multiRsids) {
    const hits: LaymanLocusHit[] = [];
    const unmatched: string[] = [];
    for (const rsid of rsidTokens) {
      const locus = kb.loci[rsid];
      if (!locus) {
        unmatched.push(rsid);
        continue;
      }
      hits.push({ locus, sampleGenotype: findGenotypeAfterRsid(query, rsid) });
    }
    if (hits.length > 0) return { kind: 'loci', query, hits, unmatchedRsids: unmatched, via: 'rsid' };
  }

  // 2. Cancer names, including partial names such as 乳腺癌.
  const nameMatches = cancerNameMatches(kb, q);
  if (nameMatches.length > 0) {
    return { kind: 'cancers', query, cancers: nameMatches, matchedTerms: [query], via: 'cancer' };
  }

  // 3. Colloquial synonyms, symptoms and checkup items.
  const matchedIds: string[] = [];
  const matchedTerms: string[] = [];
  let matchedScore = -1;
  for (const entry of LAYMAN_SYNONYMS) {
    for (const term of entry.terms) {
      const normalized = normalizeQuery(term);
      const asciiOnly = /^[a-z0-9-]+$/.test(normalized);
      let score = -1;
      if (asciiOnly) {
        // Short Latin abbreviations (CT, TCT, PSA…) must match exactly, never as a substring.
        if (q === normalized) score = 4 + normalized.length;
      } else if (q === normalized) {
        score = 3 + normalized.length;
      } else if (normalized.length >= 2 && q.includes(normalized)) {
        score = 2 + normalized.length;
      } else if (q.length >= 2 && normalized.includes(q)) {
        score = 1 + q.length;
      }
      if (score < 0) continue;
      matchedScore = Math.max(matchedScore, score);
      matchedTerms.push(term);
      if (entry.cancerIds.length === 0) {
        matchedIds.push(...generalCheckupCancers(kb).map((cancer) => cancer.id));
      } else {
        matchedIds.push(...entry.cancerIds);
      }
    }
  }
  if (matchedScore >= 0) {
    const cancers = uniqueCancers(kb, matchedIds);
    if (cancers.length > 0) {
      return { kind: 'cancers', query, cancers, matchedTerms: Array.from(new Set(matchedTerms)), via: 'synonym' };
    }
  }

  // 4. Gene symbol fallback, then exact names through the shared engine.
  const engineResult = executeSearch(kb, query, getUIText('zh'), 'zh');
  if (engineResult.kind === 'gene') {
    return {
      kind: 'cancers',
      query,
      cancers: uniqueCancers(kb, engineResult.gene.cancerIds),
      matchedTerms: [engineResult.gene.gene],
      via: 'gene',
    };
  }
  if (engineResult.kind === 'cancer') {
    return { kind: 'cancers', query, cancers: [engineResult.cancer], matchedTerms: [query], via: 'cancer' };
  }

  // 5. Not found: offer plain-language examples, not technical suggestions.
  return { kind: 'not_found', query, suggestions: defaultSuggestions(kb) };
}

function defaultSuggestions(kb: KnowledgeBase): SearchSuggestion[] {
  const examples: Array<[string, string]> = [
    ['抽烟', 'lung_cancer'],
    ['胃镜', 'gastric_cancer'],
    ['乳腺癌', 'breast_cancer'],
    ['黑色素瘤', 'melanoma'],
  ];
  const out: SearchSuggestion[] = [];
  for (const [term, cancerId] of examples) {
    const cancer = kb.cancers[cancerId];
    if (cancer) out.push(toSuggestion(cancer, `试试搜「${term}」`));
  }
  return out;
}
