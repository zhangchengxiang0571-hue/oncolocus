import type { CancerEntry } from '../types/knowledge';
import type { LocaleCode } from '../i18n/locales';
import { EXTRA_LIFESTYLE_TRIGGERS, EXTRA_SCREENING_TEXT } from './screeningMetaLocales';

/** Six lay-friendly body groups used by the public edition. */
export type BodySystem =
  | 'respiratory_head'
  | 'digestive'
  | 'blood_immune'
  | 'skin'
  | 'female_only'
  | 'male_only';

/** Lifestyle and family-history signals used to match a person to screening advice. */
export type LifestyleTrigger =
  | 'smoking'
  | 'alcohol'
  | 'diet_salt_oil'
  | 'sun_uv'
  | 'family_history'
  | 'hpv_virus'
  | 'hbv_liver'
  | 'general_checkup';

export interface BodySystemMeta {
  id: BodySystem;
  label: string;
  caption: string;
}

export const BODY_SYSTEMS: BodySystemMeta[] = [
  { id: 'respiratory_head', label: '呼吸与头颈', caption: '肺、鼻咽、口腔、喉、甲状腺，以及脑部肿瘤' },
  { id: 'digestive', label: '消化与泌尿', caption: '食管、胃、肠、肝、胰腺、肾与膀胱' },
  { id: 'blood_immune', label: '血液与免疫', caption: '白血病、淋巴瘤与多发性骨髓瘤' },
  { id: 'skin', label: '皮肤', caption: '黑色素瘤与基底细胞癌' },
  { id: 'female_only', label: '女性专属', caption: '乳腺、宫颈、卵巢与子宫相关肿瘤' },
  { id: 'male_only', label: '男性专属', caption: '前列腺、睾丸与男性乳腺相关肿瘤' },
];

export interface LifestyleTriggerMeta {
  id: LifestyleTrigger;
  label: string;
  /** One actionable sentence merged into the printable checkup sheet. */
  advice: string;
}

export const LIFESTYLE_TRIGGERS: Record<LifestyleTrigger, LifestyleTriggerMeta> = {
  smoking: { id: 'smoking', label: '吸烟或长期二手烟', advice: '戒烟，并尽量避开二手烟和厨房油烟。' },
  alcohol: { id: 'alcohol', label: '经常饮酒', advice: '少喝酒或不喝酒，尤其避免空腹和长期大量饮酒。' },
  diet_salt_oil: { id: 'diet_salt_oil', label: '高盐、腌制或油炸饮食', advice: '少吃高盐、腌制、熏烤和油炸食物，多吃新鲜蔬菜水果。' },
  sun_uv: { id: 'sun_uv', label: '常晒太阳或身上多痣', advice: '做好防晒，避免正午暴晒；痣出现变大、变色、破溃时尽早就医。' },
  family_history: { id: 'family_history', label: '肿瘤家族史', advice: '和家人核对肿瘤病史，就诊时主动告诉医生，必要时提前开始筛查。' },
  hpv_virus: { id: 'hpv_virus', label: 'HPV 感染或宫颈相关风险', advice: '关注 HPV 疫苗接种；有性生活后按医生建议定期做 HPV/TCT 筛查。' },
  hbv_liver: { id: 'hbv_liver', label: '乙肝/丙肝或肝脏基础病', advice: '乙肝/丙肝携带者应定期复查肝功能、甲胎蛋白和肝脏超声，避免饮酒。' },
  general_checkup: { id: 'general_checkup', label: '仅做常规体检规划', advice: '坚持每年常规体检，发现异常指标及时到专科复诊。' },
};

/** The six lifestyle choices shown in the 30-second self-check wizard. */
export const SELF_CHECK_TRIGGERS: LifestyleTrigger[] = [
  'smoking',
  'alcohol',
  'family_history',
  'diet_salt_oil',
  'sun_uv',
  'general_checkup',
];

export interface ScreeningAction {
  /** Core screening test, in plain Chinese. */
  exam: string;
  /** Who should take it and how often. */
  audience: string;
}

export interface CancerScreeningMeta {
  cancerId: string;
  bodySystem: BodySystem;
  /** One plain-language sentence a non-biologist can understand. */
  oneLiner: string;
  screeningAction: ScreeningAction;
  lifestyleTriggers: LifestyleTrigger[];
}

