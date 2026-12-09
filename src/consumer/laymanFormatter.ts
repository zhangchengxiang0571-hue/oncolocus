import type { RiskLevel } from '../types/knowledge';
import type { LocaleCode } from '../i18n/locales';

export interface RiskToneMeta {
  label: string;
  shortLabel: string;
  color: string;
  soft: string;
  border: string;
}

/** Monochrome-first risk palette: restrained dot accents on pure white/neutral surfaces. */
export const RISK_TONE_META: Record<RiskLevel, RiskToneMeta> = {
  increased: { label: '重点关注（建议结合体检筛查）', shortLabel: '重点关注', color: '#111113', soft: '#FFFFFF', border: 'rgba(15,17,21,0.12)' },
  decreased: { label: '保护倾向', shortLabel: '保护倾向', color: '#52525B', soft: '#FFFFFF', border: 'rgba(15,17,21,0.10)' },
  normal: { label: '常规', shortLabel: '常规', color: '#71717A', soft: '#FFFFFF', border: 'rgba(15,17,21,0.10)' },
  unannotated: { label: '未标注', shortLabel: '未标注', color: '#9CA3AF', soft: '#FAFAFA', border: 'rgba(15,17,21,0.08)' },
};

const RISK_TONE_TW: Record<RiskLevel, { label: string; shortLabel: string }> = {
  increased: { label: '重點關注（建議結合健檢篩查）', shortLabel: '重點關注' },
  decreased: { label: '保護傾向', shortLabel: '保護傾向' },
  normal: { label: '常規', shortLabel: '常規' },
  unannotated: { label: '未標註', shortLabel: '未標註' },
};

const RISK_TONE_EN: Record<RiskLevel, { label: string; shortLabel: string }> = {
  increased: { label: 'Pay attention (discuss screening)', shortLabel: 'Attention' },
  decreased: { label: 'Protective tendency', shortLabel: 'Protective' },
  normal: { label: 'Routine', shortLabel: 'Routine' },
  unannotated: { label: 'Unannotated', shortLabel: 'Unannotated' },
};

const RISK_TONE_LOCALES: Record<LocaleCode, Record<RiskLevel, { label: string; shortLabel: string }>> = {
  zh: RISK_TONE_META,
  'zh-TW': RISK_TONE_TW,
  en: RISK_TONE_EN,
  ja: {
    increased: { label: '重点的に確認（検診を相談）', shortLabel: '注目項目' },
    decreased: { label: '保護傾向', shortLabel: '保護傾向' },
    normal: { label: '通常', shortLabel: '通常' },
    unannotated: { label: '未記載', shortLabel: '未記載' },
  },
  ko: {
    increased: { label: '집중 확인(검진 상담 권장)', shortLabel: '집중 확인' },
    decreased: { label: '보호 경향', shortLabel: '보호 경향' },
    normal: { label: '일반', shortLabel: '일반' },
    unannotated: { label: '미표기', shortLabel: '미표기' },
  },
  es: {
    increased: { label: 'Atención prioritaria (consultar cribado)', shortLabel: 'Prioritario' },
    decreased: { label: 'Tendencia protectora', shortLabel: 'Protector' },
    normal: { label: 'Rutina', shortLabel: 'Rutina' },
    unannotated: { label: 'Sin anotación', shortLabel: 'Sin datos' },
  },
  fr: {
    increased: { label: 'À surveiller (discuter dépistage)', shortLabel: 'À surveiller' },
    decreased: { label: 'Tendance protectrice', shortLabel: 'Protecteur' },
    normal: { label: 'Routine', shortLabel: 'Routine' },
    unannotated: { label: 'Non annoté', shortLabel: 'Non annoté' },
  },
  de: {
    increased: { label: 'Fokusbereich (Vorsorge besprechen)', shortLabel: 'Fokus' },
    decreased: { label: 'Schützende Tendenz', shortLabel: 'Schützend' },
    normal: { label: 'Routine', shortLabel: 'Routine' },
    unannotated: { label: 'Nicht annotiert', shortLabel: 'Ohne Angabe' },
  },
  ru: {
    increased: { label: 'Требует внимания (обсудить скрининг)', shortLabel: 'Внимание' },
    decreased: { label: 'Защитная тенденция', shortLabel: 'Защитный' },
    normal: { label: 'Обычный', shortLabel: 'Обычный' },
    unannotated: { label: 'Без аннотации', shortLabel: 'Нет данных' },
  },
  pt: {
    increased: { label: 'Atenção (discutir rastreamento)', shortLabel: 'Em foco' },
    decreased: { label: 'Tendência protetora', shortLabel: 'Protetor' },
    normal: { label: 'Rotina', shortLabel: 'Rotina' },
    unannotated: { label: 'Sem anotação', shortLabel: 'Sem dados' },
  },
};

export function getRiskToneMeta(level: RiskLevel, lang: LocaleCode = 'zh'): RiskToneMeta {
  const base = RISK_TONE_META[level];
  const text = RISK_TONE_LOCALES[lang][level];
  return { ...base, label: text.label, shortLabel: text.shortLabel };
}

export function getRiskToneLabel(level: RiskLevel, lang: LocaleCode = 'zh', short = false): string {
  const tone = getRiskToneMeta(level, lang);
  return short ? tone.shortLabel : tone.label;
}

export type OddsRatioTone = 'notable' | 'slight' | 'average' | 'protective' | 'unknown';

export interface OddsRatioDescription {
  tone: OddsRatioTone;
  multiple: number | null;
  headline: string;
  detail: string;
}

const OR_COPY: Record<
  LocaleCode,
  {
    unknownHeadline: string;
    unknownDetail: string;
    notableHeadline: (f: string) => string;
    notableDetail: (f: string) => string;
    slightHeadline: (f: string) => string;
    slightDetail: string;
    protectiveHeadline: (f: string) => string;
    protectiveDetail: string;
    averageHeadline: (f: string) => string;
    averageDetail: string;
  }
> = {
  zh: {
    unknownHeadline: '暂无可引用的人群风险数据',
    unknownDetail: '这项位点还没有收录可公开引用的人群研究数据，不能据此判断风险高低；请以医生解读为准。',
    notableHeadline: (f) => `相对风险约 ${f} 倍`,
    notableDetail: (f) => `在人群研究中，携带这个基因型的人患该癌种的风险明显高于平均水平（约 ${f} 倍）。这提示值得和医生讨论筛查，但不代表一定会患病。`,
    slightHeadline: (f) => `略高于平均水平（约 ${f} 倍）`,
    slightDetail: '这属于常见的微弱遗传差异，多数人不会有明显感觉；把它当作提醒自己做好常规体检即可。',
    protectiveHeadline: (f) => `略低于平均水平（约 ${f} 倍）`,
    protectiveDetail: '研究提示一定的保护倾向，但保护并不等于绝对不会患病，健康习惯仍然重要。',
    averageHeadline: (f) => `与平均水平大致相当（约 ${f} 倍）`,
    averageDetail: '这个位点的常见差异与人群平均风险接近，按常规体检节奏关注即可。',
  },
  'zh-TW': {
    unknownHeadline: '暫無可引用的人群風險數據',
    unknownDetail: '此位點尚未收錄可公開引用的人群研究數據，不能據此判斷風險高低；請以醫師解讀為準。',
    notableHeadline: (f) => `相對風險約 ${f} 倍`,
    notableDetail: (f) => `在人群研究中，攜帶此基因型者的患病風險高於平均水平（約 ${f} 倍）。這提示值得與醫師討論篩查，但不代表一定會患病。`,
    slightHeadline: (f) => `略高於平均水平（約 ${f} 倍）`,
    slightDetail: '這屬於常見的微弱遺傳差異，多數人不會有明顯感覺；把它當作提醒自己做好常規健檢即可。',
    protectiveHeadline: (f) => `略低於平均水平（約 ${f} 倍）`,
    protectiveDetail: '研究提示一定的保護傾向，但保護並不等於絕對不會患病，健康習慣仍然重要。',
    averageHeadline: (f) => `與平均水平大致相當（約 ${f} 倍）`,
    averageDetail: '這個位點的常見差異與人群平均風險接近，依常規健檢節奏關注即可。',
  },
  en: {
    unknownHeadline: 'No citable population risk data',
    unknownDetail: 'No public population study data is recorded for this locus yet. It cannot indicate higher or lower risk; rely on your doctor’s interpretation.',
    notableHeadline: (f) => `Relative risk ~${f}×`,
    notableDetail: (f) => `In population studies, carriers of this genotype showed higher relative risk (~${f}× average). This suggests discussing screening with your doctor, not a diagnosis.`,
    slightHeadline: (f) => `Slightly above average (~${f}×)`,
    slightDetail: 'This is a common mild genetic difference; treat it as a gentle reminder to keep up with routine checkups.',
    protectiveHeadline: (f) => `Slightly below average (~${f}×)`,
    protectiveDetail: 'Studies suggest a modest protective tendency, though healthy habits and regular screening still matter.',
    averageHeadline: (f) => `Roughly average (~${f}×)`,
    averageDetail: 'This common variant is close to population average risk; follow routine screening intervals.',
  },
  ja: {
    unknownHeadline: '引用可能な集団リスクデータなし',
    unknownDetail: 'この遺伝子座の公開集団研究データは未収録です。リスクの高低は判定できないため、医師の判断を優先してください。',
    notableHeadline: (f) => `相対リスク 約 ${f} 倍`,
    notableDetail: (f) => `集団研究では平均より高い相対リスク（約 ${f} 倍）が報告されています。検診について医師へ相談する目安であり、発症確定ではありません。`,
    slightHeadline: (f) => `平均よりやや高め（約 ${f} 倍）`,
    slightDetail: 'よくある軽微な遺伝的違いです。定期健診を継続するきっかけとして捉えてください。',
    protectiveHeadline: (f) => `平均よりやや低め（約 ${f} 倍）`,
    protectiveDetail: '穏やかな保護傾向が示唆されていますが、発症しない保証ではないため生活習慣と検診が大切です。',
    averageHeadline: (f) => `ほぼ平均的（約 ${f} 倍）`,
    averageDetail: '集団の平均リスクに近いため、年齢に応じた通常の間隔で検診を受けてください。',
  },
  ko: {
    unknownHeadline: '인용 가능한 인구집단 위험 데이터 없음',
    unknownDetail: '이 유전자좌에 대한 공개 연구 데이터가 아직 없습니다. 위험 높낮이를 판단할 수 없으므로 의사의 해석을 따르세요.',
    notableHeadline: (f) => `상대 위험 약 ${f}배`,
    notableDetail: (f) => `인구집단 연구에서 평균보다 높은 상대 위험(약 ${f}배)이 보고되었습니다. 진단이 아니라 검진 상담의 참고 지표입니다.`,
    slightHeadline: (f) => `평균보다 약간 높음(약 ${f}배)`,
    slightDetail: '흔한 경미한 유전적 차이입니다. 정기검진을 챙기는 가벼운 알림으로 참고하세요.',
    protectiveHeadline: (f) => `평균보다 약간 낮음(약 ${f}배)`,
    protectiveDetail: '완만한 보호 경향이 시사되지만 건강한 습관과 정기검진은 여전히 중요합니다.',
    averageHeadline: (f) => `평균 수준(약 ${f}배)`,
    averageDetail: '일반 인구 평균 위험과 비슷하므로 연령별 정기검진 주기를 따르면 됩니다.',
  },
  es: {
    unknownHeadline: 'Sin datos poblacionales citables',
    unknownDetail: 'Aún no hay datos de estudios poblacionales para este locus; confía en la valoración de tu médico.',
    notableHeadline: (f) => `Riesgo relativo ~${f}×`,
    notableDetail: (f) => `Los estudios poblacionales muestran un riesgo relativo superior a la media (~${f}×). Es un motivo para comentar el cribado con tu médico, no un diagnóstico.`,
    slightHeadline: (f) => `Ligeramente sobre la media (~${f}×)`,
    slightDetail: 'Es una variación genética leve frecuente; tómalo como recordatorio para mantener tus chequeos rutinarios.',
    protectiveHeadline: (f) => `Ligeramente bajo la media (~${f}×)`,
    protectiveDetail: 'Los estudios sugieren una ligera tendencia protectora, pero los hábitos saludables y el cribado siguen siendo clave.',
    averageHeadline: (f) => `Cerca de la media (~${f}×)`,
    averageDetail: 'Esta variante se sitúa cerca del riesgo promedio; sigue los intervalos habituales de revisión.',
  },
  fr: {
    unknownHeadline: 'Aucune donnée populationnelle citable',
    unknownDetail: 'Aucune donnée d’étude publique n’est enregistrée pour ce locus ; fiez-vous à l’avis de votre médecin.',
    notableHeadline: (f) => `Risque relatif ~${f}×`,
    notableDetail: (f) => `Les études indiquent un risque relatif supérieur à la moyenne (~${f}×). Cela invite à discuter du dépistage avec votre médecin, sans constituer un diagnostic.`,
    slightHeadline: (f) => `Légèrement au-dessus de la moyenne (~${f}×)`,
    slightDetail: 'Il s’agit d’une variation génétique modérée courante ; considérez-la comme un rappel pour vos bilans réguliers.',
    protectiveHeadline: (f) => `Légèrement sous la moyenne (~${f}×)`,
    protectiveDetail: 'Les études suggèrent une légère tendance protectrice, mais l’hygiène de vie et le dépistage restent essentiels.',
    averageHeadline: (f) => `Proche de la moyenne (~${f}×)`,
    averageDetail: 'Cette variante est proche du risque moyen ; suivez le calendrier habituel de dépistage.',
  },
  de: {
    unknownHeadline: 'Keine zitierbaren Populationsdaten',
    unknownDetail: 'Für diesen Locus liegen noch keine öffentlichen Populationsdaten vor; bitte ärztlich einordnen lassen.',
    notableHeadline: (f) => `Relatives Risiko ~${f}×`,
    notableDetail: (f) => `Studien zeigen ein erhöhtes relatives Risiko (~${f}× Durchschnitt). Das ist ein Anlass für ein Vorsorgegespräch, keine Diagnose.`,
    slightHeadline: (f) => `Leicht über dem Durchschnitt (~${f}×)`,
    slightDetail: 'Eine häufige, milde genetische Variante – als sanfte Erinnerung an regelmäßige Check-ups verstehen.',
    protectiveHeadline: (f) => `Leicht unter dem Durchschnitt (~${f}×)`,
    protectiveDetail: 'Studien deuten auf eine leichte Schutzwirkung hin; gesunde Gewohnheiten und Vorsorge bleiben dennoch wichtig.',
    averageHeadline: (f) => `Ungefähr durchschnittlich (~${f}×)`,
    averageDetail: 'Diese Variante liegt nahe am Bevölkerungsdurchschnitt; halten Sie reguläre Vorsorgeintervalle ein.',
  },
  ru: {
    unknownHeadline: 'Нет цитируемых популяционных данных',
    unknownDetail: 'По этому локусу пока нет опубликованных данных популяционных исследований; ориентируйтесь на мнение врача.',
    notableHeadline: (f) => `Относительный риск ~${f}×`,
    notableDetail: (f) => `Популяционные исследования отмечают повышенный относительный риск (~${f}×). Это повод обсудить скрининг с врачом, а не диагноз.`,
    slightHeadline: (f) => `Немного выше среднего (~${f}×)`,
    slightDetail: 'Частое умеренное генетическое отличие; рассматривайте его как напоминание о плановых осмотрах.',
    protectiveHeadline: (f) => `Немного ниже среднего (~${f}×)`,
    protectiveDetail: 'Исследования указывают на умеренную защитную тенденцию, но здоровый образ жизни и скрининг по-прежнему важны.',
    averageHeadline: (f) => `Близко к среднему (~${f}×)`,
    averageDetail: 'Риск близок к среднему по популяции; придерживайтесь стандартного графика осмотров.',
  },
  pt: {
    unknownHeadline: 'Sem dados populacionais citáveis',
    unknownDetail: 'Ainda não há dados públicos de estudos populacionais para este locus; siga a orientação do seu médico.',
    notableHeadline: (f) => `Risco relativo ~${f}×`,
    notableDetail: (f) => `Estudos populacionais indicam risco relativo acima da média (~${f}×). É um sinal para discutir rastreamento com seu médico, não um diagnóstico.`,
    slightHeadline: (f) => `Levemente acima da média (~${f}×)`,
    slightDetail: 'É uma variação genética leve comum; use como lembrete para manter seus check-ups em dia.',
    protectiveHeadline: (f) => `Levemente abaixo da média (~${f}×)`,
    protectiveDetail: 'Estudos sugerem leve tendência protetora, mas hábitos saudáveis e rastreamento continuam essenciais.',
    averageHeadline: (f) => `Próximo da média (~${f}×)`,
    averageDetail: 'Esta variante fica próxima do risco médio populacional; siga os intervalos usuais de check-up.',
  },
};