export const CANCER_SCREENING_META: Record<string, CancerScreeningMeta> = {
  lung_cancer: {
    cancerId: 'lung_cancer',
    bodySystem: 'respiratory_head',
    oneLiner: '肺里的细胞长期受到吸烟、油烟等刺激后异常增生，形成的恶性肿瘤。',
    screeningAction: {
      exam: '低剂量螺旋 CT（LDCT）',
      audience: '50 岁以上，或长期吸烟、常吸二手烟、有肺癌家族史的人群，建议每年 1 次',
    },
    lifestyleTriggers: ['smoking', 'family_history', 'general_checkup'],
  },
  pancreatic_cancer: {
    cancerId: 'pancreatic_cancer',
    bodySystem: 'digestive',
    oneLiner: '藏在胃后面的胰腺长出恶性肿瘤，早期症状不明显，常被称为沉默的癌。',
    screeningAction: {
      exam: '腹部超声 / 增强 CT 或 MRI（高危人群）',
      audience: '40 岁以上，有胰腺癌家族史、慢性胰腺炎或新发糖尿病的人群，建议咨询消化科',
    },
    lifestyleTriggers: ['smoking', 'alcohol', 'family_history'],
  },
  colorectal_cancer: {
    cancerId: 'colorectal_cancer',
    bodySystem: 'digestive',
    oneLiner: '大肠或直肠内壁长出息肉，部分息肉多年后可能转变为恶性肿瘤。',
    screeningAction: {
      exam: '粪便隐血（FIT）+ 结肠镜',
      audience: '45～50 岁起做第一次结肠镜，之后按医生建议每 5～10 年复查；有家族史者提前',
    },
    lifestyleTriggers: ['diet_salt_oil', 'alcohol', 'smoking', 'family_history'],
  },
  gastric_cancer: {
    cancerId: 'gastric_cancer',
    bodySystem: 'digestive',
    oneLiner: '胃黏膜细胞在幽门螺杆菌、饮食习惯等因素长期作用下异常增生。',
    screeningAction: {
      exam: '幽门螺杆菌检测 + 胃镜',
      audience: '40 岁以上，或幽门螺杆菌阳性、有胃癌家族史、长期高盐饮食的人群',
    },
    lifestyleTriggers: ['diet_salt_oil', 'smoking', 'alcohol', 'family_history'],
  },
  esophageal_cancer: {
    cancerId: 'esophageal_cancer',
    bodySystem: 'digestive',
    oneLiner: '连接喉咙和胃的食管内壁细胞发生恶变，吞咽异物感是常见早期信号。',
    screeningAction: {
      exam: '胃镜',
      audience: '40 岁以上，长期吸烟饮酒、爱吃烫食或腌制食物、有食管癌家族史的人群',
    },
    lifestyleTriggers: ['alcohol', 'smoking', 'diet_salt_oil', 'family_history'],
  },
  liver_cancer: {
    cancerId: 'liver_cancer',
    bodySystem: 'digestive',
    oneLiner: '肝细胞在乙肝/丙肝、酒精、脂肪肝等长期损伤后发生的恶性肿瘤。',
    screeningAction: {
      exam: '肝脏超声 + 血清甲胎蛋白（AFP）',
      audience: '乙肝/丙肝携带者、肝硬化或肝癌家族史人群，建议每 6 个月检查 1 次',
    },
    lifestyleTriggers: ['hbv_liver', 'alcohol', 'family_history'],
  },
  kidney_cancer: {
    cancerId: 'kidney_cancer',
    bodySystem: 'digestive',
    oneLiner: '肾脏里负责过滤血液的细胞异常增生形成的肿瘤，早期常常没有明显感觉。',
    screeningAction: {
      exam: '泌尿系统超声 + 尿常规',
      audience: '40 岁以上，长期吸烟、肥胖、高血压或有肾癌家族史的人群',
    },
    lifestyleTriggers: ['smoking', 'general_checkup'],
  },
  bladder_cancer: {
    cancerId: 'bladder_cancer',
    bodySystem: 'digestive',
    oneLiner: '膀胱内壁细胞异常增生形成的肿瘤，无痛性血尿是典型信号。',
    screeningAction: {
      exam: '尿常规 + 泌尿系统超声（必要时膀胱镜）',
      audience: '40 岁以上，长期吸烟或接触化工染料、出现无痛血尿的人群',
    },
    lifestyleTriggers: ['smoking', 'general_checkup'],
  },
  thyroid_cancer: {
    cancerId: 'thyroid_cancer',
    bodySystem: 'respiratory_head',
    oneLiner: '甲状腺里的细胞异常增生，多数生长缓慢、预后较好。',
    screeningAction: {
      exam: '甲状腺超声 + 甲状腺功能（TSH）',
      audience: '30～40 岁以上，或摸到颈部结节、有甲状腺癌家族史的人群',
    },
    lifestyleTriggers: ['family_history', 'general_checkup'],
  },
  laryngeal_cancer: {
    cancerId: 'laryngeal_cancer',
    bodySystem: 'respiratory_head',
    oneLiner: '喉部声带或周围组织细胞恶变，声音嘶哑是常见早期表现。',
    screeningAction: {
      exam: '喉镜',
      audience: '40 岁以上，长期吸烟饮酒，或声音嘶哑超过 2 周的人群',
    },
    lifestyleTriggers: ['smoking', 'alcohol'],
  },
  oral_cancer: {
    cancerId: 'oral_cancer',
    bodySystem: 'respiratory_head',
    oneLiner: '口腔黏膜或舌头细胞长期受烟酒、槟榔刺激后发生的恶变。',
    screeningAction: {
      exam: '口腔科检查 / 口腔黏膜筛查',
      audience: '40 岁以上，长期吸烟、饮酒或嚼槟榔，口腔溃疡超过 2 周不愈的人群',
    },
    lifestyleTriggers: ['smoking', 'alcohol'],
  },
  cll: {
    cancerId: 'cll',
    bodySystem: 'blood_immune',
    oneLiner: '一种进展缓慢的白血病，骨髓里产生过多不成熟的淋巴细胞。',
    screeningAction: {
      exam: '血常规 + 淋巴结与肝脾触诊',
      audience: '40 岁以上，体检发现淋巴细胞持续升高或淋巴结肿大的人群',
    },
    lifestyleTriggers: ['general_checkup', 'family_history'],
  },
  lymphoma: {
    cancerId: 'lymphoma',
    bodySystem: 'blood_immune',
    oneLiner: '淋巴系统里的淋巴细胞异常增生形成的肿瘤，常表现为淋巴结肿大。',
    screeningAction: {
      exam: '血常规 + 淋巴结超声 + 乳酸脱氢酶（LDH）',
      audience: '出现不明原因淋巴结肿大、发热、盗汗或体重下降时，尽早就诊血液科',
    },
    lifestyleTriggers: ['general_checkup', 'family_history'],
  },
  multiple_myeloma: {
    cancerId: 'multiple_myeloma',
    bodySystem: 'blood_immune',
    oneLiner: '骨髓里的浆细胞异常增生，影响骨骼、肾脏和造血功能。',
    screeningAction: {
      exam: '血常规 + 血清蛋白电泳 + 免疫球蛋白',
      audience: '50 岁以上，出现不明原因骨痛、贫血或肾功能异常的人群',
    },
    lifestyleTriggers: ['general_checkup', 'family_history'],
  },
  basal_cell_carcinoma: {
    cancerId: 'basal_cell_carcinoma',
    bodySystem: 'skin',
    oneLiner: '皮肤最表层的基底细胞异常增生，生长缓慢、很少转移。',
    screeningAction: {
      exam: '皮肤科检查 + 皮肤镜',
      audience: '长期日晒、皮肤较白，或面部出现久不愈合的小结节、溃疡的人群',
    },
    lifestyleTriggers: ['sun_uv'],
  },
  glioma: {
    cancerId: 'glioma',
    bodySystem: 'respiratory_head',
    oneLiner: '起源于脑部胶质细胞的肿瘤，症状与生长位置和速度有关。',
    screeningAction: {
      exam: '头颅 MRI（有症状或家族史时）',
      audience: '出现新发头痛、癫痫、肢体无力等神经症状时，尽早到神经科就诊',
    },
    lifestyleTriggers: ['family_history', 'general_checkup'],
  },
  nasopharyngeal_cancer: {
    cancerId: 'nasopharyngeal_cancer',
    bodySystem: 'respiratory_head',
    oneLiner: '鼻咽部黏膜细胞恶变，与 EB 病毒和地区聚集性有关。',
    screeningAction: {
      exam: '鼻咽镜 + EB 病毒抗体检测',
      audience: '华南地区居民或有鼻咽癌家族史，40 岁以上，出现鼻塞、涕中带血、耳鸣的人群',
    },
    lifestyleTriggers: ['family_history', 'general_checkup'],
  },
  melanoma: {
    cancerId: 'melanoma',
    bodySystem: 'skin',
    oneLiner: '来源于皮肤黑色素细胞的恶性肿瘤，常由痣的颜色、形状变化提示。',
    screeningAction: {
      exam: '皮肤镜 + ABCDE 自查',
      audience: '身上痣较多、长期日晒或有黑色素瘤家族史的人群，建议每年皮肤科检查',
    },
    lifestyleTriggers: ['sun_uv', 'family_history'],
  },
  breast_cancer: {
    cancerId: 'breast_cancer',
    bodySystem: 'female_only',
    oneLiner: '乳腺导管或腺体细胞异常增生形成的恶性肿瘤。',
    screeningAction: {
      exam: '乳腺超声，必要时加做钼靶',
      audience: '女性 40～45 岁起每年检查 1 次；有乳腺癌家族史或 BRCA 突变者应提前咨询',
    },
    lifestyleTriggers: ['family_history', 'general_checkup'],
  },
  cervical_cancer: {
    cancerId: 'cervical_cancer',
    bodySystem: 'female_only',
    oneLiner: '子宫颈细胞在持续 HPV 感染等因素影响下发生的恶变。',
    screeningAction: {
      exam: 'HPV 检测 + 宫颈细胞学（TCT）',
      audience: '女性 25～30 岁起每 3～5 年筛查 1 次，具体频率听医生安排',
    },
    lifestyleTriggers: ['hpv_virus', 'family_history'],
  },
  ovarian_cancer: {
    cancerId: 'ovarian_cancer',
    bodySystem: 'female_only',
    oneLiner: '卵巢细胞异常增生形成的肿瘤，早期症状隐匿。',
    screeningAction: {
      exam: '经阴道超声 + CA125',
      audience: '女性 40 岁以上，或有卵巢癌、乳腺癌家族史的人群，建议每年妇科检查',
    },
    lifestyleTriggers: ['family_history', 'general_checkup'],
  },
  uterine_fibroids: {
    cancerId: 'uterine_fibroids',
    bodySystem: 'female_only',
    oneLiner: '子宫平滑肌长出的良性结节，多数不是癌症，但可能需要随访。',
    screeningAction: {
      exam: '妇科超声',
      audience: '女性 30 岁以上，出现月经量明显增多、经期延长或下腹坠胀时检查',
    },
    lifestyleTriggers: ['general_checkup'],
  },
  male_breast_cancer: {
    cancerId: 'male_breast_cancer',
    bodySystem: 'male_only',
    oneLiner: '男性乳腺组织细胞异常增生形成的恶性肿瘤，少见但需要重视。',
    screeningAction: {
      exam: '乳腺触诊 + 乳腺超声',
      audience: '男性发现乳房肿块、乳头溢液，或有乳腺癌家族史时尽早就诊',
    },
    lifestyleTriggers: ['family_history'],
  },
  prostate_cancer: {
    cancerId: 'prostate_cancer',
    bodySystem: 'male_only',
    oneLiner: '男性前列腺细胞异常增生形成的恶性肿瘤，多见于中老年。',
    screeningAction: {
      exam: '血清 PSA + 直肠指检',
      audience: '男性 50 岁以上每年检查 1 次；有前列腺癌家族史者从 45 岁开始',
    },
    lifestyleTriggers: ['family_history', 'general_checkup'],
  },
  testicular_cancer: {
    cancerId: 'testicular_cancer',
    bodySystem: 'male_only',
    oneLiner: '睾丸内产生精子的细胞异常增生，常见于年轻男性。',
    screeningAction: {
      exam: '睾丸自检 + 阴囊超声',
      audience: '15～35 岁男性建议每月自检，发现睾丸肿块或坠胀感时尽早就医',
    },
    lifestyleTriggers: ['general_checkup'],
  },
};