/** Turn a research odds ratio into a calm, plain-language sentence. */
export function describeOddsRatio(value?: number | null, lang: LocaleCode = 'zh'): OddsRatioDescription {
  const c = OR_COPY[lang];
  if (value === null || value === undefined || !Number.isFinite(value) || value <= 0) {
    return {
      tone: 'unknown',
      multiple: null,
      headline: c.unknownHeadline,
      detail: c.unknownDetail,
    };
  }
  const multiple = Math.round(value * 100) / 100;
  const fixed = multiple.toFixed(2);
  if (value >= 1.5) {
    return { tone: 'notable', multiple, headline: c.notableHeadline(fixed), detail: c.notableDetail(fixed) };
  }
  if (value > 1.05) {
    return { tone: 'slight', multiple, headline: c.slightHeadline(fixed), detail: c.slightDetail };
  }
  if (value < 0.95) {
    return { tone: 'protective', multiple, headline: c.protectiveHeadline(fixed), detail: c.protectiveDetail };
  }
  return { tone: 'average', multiple, headline: c.averageHeadline(fixed), detail: c.averageDetail };
}
export interface GlossaryEntry {
  term: string;
  short: string;
  detail: string;
}

/** Tap-to-explain dictionary reused by tooltips and the result page. */
export const LAYMAN_GLOSSARY: Record<string, GlossaryEntry> = {
  rsid: {
    term: 'rsID（位点编号）',
    short: '基因位点的身份证号',
    detail: '一个 rs 开头的编号，代表基因组上一个固定位置。不同人的同一个位点上，可能只有一两个字母不同。',
  },
  genotype: {
    term: '基因型',
    short: '你在某个位点上的两个字母',
    detail: '每个人从父母各继承一个字母（A/T/C/G），两个字母组合起来就是基因型，例如 CC、AG。',
  },
  gwas: {
    term: 'GWAS（全基因组关联分析）',
    short: '在大量人群中寻找疾病相关基因差异的研究方法',
    detail: '科学家比较很多人的基因差异与疾病发生情况，找出哪些常见差异和某种疾病更常一起出现。它发现的是相关性，不是因果。',
  },
  reference: {
    term: '参考基因型',
    short: '知识库中作为对照的常见基因型',
    detail: '这是本地知识库中记录的常见基因型。你的检测结果和它不同，只说明存在差异，不等于一定有问题。',
  },
  odds_ratio: {
    term: 'OR（比值比）',
    short: '风险相对高低的一个数字',
    detail: '用来表示携带某个基因型的人，相比其他人风险高或低多少。OR 等于 1 表示与平均相当，大于 1 表示偏高，小于 1 表示偏低。',
  },
  confidence_interval: {
    term: '95% CI（置信区间）',
    short: '研究估计值的可信范围',
    detail: '表示研究结果可能落在的范围。范围越窄，说明估计越稳定；如果范围跨过 1，就要谨慎解读。',
  },
  p_value: {
    term: 'P 值',
    short: '结果像不像偶然出现的',
    detail: 'P 值越小，说明研究结果越不像是偶然出现的。但 P 值小不代表风险很大，还要结合 OR 和生活实际。',
  },
  false_positive: {
    term: '假阳性',
    short: '本来没有风险，检测却提示有',
    detail: '任何检测都有一定概率出错。一次提示偏高，不等于已经患病，通常需要复查或由医生综合判断。',
  },
  false_negative: {
    term: '假阴性',
    short: '本来有风险，检测却没有提示',
    detail: '阴性结果也不能完全排除风险。基因只是众多因素之一，生活方式和定期体检同样重要。',
  },
  hereditary: {
    term: '遗传易感性',
    short: '天生对某种疾病更容易受影响',
    detail: '遗传易感性只是让身体对某些疾病更容易受影响，并不足以单独致病。后天的环境、生活习惯和年龄同样重要。',
  },
};
const LAYMAN_GLOSSARY_TW: Record<string, GlossaryEntry> = {
  rsid: {
    term: 'rsID（位點編號）',
    short: '基因位點的身分證號',
    detail: '一個以 rs 開頭的編號，代表基因組上的固定位置。不同人在同一位點上，可能僅有一兩個字母不同。',
  },
  genotype: {
    term: '基因型',
    short: '你在某個位點上的兩個字母',
    detail: '每個人從父母各繼承一個字母（A/T/C/G），兩個字母組合起來就是基因型，例如 CC、AG。',
  },
  gwas: {
    term: 'GWAS（全基因組關聯分析）',
    short: '在大量人群中尋找疾病相關基因差異的研究方法',
    detail: '科學家比較許多人的基因差異與疾病發生情況，找出常與疾病同時出現的常見變異。它發現的是相關性，而非因果。',
  },
  reference: {
    term: '參考基因型',
    short: '知識庫中作為對照的常見基因型',
    detail: '這是本地知識庫收錄的常見基因型。你的檢測結果與它不同，只表示存在差異，不等於一定有問題。',
  },
  odds_ratio: {
    term: 'OR（勝算比 / 比值比）',
    short: '衡量風險相對高低的指標',
    detail: '用來表示攜帶某個基因型的人相較其他人風險高或低多少。OR=1 表示與平均相當，大於 1 偏高，小於 1 偏低。',
  },
  confidence_interval: {
    term: '95% CI（信賴區間）',
    short: '研究估計值的可信範圍',
    detail: '表示研究結果可能落入的區間。區間越窄代表估計越穩定；若區間跨過 1，解讀時需更謹慎。',
  },
  p_value: {
    term: 'P 值',
    short: '結果是否像偶然出現的指標',
    detail: 'P 值越小，表示研究結果越不像偶然發生；但 P 值小不代表風險幅度大，仍需結合 OR 與生活習慣。',
  },
  false_positive: {
    term: '偽陽性',
    short: '本來沒有風險，檢測卻提示偏高',
    detail: '任何檢測都有一定誤差機率。單次提示偏高不等於已經患病，通常需複查或由醫師綜合判斷。',
  },
  false_negative: {
    term: '偽陰性',
    short: '本來有風險，檢測卻未提示',
    detail: '陰性結果也不能完全排除風險。基因只是眾多因素之一，生活習慣與定期健檢同樣重要。',
  },
  hereditary: {
    term: '遺傳易感性',
    short: '先天對某些疾病較容易受影響的體質傾向',
    detail: '遺傳易感性只會讓身體對部分疾病更敏感，不足以單獨致病；後天環境、生活習慣與年齡同樣關鍵。',
  },
};