const LIFESTYLE_TRIGGERS_TW: Record<LifestyleTrigger, { label: string; advice: string }> = {
  smoking: { label: '吸菸或長期二手菸', advice: '戒菸，並盡量避開二手菸與廚房油煙。' },
  alcohol: { label: '經常飲酒', advice: '少喝酒或不喝酒，尤其避免空腹及長期大量飲酒。' },
  diet_salt_oil: { label: '高鹽、醃製或油炸飲食', advice: '少吃高鹽、醃製、煙燻與油炸食物，多吃新鮮蔬菜水果。' },
  sun_uv: { label: '常曬太陽或身上多痣', advice: '做好防曬，避免正午曝曬；若痣變大、變色或破潰請盡早就醫。' },
  family_history: { label: '腫瘤家族史', advice: '與家人核對腫瘤病史，就診時主動告知醫師，必要時提前開始篩查。' },
  hpv_virus: { label: 'HPV 感染或子宮頸相關風險', advice: '關注 HPV 疫苗接種；有性生活後依醫師建議定期進行 HPV/TCT 篩查。' },
  hbv_liver: { label: 'B 肝 / C 肝或肝臟基礎病', advice: 'B 肝 / C 肝帶原者應定期追蹤肝功能、甲胎蛋白與肝臟超音波，並避免飲酒。' },
  general_checkup: { label: '僅做常規健檢規劃', advice: '維持每年常規健康檢查，發現異常指標及時至專科追蹤。' },
};