const LAYMAN_GLOSSARY_EN: Record<string, GlossaryEntry> = {
  rsid: {
    term: 'rsID (Locus ID)',
    short: 'Reference ID for a specific DNA position',
    detail: 'An identifier starting with "rs" that pinpoints a fixed spot in the genome where one or two letters may vary between people.',
  },
  genotype: {
    term: 'Genotype',
    short: 'Your two DNA letters at a given locus',
    detail: 'You inherit one letter (A/T/C/G) from each parent. Together they form your genotype, such as CC or AG.',
  },
  gwas: {
    term: 'GWAS (Genome-Wide Association Study)',
    short: 'Population studies linking common variants to traits',
    detail: 'Researchers compare DNA across large cohorts to spot variants that appear more often with a condition. It shows statistical association, not direct causation.',
  },
  reference: {
    term: 'Reference Genotype',
    short: 'Baseline common genotype in the knowledge base',
    detail: 'A common baseline genotype recorded in the local database. Differing from it only means a variation exists, not that disease is certain.',
  },
  odds_ratio: {
    term: 'OR (Odds Ratio)',
    short: 'A measure of relative risk',
    detail: 'Shows how much higher or lower risk is for carriers compared with others. OR = 1 is average, >1 is higher, <1 is lower.',
  },
  confidence_interval: {
    term: '95% CI (Confidence Interval)',
    short: 'Plausible range for the study estimate',
    detail: 'Indicates the likely range of the true effect. Narrower intervals mean steadier estimates; intervals crossing 1 warrant caution.',
  },
  p_value: {
    term: 'P-value',
    short: 'How likely a result is due to chance',
    detail: 'Smaller P-values suggest the finding is unlikely to be random noise, though they do not measure effect size—always read alongside OR.',
  },
  false_positive: {
    term: 'False Positive',
    short: 'Flagged as elevated when true risk is not',
    detail: 'Every test has error rates. One elevated marker does not mean illness and usually requires clinical context or follow-up.',
  },
  false_negative: {
    term: 'False Negative',
    short: 'Not flagged even though risk exists',
    detail: 'A normal result cannot rule out all risk. Genetics is only one factor alongside lifestyle and routine screening.',
  },
  hereditary: {
    term: 'Genetic Susceptibility',
    short: 'Inherited tendency toward a condition',
    detail: 'Susceptibility alone rarely causes disease; environment, habits, and age play major roles too.',
  },
};