const LIFESTYLE_TRIGGERS_EN: Record<LifestyleTrigger, { label: string; advice: string }> = {
  smoking: { label: 'Smoking or regular secondhand smoke', advice: 'Quit smoking and minimize exposure to secondhand smoke and cooking fumes.' },
  alcohol: { label: 'Regular alcohol intake', advice: 'Limit or avoid alcohol, especially heavy drinking or drinking on an empty stomach.' },
  diet_salt_oil: { label: 'High-salt, pickled, or fried diet', advice: 'Cut back on salty, pickled, smoked, and fried foods; eat more fresh vegetables and fruit.' },
  sun_uv: { label: 'Frequent sun exposure or multiple moles', advice: 'Use sun protection and avoid midday UV; see a dermatologist promptly if a mole grows, changes color, or bleeds.' },
  family_history: { label: 'Family history of cancer', advice: 'Confirm any family cancer history and share it with your doctor to decide if earlier screening is needed.' },
  hpv_virus: { label: 'HPV exposure or cervical risk', advice: 'Ask about HPV vaccination and follow regular HPV/Pap screening intervals recommended by your doctor.' },
  hbv_liver: { label: 'Hepatitis B/C or chronic liver condition', advice: 'For HBV/HCV carriers, schedule regular liver function tests, AFP, and liver ultrasound, and avoid alcohol.' },
  general_checkup: { label: 'Routine checkup planning only', advice: 'Keep up with annual routine checkups and follow up with a specialist if any marker is abnormal.' },
};