/** Plain-language glossary in all 10 supported locales — no English fallback for ja…pt. */
const GLOSSARY_LOCALES: Record<LocaleCode, Record<string, GlossaryEntry>> = {
  zh: LAYMAN_GLOSSARY,
  'zh-TW': LAYMAN_GLOSSARY_TW,
  en: LAYMAN_GLOSSARY_EN,
  ja: {
    rsid: { term: 'rsID（遺伝子座番号）', short: '遺伝子座の識別番号', detail: 'rs で始まる番号は、ゲノム上の固定された位置を示します。同じ位置でも人によって一文字や二文字が異なることがあります。' },
    genotype: { term: 'ジェノタイプ（遺伝子型）', short: 'ある遺伝子座でのあなたの2文字', detail: '親から1文字ずつ（A/T/C/G）受け継ぎ、2文字の組み合わせが遺伝子型になります（例：CC、AG）。' },
    gwas: { term: 'GWAS（ゲノムワイド関連解析）', short: '多くの人の遺伝子差異と病気の関連を探す研究手法', detail: '多くの人の遺伝子差異と疾患の発生を比較し、特定の病気と一緒に現れやすいよくある変異を見つけます。相関を示すもので因果ではありません。' },
    reference: { term: '参照ジェノタイプ', short: '知識ベースの対照となる一般的な遺伝子型', detail: 'ローカル知識ベースに記録されたよくある遺伝子型です。結果が違っても「違いがある」ことを示すだけで、病気を意味しません。' },
    odds_ratio: { term: 'OR（オッズ比）', short: 'リスクの相対的な高さを示す数字', detail: 'ある遺伝子型を持つ人が他の人よりリスクがどれだけ高いか低いかを示します。OR=1 は平均並み、1より大なら高め、小さければ低めです。' },
    confidence_interval: { term: '95% CI（信頼区間）', short: '研究の推定値が入る範囲', detail: '研究結果の取りうる範囲を示します。範囲が狭いほど推定は安定で、1 をまたぐ場合は解釈に注意が必要です。' },
    p_value: { term: 'P 値', short: '結果が偶然に見えるかどうかの指標', detail: 'P 値が小さいほど偶然らしくない結果を示しますが、リスクの大きさそのものではありません。OR とあわせて読みます。' },
    false_positive: { term: '偽陽性', short: 'リスクがないのに高いと表示されること', detail: 'どんな検査にも誤差があります。一度の「高め」は病気を意味せず、通常は経過観察や医師の総合判断が必要です。' },
    false_negative: { term: '偽陰性', short: 'リスクがあるのに検出されないこと', detail: '陰性でもリスクがゼロになるわけではありません。遺伝は一要素にすぎず、生活習慣と定期健診も同じくらい重要です。' },
    hereditary: { term: '遺伝的感受性', short: '生まれつき病気の影響を受けやすい体質傾向', detail: '感受性だけで発病するわけではありません。環境・生活習慣・年齢も同じくらい重要です。' },
  },
  ko: {
    rsid: { term: 'rsID(유전자좌 번호)', short: '유전자좌의 고유 번호', detail: 'rs로 시작하는 번호는 게놈 위의 고정된 위치를 나타냅니다. 같은 위치라도 사람마다 한두 글자가 다를 수 있습니다.' },
    genotype: { term: '유전자형', short: '특정 유전자좌에서 당신의 두 글자', detail: '부모에게서 각각 한 글자씩(A/T/C/G) 물려받아 두 글자 조합이 유전자형이 됩니다(예: CC, AG).' },
    gwas: { term: 'GWAS(전장 유전체 연관 분석)', short: '많은 사람의 유전 차이와 질병의 연관을 찾는 연구 방법', detail: '많은 사람의 유전 차이와 질병 발생을 비교해 특정 질병과 자주 함께 나타나는 흔한 변이를 찾습니다. 상관관계이지 인과가 아닙니다.' },
    reference: { term: '참조 유전자형', short: '지식베이스의 대조용 흔한 유전자형', detail: '로컬 지식베이스에 기록된 흔한 유전자형입니다. 결과가 달라도 "차이가 있다"는 뜻일 뿐 질병을 의미하지 않습니다.' },
    odds_ratio: { term: 'OR(교차비)', short: '위험의 상대적 높이를 나타내는 숫자', detail: '특정 유전자형 보유자가 다른 사람보다 위험이 얼마나 높거나 낮은지 보여줍니다. OR=1은 평균, 1보다 크면 높고 작으면 낮습니다.' },
    confidence_interval: { term: '95% CI(신뢰구간)', short: '연구 추정값이 들어가는 범위', detail: '연구 결과가 있을 수 있는 범위를 보여줍니다. 범위가 좁을수록 추정이 안정적이고, 1을 넘나들면 해석에 주의가 필요합니다.' },
    p_value: { term: 'P값', short: '결과가 우연처럼 보이는지의 지표', detail: 'P값이 작을수록 우연이 아닐 가능성이 높지만 위험의 크기 자체는 아닙니다. OR과 함께 읽어야 합니다.' },
    false_positive: { term: '위양성', short: '위험이 없는데 높다고 표시되는 경우', detail: '어떤 검사에도 오차가 있습니다. 한 번의 "높음"은 질병을 의미하지 않으며 보통 추적 관찰이나 의사의 종합 판단이 필요합니다.' },
    false_negative: { term: '위음성', short: '위험이 있는데 검출되지 않는 경우', detail: '음성 결과가 위험을 완전히 없애주지는 않습니다. 유전은 하나의 요소일 뿐 생활 습관과 정기 검진도 중요합니다.' },
    hereditary: { term: '유전적 감수성', short: '타고난 질병 영향에 취약한 체질 경향', detail: '감수성만으로 발병하지는 않습니다. 환경·생활 습관·나이도 똑같이 중요합니다.' },
  },
  es: {
    rsid: { term: 'rsID (identificador del locus)', short: 'Número de referencia de una posición del ADN', detail: 'Un identificador que empieza por "rs" y señala un punto fijo del genoma donde una o dos letras pueden variar entre personas.' },
    genotype: { term: 'Genotipo', short: 'Tus dos letras de ADN en un locus', detail: 'Heredas una letra (A/T/C/G) de cada progenitor; juntas forman tu genotipo, por ejemplo CC o AG.' },
    gwas: { term: 'GWAS (estudio de asociación del genoma completo)', short: 'Estudios que vinculan variantes comunes con características', detail: 'Se compara el ADN de grandes grupos para detectar variantes más frecuentes en una enfermedad. Muestra asociación estadística, no causalidad.' },
    reference: { term: 'Genotipo de referencia', short: 'Genotipo común usado como comparación', detail: 'Es un genotipo habitual registrado en la base local. Diferir de él solo indica una variación, no una enfermedad segura.' },
    odds_ratio: { term: 'OR (odds ratio)', short: 'Medida del riesgo relativo', detail: 'Indica cuánto más alto o bajo es el riesgo de los portadores frente a los demás. OR = 1 es promedio, >1 más alto, <1 más bajo.' },
    confidence_interval: { term: 'IC del 95 % (intervalo de confianza)', short: 'Rango plausible de la estimación', detail: 'Muestra el rango probable del efecto real. Intervalos más estrechos = estimación más estable; si cruza 1, interpretar con cautela.' },
    p_value: { term: 'Valor P', short: 'Qué probabilidad hay de que sea azar', detail: 'Valores P menores sugieren que el hallazgo no es ruido aleatorio, pero no miden el tamaño del efecto: léelos junto al OR.' },
    false_positive: { term: 'Falso positivo', short: 'Marcado como elevado sin riesgo real', detail: 'Toda prueba tiene margen de error. Un marcador elevado no equivale a enfermedad y suele requerir seguimiento clínico.' },
    false_negative: { term: 'Falso negativo', short: 'No marcado aunque exista el riesgo', detail: 'Un resultado normal no descarta todo el riesgo. La genética es solo un factor junto al estilo de vida y el cribado rutinario.' },
    hereditary: { term: 'Susceptibilidad genética', short: 'Tendencia heredada hacia una condición', detail: 'La susceptibilidad por sí sola rara vez causa enfermedad; el entorno, los hábitos y la edad también pesan mucho.' },
  },
  fr: {
    rsid: { term: 'rsID (identifiant de locus)', short: 'Numéro de référence d’une position de l’ADN', detail: 'Un identifiant commençant par « rs » qui désigne un point fixe du génome où une ou deux lettres peuvent varier entre personnes.' },
    genotype: { term: 'Génotype', short: 'Vos deux lettres d’ADN à un locus donné', detail: 'Vous héritez d’une lettre (A/T/C/G) de chaque parent ; ensemble elles forment votre génotype, par exemple CC ou AG.' },
    gwas: { term: 'GWAS (étude d’association pangénomique)', short: 'Études reliant variantes courantes et maladies', detail: 'On compare l’ADN de grandes cohortes pour repérer des variantes plus fréquentes avec une maladie. Association statistique, pas causalité.' },
    reference: { term: 'Génotype de référence', short: 'Génotype courant servant de comparaison', detail: 'Un génotype fréquent enregistré dans la base locale. En différer signifie seulement qu’une variation existe, pas une maladie certaine.' },
    odds_ratio: { term: 'OR (rapport des cotes)', short: 'Mesure du risque relatif', detail: 'Montre de combien le risque des porteurs est plus élevé ou plus faible. OR = 1 moyenne, >1 plus élevé, <1 plus faible.' },
    confidence_interval: { term: 'IC à 95 % (intervalle de confiance)', short: 'Plage plausible de l’estimation', detail: 'Indique la plage probable de l’effet réel. Plus l’intervalle est étroit, plus l’estimation est stable ; s’il traverse 1, prudence.' },
    p_value: { term: 'Valeur P', short: 'Probabilité que le résultat soit dû au hasard', detail: 'Une valeur P faible suggère un résultat improbablement aléatoire, mais ne mesure pas l’ampleur : à lire avec l’OR.' },
    false_positive: { term: 'Faux positif', short: 'Signalé élevé sans risque réel', detail: 'Tout test comporte des erreurs. Un marqueur élevé une fois ne signifie pas maladie ; contexte clinique ou contrôle souvent nécessaires.' },
    false_negative: { term: 'Faux négatif', short: 'Non signalé alors que le risque existe', detail: 'Un résultat normal n’élimine pas tout risque. La génétique n’est qu’un facteur, avec le mode de vie et le dépistage régulier.' },
    hereditary: { term: 'Susceptibilité génétique', short: 'Tendance héritée vis-à-vis d’une condition', detail: 'La susceptibilité seule provoque rarement la maladie ; l’environnement, les habitudes et l’âge comptent autant.' },
  },
  de: {
    rsid: { term: 'rsID (Locus-Kennung)', short: 'Referenznummer einer festen DNA-Position', detail: 'Eine Kennung, die mit „rs“ beginnt und eine feste Stelle im Genom markiert, an der sich ein bis zwei Buchstaben unterscheiden können.' },
    genotype: { term: 'Genotyp', short: 'Ihre zwei DNA-Buchstaben an einem Locus', detail: 'Von jedem Elternteil erben Sie einen Buchstaben (A/T/C/G); zusammen ergeben sie Ihren Genotyp, z. B. CC oder AG.' },
    gwas: { term: 'GWAS (Genomweite Assoziationsstudie)', short: 'Studien, die häufige Varianten mit Merkmalen verknüpfen', detail: 'Forscher vergleichen die DNA großer Gruppen und finden Varianten, die bei einer Erkrankung häufiger auftreten. Das ist Assoziation, nicht Kausalität.' },
    reference: { term: 'Referenzgenotyp', short: 'Häufiger Vergleichs-Genotyp der Wissensbasis', detail: 'Ein in der lokalen Datenbank dokumentierter, häufiger Genotyp. Abweichungen bedeuten nur eine Variation, nicht sicher eine Erkrankung.' },
    odds_ratio: { term: 'OR (Odds Ratio)', short: 'Maß für das relative Risiko', detail: 'Zeigt, wie viel höher oder niedriger das Risiko von Trägern ist. OR = 1 Durchschnitt, >1 erhöht, <1 erniedrigt.' },
    confidence_interval: { term: '95-%-KI (Konfidenzintervall)', short: 'Plausibler Bereich der Schätzung', detail: 'Gibt den wahrscheinlichen Bereich des Effekts an. Schmale Intervalle sind stabiler; Intervalle, die 1 kreuzen, erfordern Vorsicht.' },
    p_value: { term: 'P-Wert', short: 'Wie wahrscheinlich das Ergebnis Zufall ist', detail: 'Kleine P-Werte sprechen gegen Zufall, messen aber nicht die Effektstärke — immer zusammen mit dem OR lesen.' },
    false_positive: { term: 'Falsch-positiv', short: 'Als erhöht gemeldet, obwohl kein Risiko', detail: 'Jeder Test hat Fehlerquoten. Ein einzelner erhöhter Marker bedeutet keine Erkrankung und braucht meist klinische Einordnung.' },
    false_negative: { term: 'Falsch-negativ', short: 'Nicht gemeldet, obwohl Risiko besteht', detail: 'Ein normales Ergebnis schließt Risiken nicht aus. Genetik ist nur ein Faktor neben Lebensstil und regelmäßiger Vorsorge.' },
    hereditary: { term: 'Genetische Anfälligkeit', short: 'Angeborene Neigung zu einer Erkrankung', detail: 'Anfälligkeit allein löst selten Krankheit aus; Umwelt, Gewohnheiten und Alter spielen ebenso eine Rolle.' },
  },
  ru: {
    rsid: { term: 'rsID (идентификатор локуса)', short: 'Справочный номер конкретного участка ДНК', detail: 'Идентификатор, начинающийся с «rs», указывает фиксированную точку генома, где у людей могут отличаться одна-две буквы.' },
    genotype: { term: 'Генотип', short: 'Ваши две «буквы» ДНК в данном локусе', detail: 'От каждого родителя наследуется одна буква (A/T/C/G); вместе они образуют генотип, например CC или AG.' },
    gwas: { term: 'GWAS (полногеномное ассоциативное исследование)', short: 'Метод поиска связи частых вариаций с болезнями', detail: 'Учёные сравнивают ДНК больших групп людей и находят варианты, чаще встречающиеся при болезни. Это корреляция, а не причинность.' },
    reference: { term: 'Референсный генотип', short: 'Частый генотип для сравнения в базе', detail: 'Частый генотип, записанный в локальной базе. Отличие означает лишь наличие вариации, а не болезнь.' },
    odds_ratio: { term: 'OR (отношение шансов)', short: 'Показатель относительного риска', detail: 'Показывает, насколько выше или ниже риск у носителей. OR = 1 — средний уровень, >1 — выше, <1 — ниже.' },
    confidence_interval: { term: '95% ДИ (доверительный интервал)', short: 'Правдоподобный диапазон оценки', detail: 'Показывает возможный диапазон истинного эффекта. Узкий интервал — стабильнее оценка; интервал через 1 требует осторожности.' },
    p_value: { term: 'P-значение', short: 'Насколько результат похож на случайность', detail: 'Малые P-значения говорят против случайности, но не измеряют величину эффекта — читайте вместе с OR.' },
    false_positive: { term: 'Ложноположительный результат', short: 'Отмечено как повышенное без реального риска', detail: 'Любой тест имеет погрешности. Одиночное «повышение» не значит болезнь и обычно требует врачебной оценки.' },
    false_negative: { term: 'Ложноотрицательный результат', short: 'Не отмечено, хотя риск существует', detail: 'Нормальный результат не исключает все риски. Генетика — лишь один фактор наряду с образом жизни и обследованиями.' },
    hereditary: { term: 'Генетическая предрасположенность', short: 'Унаследованная склонность к состоянию', detail: 'Предрасположенность сама по себе редко вызывает болезнь; среду, привычки и возраст роль не меньшую.' },
  },
  pt: {
    rsid: { term: 'rsID (identificador do locus)', short: 'Número de referência de uma posição do DNA', detail: 'Um identificador que começa com "rs" e marca um ponto fixo do genoma onde uma ou duas letras podem variar entre pessoas.' },
    genotype: { term: 'Genótipo', short: 'Suas duas letras de DNA em um locus', detail: 'Você herda uma letra (A/T/C/G) de cada pai; juntas elas formam seu genótipo, como CC ou AG.' },
    gwas: { term: 'GWAS (estudo de associação genômica ampla)', short: 'Estudos que ligam variantes comuns a características', detail: 'Pesquisadores comparam o DNA de grandes grupos para achar variantes mais frequentes em uma doença. É associação, não causalidade.' },
    reference: { term: 'Genótipo de referência', short: 'Genótipo comum usado como comparação', detail: 'Um genótipo frequente registrado na base local. Diferir dele indica apenas uma variação, não doença certa.' },
    odds_ratio: { term: 'OR (razão de chances)', short: 'Medida do risco relativo', detail: 'Mostra quanto maior ou menor é o risco dos portadores. OR = 1 é média, >1 mais alto, <1 mais baixo.' },
    confidence_interval: { term: 'IC de 95% (intervalo de confiança)', short: 'Faixa plausível da estimativa', detail: 'Indica a faixa provável do efeito real. Intervalos mais estreitos = estimativa mais estável; se cruzar 1, interpretar com cautela.' },
    p_value: { term: 'Valor P', short: 'Probabilidade de o resultado ser acaso', detail: 'Valores P menores sugerem que não é ruído aleatório, mas não medem a magnitude — leia junto com o OR.' },
    false_positive: { term: 'Falso positivo', short: 'Marcado como elevado sem risco real', detail: 'Todo teste tem margem de erro. Um marcador elevado não significa doença e costuma exigir acompanhamento clínico.' },
    false_negative: { term: 'Falso negativo', short: 'Não marcado mesmo com risco presente', detail: 'Um resultado normal não descarta todo o risco. Genética é só um fator, junto com estilo de vida e rastreamento de rotina.' },
    hereditary: { term: 'Susceptibilidade genética', short: 'Tendência herdada a uma condição', detail: 'Susceptibilidade sozinha raramente causa doença; ambiente, hábitos e idade pesam igual.' },
  },
};