interface LocalizedScreeningText {
  oneLiner: string;
  exam: string;
  audience: string;
}

const SCREENING_LOCALE_TEXT: Record<string, { tw: LocalizedScreeningText; en: LocalizedScreeningText }> = {
  lung_cancer: {
    tw: {
      oneLiner: '肺部細胞長期受到吸菸、油煙等刺激後異常增生所形成的惡性腫瘤。',
      exam: '低劑量螺旋 CT（LDCT）',
      audience: '50 歲以上，或長期吸菸、常吸二手菸、有肺癌家族史者，建議每年 1 次',
    },
    en: {
      oneLiner: 'Malignant tumor formed when lung cells grow abnormally after long-term exposure to smoke or fumes.',
      exam: 'Low-dose spiral CT (LDCT)',
      audience: 'Annually for adults 50+, long-term smokers, heavy secondhand-smoke exposure, or family history',
    },
  },
  pancreatic_cancer: {
    tw: {
      oneLiner: '位在胃後方的胰臟出現惡性腫瘤，早期症狀不明顯，常被稱為沉默的癌症。',
      exam: '腹部超音波 / 顯影 CT 或 MRI（高風險族群）',
      audience: '40 歲以上，有胰臟癌家族史、慢性胰臟炎或新發糖尿病者，建議諮詢消化科',
    },
    en: {
      oneLiner: 'Malignant tumor in the pancreas behind the stomach; early signs are subtle and often silent.',
      exam: 'Abdominal ultrasound / contrast CT or MRI (high-risk)',
      audience: 'Age 40+ with family history, chronic pancreatitis, or new-onset diabetes: consult GI specialist',
    },
  },
  colorectal_cancer: {
    tw: {
      oneLiner: '大腸或直腸內壁長出息肉，部分息肉多年後可能轉變為惡性腫瘤。',
      exam: '糞便潛血（FIT）+ 大腸鏡',
      audience: '45～50 歲起進行首次大腸鏡，之後依醫囑每 5～10 年追蹤；有家族史者提前',
    },
    en: {
      oneLiner: 'Polyps on the colon or rectal lining, some of which can turn malignant over several years.',
      exam: 'Fecal immunochemical test (FIT) + colonoscopy',
      audience: 'Start colonoscopy at age 45–50, repeat every 5–10 years per doctor; earlier if family history',
    },
  },
  gastric_cancer: {
    tw: {
      oneLiner: '胃黏膜細胞在幽門螺旋桿菌、飲食習慣等長期影響下發生異常增生。',
      exam: '幽門螺旋桿菌檢測 + 胃鏡',
      audience: '40 歲以上，或幽門螺旋桿菌陽性、有胃癌家族史、長期高鹽飲食者',
    },
    en: {
      oneLiner: 'Abnormal growth of stomach-lining cells driven by H. pylori infection and long-term dietary factors.',
      exam: 'H. pylori test + upper endoscopy (gastroscopy)',
      audience: 'Age 40+, H. pylori positive, family history of gastric cancer, or long-term high-salt diet',
    },
  },
  esophageal_cancer: {
    tw: {
      oneLiner: '連接咽喉與胃部的食道內壁細胞惡變，吞嚥異物感是常見早期警訊。',
      exam: '胃鏡（上消化道內視鏡）',
      audience: '40 歲以上，長期吸菸飲酒、常吃滾燙或醃製食物、有食道癌家族史者',
    },
    en: {
      oneLiner: 'Malignant change in the lining of the esophagus; a sensation of food sticking can be an early clue.',
      exam: 'Upper endoscopy (gastroscopy)',
      audience: 'Age 40+ with heavy smoking/drinking, very hot or pickled foods, or family history',
    },
  },
  liver_cancer: {
    tw: {
      oneLiner: '肝細胞在 B 肝 / C 肝、酒精或脂肪肝等長期損傷後發生的惡性腫瘤。',
      exam: '肝臟超音波 + 血清甲胎蛋白（AFP）',
      audience: 'B 肝 / C 肝帶原者、肝硬化或肝癌家族史族群，建議每 6 個月檢查 1 次',
    },
    en: {
      oneLiner: 'Malignant liver tumor developing after chronic injury from hepatitis B/C, alcohol, or fatty liver.',
      exam: 'Liver ultrasound + serum AFP',
      audience: 'Every 6 months for HBV/HCV carriers, cirrhosis, or family history of liver cancer',
    },
  },
  kidney_cancer: {
    tw: {
      oneLiner: '腎臟過濾血液的細胞異常增生形成的腫瘤，早期通常沒有明顯不適。',
      exam: '泌尿系統超音波 + 尿液常規',
      audience: '40 歲以上，長期吸菸、肥胖、高血壓或有腎臟癌家族史者',
    },
    en: {
      oneLiner: 'Tumor arising from blood-filtering cells in the kidney; early stages often have no noticeable symptoms.',
      exam: 'Renal/urinary ultrasound + urinalysis',
      audience: 'Age 40+ with long-term smoking, obesity, hypertension, or family history',
    },
  },
  bladder_cancer: {
    tw: {
      oneLiner: '膀胱內壁細胞異常增生形成的腫瘤，無痛性血尿是典型警訊。',
      exam: '尿液常規 + 泌尿系統超音波（必要時膀胱鏡）',
      audience: '40 歲以上，長期吸菸、接觸化學染料，或出現無痛性血尿者',
    },
    en: {
      oneLiner: 'Tumor of the bladder lining; painless blood in the urine is a classic early warning sign.',
      exam: 'Urinalysis + urinary ultrasound (cystoscopy if needed)',
      audience: 'Age 40+ with smoking, chemical dye exposure, or painless blood in urine',
    },
  },
  thyroid_cancer: {
    tw: {
      oneLiner: '甲狀腺細胞異常增生所致，多數生長緩慢且預後良好。',
      exam: '甲狀腺超音波 + 甲狀腺功能（TSH）',
      audience: '30～40 歲以上，或摸到頸部結節、有甲狀腺癌家族史者',
    },
    en: {
      oneLiner: 'Abnormal growth of thyroid cells; most types grow slowly and have a favorable outlook.',
      exam: 'Thyroid ultrasound + TSH blood test',
      audience: 'Age 30–40+, palpable neck nodule, or family history of thyroid cancer',
    },
  },
  laryngeal_cancer: {
    tw: {
      oneLiner: '喉部聲帶或周邊組織細胞惡變，持續聲音沙啞是常見早期表現。',
      exam: '喉鏡檢查',
      audience: '40 歲以上，長期吸菸飲酒，或聲音沙啞超過 2 週未改善者',
    },
    en: {
      oneLiner: 'Malignant change in the vocal cords or surrounding larynx; persistent hoarseness is a common early sign.',
      exam: 'Laryngoscopy',
      audience: 'Age 40+ with heavy smoking/alcohol use, or hoarseness lasting over 2 weeks',
    },
  },
  oral_cancer: {
    tw: {
      oneLiner: '口腔黏膜或舌部細胞長期受菸酒、檳榔刺激後發生的惡變。',
      exam: '口腔科檢查 / 口腔黏膜篩查',
      audience: '40 歲以上，長期吸菸、飲酒或嚼檳榔，口腔潰瘍超過 2 週未癒合者',
    },
    en: {
      oneLiner: 'Malignant change in the oral mucosa or tongue after chronic irritation from tobacco, alcohol, or betel nut.',
      exam: 'Oral exam / mucosal screening',
      audience: 'Age 40+ with smoking, alcohol, or betel nut use, or mouth ulcers lasting >2 weeks',
    },
  },
  cll: {
    tw: {
      oneLiner: '一種進展較緩慢的白血病，骨髓產生過多未成熟的淋巴球。',
      exam: '血液常規（CBC）+ 淋巴結與肝脾觸診',
      audience: '40 歲以上，健檢發現淋巴球持續偏高或淋巴結腫大者',
    },
    en: {
      oneLiner: 'A slow-growing leukemia in which bone marrow produces too many immature lymphocytes.',
      exam: 'Complete blood count (CBC) + lymph node/spleen exam',
      audience: 'Age 40+ with persistently elevated lymphocytes on routine bloodwork or swollen nodes',
    },
  },
  lymphoma: {
    tw: {
      oneLiner: '淋巴系統內的淋巴球異常增生形成的腫瘤，常以無痛淋巴結腫大表現。',
      exam: '血液常規 + 淋巴結超音波 + 乳酸脫氫酶（LDH）',
      audience: '出現不明原因淋巴結腫大、發燒、盜汗或體重減輕時，盡早就診血液科',
    },
    en: {
      oneLiner: 'Tumor of lymphocytes in the lymphatic system, often presenting as painless swollen lymph nodes.',
      exam: 'CBC + lymph node ultrasound + serum LDH',
      audience: 'See hematology promptly for unexplained swollen nodes, fever, night sweats, or weight loss',
    },
  },
  multiple_myeloma: {
    tw: {
      oneLiner: '骨髓內的漿細胞異常增生，進而影響骨骼、腎臟與造血功能。',
      exam: '血液常規 + 血清蛋白電泳 + 免疫球蛋白檢測',
      audience: '50 歲以上，出現不明原因骨痛、貧血或腎功能異常者',
    },
    en: {
      oneLiner: 'Abnormal growth of plasma cells in bone marrow, affecting bones, kidneys, and blood counts.',
      exam: 'CBC + serum protein electrophoresis + immunoglobulins',
      audience: 'Age 50+ with unexplained bone pain, anemia, or kidney function changes',
    },
  },
  basal_cell_carcinoma: {
    tw: {
      oneLiner: '皮膚最表層的基底細胞異常增生，生長緩慢且極少轉移。',
      exam: '皮膚科理學檢查 + 皮膚鏡',
      audience: '長期日曬、膚色較淺，或臉部出現久不癒合小結節、潰瘍者',
    },
    en: {
      oneLiner: 'Slow-growing tumor of the skin’s basal layer that rarely spreads to other organs.',
      exam: 'Dermatology exam + dermoscopy',
      audience: 'Chronic sun exposure, fair skin, or a non-healing facial bump or sore',
    },
  },
  glioma: {
    tw: {
      oneLiner: '起源於腦部膠質細胞的腫瘤，症狀取決於生長位置與速度。',
      exam: '腦部 MRI（有症狀或家族史時）',
      audience: '出現新發頭痛、癲癇、肢體無力等神經症狀時，盡早至神經科就診',
    },
    en: {
      oneLiner: 'Tumor arising from glial cells in the brain; symptoms depend on location and growth rate.',
      exam: 'Brain MRI (when symptomatic or with family history)',
      audience: 'See neurology promptly for new-onset headaches, seizures, or limb weakness',
    },
  },
  nasopharyngeal_cancer: {
    tw: {
      oneLiner: '鼻咽部黏膜細胞惡變，與 EB 病毒感染及地區家族聚集性有關。',
      exam: '鼻咽內視鏡 + EB 病毒抗體檢測',
      audience: '華南地區居民或有家族史，40 歲以上出現鼻塞、涕中帶血或耳鳴者',
    },
    en: {
      oneLiner: 'Malignant tumor of the upper throat behind the nose, linked to EBV and regional/family clustering.',
      exam: 'Nasopharyngoscopy + EBV antibody blood test',
      audience: 'Age 40+ with family history or endemic background, or blood-tinged nasal discharge/tinnitus',
    },
  },
  melanoma: {
    tw: {
      oneLiner: '源自皮膚黑色素細胞的惡性腫瘤，常由痣的顏色與形狀變化提示。',
      exam: '皮膚鏡檢查 + ABCDE 自我檢查',
      audience: '身上痣較多、長期日曬或有黑色素瘤家族史者，建議每年皮膚科檢查',
    },
    en: {
      oneLiner: 'Malignant tumor of pigment-producing skin cells, often signaled by a changing mole.',
      exam: 'Dermoscopy + ABCDE mole self-check',
      audience: 'Annual dermatology check for many moles, heavy sun exposure, or family history',
    },
  },
  breast_cancer: {
    tw: {
      oneLiner: '乳腺導管或腺體細胞異常增生所形成的惡性腫瘤。',
      exam: '乳房超音波，必要時加做乳房攝影（鉬靶）',
      audience: '女性 40～45 歲起每年檢查 1 次；有家族史或 BRCA 突變者應提前諮詢',
    },
    en: {
      oneLiner: 'Malignant tumor arising from milk ducts or lobular cells in the breast.',
      exam: 'Breast ultrasound, plus mammography as indicated',
      audience: 'Women age 40–45+ annually; consult earlier if family history or BRCA variant',
    },
  },
  cervical_cancer: {
    tw: {
      oneLiner: '子宮頸細胞在持續 HPV 感染等因素影響下發生的惡變。',
      exam: 'HPV 檢測 + 子宮頸抹片（TCT）',
      audience: '女性 25～30 歲起每 3～5 年篩查 1 次，實際頻率依醫師建議',
    },
    en: {
      oneLiner: 'Malignant change in cervical cells, most often driven by persistent HPV infection.',
      exam: 'HPV test + Pap smear (cytology)',
      audience: 'Women age 25–30+ every 3–5 years, following your doctor’s schedule',
    },
  },
  ovarian_cancer: {
    tw: {
      oneLiner: '卵巢細胞異常增生形成的腫瘤，早期症狀較為隱匿。',
      exam: '經陰道超音波 + CA125',
      audience: '女性 40 歲以上，或有卵巢癌、乳癌家族史者，建議每年婦科檢查',
    },
    en: {
      oneLiner: 'Tumor arising from ovarian cells; early symptoms are often subtle or non-specific.',
      exam: 'Transvaginal ultrasound + CA125',
      audience: 'Annual gynecologic check for women 40+ or with ovarian/breast cancer family history',
    },
  },
  uterine_fibroids: {
    tw: {
      oneLiner: '子宮平滑肌長出的良性結節，多數不是癌症，但可能需要定期追蹤。',
      exam: '婦科超音波',
      audience: '女性 30 歲以上，出現經血量明顯增多、經期延長或下腹墜脹時檢查',
    },
    en: {
      oneLiner: 'Benign smooth-muscle growths in the uterus; usually non-cancerous but worth monitoring.',
      exam: 'Pelvic / gynecologic ultrasound',
      audience: 'Women 30+ experiencing heavy periods, prolonged bleeding, or pelvic pressure',
    },
  },
  male_breast_cancer: {
    tw: {
      oneLiner: '男性乳腺組織細胞異常增生形成的惡性腫瘤，較少見但仍需重視。',
      exam: '乳房觸診 + 乳房超音波',
      audience: '男性發現乳房腫塊、乳頭溢液，或有乳癌家族史時盡早就診',
    },
    en: {
      oneLiner: 'Rare malignant tumor of male breast tissue that still warrants prompt evaluation.',
      exam: 'Clinical breast exam + breast ultrasound',
      audience: 'Men noticing a breast lump, nipple discharge, or with family breast cancer history',
    },
  },
  prostate_cancer: {
    tw: {
      oneLiner: '男性攝護腺細胞異常增生形成的惡性腫瘤，多見於中老年男性。',
      exam: '血清 PSA + 直腸指檢',
      audience: '男性 50 歲以上每年檢查 1 次；有攝護腺癌家族史者自 45 歲起',
    },
    en: {
      oneLiner: 'Malignant tumor of the prostate gland, most common in middle-aged and older men.',
      exam: 'Serum PSA + digital rectal exam',
      audience: 'Men age 50+ annually; start at age 45 if family history of prostate cancer',
    },
  },
  testicular_cancer: {
    tw: {
      oneLiner: '睪丸內產生精子的細胞異常增生，常見於年輕男性。',
      exam: '睪丸自我檢查 + 陰囊超音波',
      audience: '15～35 歲男性建議每月自檢，發現腫塊或墜脹感時盡早就醫',
    },
    en: {
      oneLiner: 'Abnormal growth of sperm-producing cells in the testis, most common in younger men.',
      exam: 'Testicular self-exam + scrotal ultrasound',
      audience: 'Monthly self-exam for men 15–35; see a doctor promptly for any lump or heaviness',
    },
  },
};

export function getCancerScreeningMeta(cancerId: string, lang: LocaleCode = 'zh'): CancerScreeningMeta | null {
  const base = CANCER_SCREENING_META[cancerId];
  if (!base) return null;
  if (lang === 'zh') return base;
  if (lang === 'zh-TW' || lang === 'en') {
    const localized = SCREENING_LOCALE_TEXT[cancerId];
    if (!localized) return base;
    const text = lang === 'zh-TW' ? localized.tw : localized.en;
    return {
      ...base,
      oneLiner: text.oneLiner,
      screeningAction: {
        exam: text.exam,
        audience: text.audience,
      },
    };
  }
  const extra = EXTRA_SCREENING_TEXT[lang]?.[cancerId];
  if (!extra) return base;
  return {
    ...base,
    oneLiner: extra.oneLiner,
    screeningAction: {
      exam: extra.exam,
      audience: extra.audience,
    },
  };
}

export function getLocalizedScreeningMeta(cancerId: string, lang: LocaleCode): CancerScreeningMeta | null {
  return getCancerScreeningMeta(cancerId, lang);
}

export function getScreeningMetaForCancer(cancer: CancerEntry, lang: LocaleCode = 'zh'): CancerScreeningMeta | null {
  return getCancerScreeningMeta(cancer.id, lang);
}