export function getGlossaryEntry(term: keyof typeof LAYMAN_GLOSSARY, lang: LocaleCode = 'zh'): GlossaryEntry {
  return GLOSSARY_LOCALES[lang][term] ?? LAYMAN_GLOSSARY[term];
}

export function splitParagraphs(text: string): string[] {
  return text
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export interface EtiologySplit {
  heredity: string[];
  environment: string[];
  closing: string[];
}

/** Split the knowledge-base etiology prose into heredity vs environment/habit buckets. */
export function splitEtiology(text: string): EtiologySplit {
  const paragraphs = splitParagraphs(text);
  const heredity: string[] = [];
  const environment: string[] = [];
  const closing: string[] = [];
  let mode: 'intro' | 'heredity' | 'environment' | 'closing' = 'intro';

  for (const paragraph of paragraphs) {
    const normalizedHeading = paragraph.replace(/[\s：:，,。]/g, '');
    const lowerHeading = normalizedHeading.toLowerCase();
    if (normalizedHeading === '遗传因素' || lowerHeading === 'geneticfactors') {
      mode = 'heredity';
      continue;
    }
    if (
      normalizedHeading === '环境因素' ||
      normalizedHeading === '环境和生活方式' ||
      normalizedHeading === '外源性因素' ||
      normalizedHeading === '感染因素' ||
      normalizedHeading === '细菌或病毒感染' ||
      normalizedHeading === 'EB病毒' ||
      lowerHeading === 'environmentalfactors' ||
      lowerHeading === 'environmentandlifestyle' ||
      lowerHeading === 'exogenousfactors' ||
      lowerHeading === 'infectiousfactors' ||
      lowerHeading === 'bacterialorviralinfections' ||
      lowerHeading === 'epstein-barrvirus' ||
      lowerHeading === 'ebvirus'
    ) {
      mode = 'environment';
      continue;
    }
    if (paragraph.startsWith('需要注意的是') || paragraph.startsWith('It should be noted')) {
      mode = 'closing';
      closing.push(paragraph);
      continue;
    }
    if (mode === 'heredity') heredity.push(paragraph);
    else if (mode === 'environment') environment.push(paragraph);
    else if (mode === 'closing') closing.push(paragraph);
  }

  if (heredity.length === 0 && environment.length === 0) {
    return { heredity: [], environment: paragraphs.slice(1), closing: paragraphs.slice(0, 1) };
  }
  return { heredity, environment, closing };
}

/** First sentence of a long paragraph, capped for card summaries. */
export function summarizeParagraph(text: string, maxLength = 96): string {
  const first = text.split(/(?<=[。！？.!?])\s+/)[0]?.trim() || text.trim();
  if (first.length <= maxLength) return first;
  return `${first.slice(0, maxLength)}…`;
}