export function getLocalizedLifestyleMeta(trigger: LifestyleTrigger, lang: LocaleCode): LifestyleTriggerMeta {
  const base = LIFESTYLE_TRIGGERS[trigger];
  if (lang === 'zh') return base;
  const text =
    lang === 'zh-TW'
      ? LIFESTYLE_TRIGGERS_TW[trigger]
      : lang === 'en'
        ? LIFESTYLE_TRIGGERS_EN[trigger]
        : EXTRA_LIFESTYLE_TRIGGERS[lang][trigger];
  return {
    ...base,
    label: text.label,
    advice: text.advice,
  };
}

export function getBodySystemLabel(system: BodySystem): string {
  return BODY_SYSTEMS.find((item) => item.id === system)?.label ?? '其他';
}

export function getLifestyleAdvice(triggers: LifestyleTrigger[], lang: LocaleCode = 'zh'): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const trigger of triggers) {
    const meta = getLocalizedLifestyleMeta(trigger, lang);
    if (!meta || seen.has(meta.advice)) continue;
    seen.add(meta.advice);
    out.push(meta.advice);
  }
  return out;
}

export function getLocalizedLifestyleAdvice(triggers: LifestyleTrigger[], lang: LocaleCode): string[] {
  return getLifestyleAdvice(triggers, lang);
}
