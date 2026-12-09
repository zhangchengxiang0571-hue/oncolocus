import type { LifestyleTrigger } from './cancerScreeningMeta';

export type ExtraLocaleCode = 'ja' | 'ko' | 'es' | 'fr' | 'de' | 'ru' | 'pt';

export interface LocalizedScreeningEntry {
  oneLiner: string;
  exam: string;
  audience: string;
}

export const EXTRA_LIFESTYLE_TRIGGERS: Record<ExtraLocaleCode, Record<LifestyleTrigger, { label: string; advice: string }>> = {
  ja: {
    smoking: { label: '喫煙・受動喫煙', advice: '禁煙し、受動喫煙や調理時の油煙をできる限り避けましょう。' },
    alcohol: { label: '定期的な飲酒', advice: '飲酒は控えるか禁酒し、特に空腹時や長期の多量飲酒を避けましょう。' },
    diet_salt_oil: { label: '高塩分・塩蔵・揚げ物中心の食事', advice: '塩分・漬物・燻製・揚げ物を控え、新鮮な野菜と果物を増やしましょう。' },
    sun_uv: { label: '強い紫外線・ほくろが多い', advice: '日焼け対策を徹底し、ほくろの大きさ・色・形の変化や出血があれば皮膚科へ。' },
    family_history: { label: 'がんの家族歴', advice: '家族のがん病歴を確認し、診察時に医師へ伝えて早めの検診開始を相談しましょう。' },
    hpv_virus: { label: 'HPV 感染・子宮頸部リスク', advice: 'HPV ワクチン接種を検討し、医師の案内に沿って定期的に HPV/細胞診を受けましょう。' },
    hbv_liver: { label: 'B型・C型肝炎または慢性肝疾患', advice: 'B型・C型肝炎キャリアは定期的に肝機能・AFP・肝臓エコーを受け、禁酒を心がけましょう。' },
    general_checkup: { label: '定期健診の計画', advice: '毎年の定期健診を継続し、異常値が出たら早めに専門科で再検査を受けましょう。' },
  },
  ko: {
    smoking: { label: '흡연 또는 간접흡연', advice: '금연하고 간접흡연과 조리 시 유해 연기를 최대한 피하세요.' },
    alcohol: { label: '잦은 음주', advice: '음주를 줄이거나 중단하고, 특히 공복 음주와 장기간 과음을 피하세요.' },
    diet_salt_oil: { label: '고염·절임·튀김 위주 식단', advice: '짠 음식, 절임, 훈제, 튀김을 줄이고 신선한 채소와 과일을 늘리세요.' },
    sun_uv: { label: '잦은 자외선 노출 또는 점이 많음', advice: '자외선 차단을 철저히 하고 점의 크기·색 변화나 출혈 시 피부과를 방문하세요.' },
    family_history: { label: '암 가족력', advice: '가족의 암 병력을 정리해 진료 시 알리고 조기 검진 시기를 상의하세요.' },
    hpv_virus: { label: 'HPV 감염 또는 자궁경부 위험', advice: 'HPV 예방접종을 확인하고 의사 권장에 따라 정기적인 HPV/세포검사를 받으세요.' },
    hbv_liver: { label: 'B형·C형 간염 또는 만성 간질환', advice: '간염 보균자는 정기적으로 간기능·AFP·간 초음파를 추적하고 금주하세요.' },
    general_checkup: { label: '정기 건강검진 계획', advice: '매년 정기검진을 유지하고 이상 소견이 있으면 전문과 진료를 받으세요.' },
  },
  es: {
    smoking: { label: 'Tabaquismo o humo de segunda mano', advice: 'Deja de fumar y reduce la exposición al humo ajeno y a humos de cocina.' },
    alcohol: { label: 'Consumo habitual de alcohol', advice: 'Limita o evita el alcohol, especialmente en ayunas o en grandes cantidades.' },
    diet_salt_oil: { label: 'Dieta alta en sal, encurtidos o fritos', advice: 'Reduce alimentos salados, encurtidos, ahumados y fritos; aumenta frutas y verduras frescas.' },
    sun_uv: { label: 'Exposición solar frecuente o muchos lunares', advice: 'Usa protección solar y consulta a dermatología si un lunar crece, cambia de color o sangra.' },
    family_history: { label: 'Antecedentes familiares de cáncer', advice: 'Confirma los antecedentes familiares y compártelos con tu médico para valorar un cribado más temprano.' },
    hpv_virus: { label: 'Exposición al VPH o riesgo cervical', advice: 'Consulta sobre la vacuna contra el VPH y mantén tus pruebas periódicas de VPH/citología.' },
    hbv_liver: { label: 'Hepatitis B/C o enfermedad hepática crónica', advice: 'Si eres portador de VHB/VHC, realiza controles periódicos de función hepática, AFP y ecografía, y evita el alcohol.' },
    general_checkup: { label: 'Solo planificación de chequeo rutinario', advice: 'Mantén tus chequeos anuales y acude al especialista ante cualquier valor alterado.' },
  },
  fr: {
    smoking: { label: 'Tabagisme ou tabagisme passif', advice: 'Arrêtez de fumer et limitez l’exposition à la fumée passive et aux fumées de cuisson.' },
    alcohol: { label: 'Consommation régulière d’alcool', advice: 'Limitez ou évitez l’alcool, en particulier à jeun ou de façon excessive.' },
    diet_salt_oil: { label: 'Alimentation riche en sel, salaisons ou fritures', advice: 'Réduisez le sel, les aliments fumés, marinés ou frits ; privilégiez fruits et légumes frais.' },
    sun_uv: { label: 'Exposition solaire ou nombreux grains de beauté', advice: 'Protégez-vous du soleil et consultez un dermatologue si un grain de beauté change d’aspect ou saigne.' },
    family_history: { label: 'Antécédents familiaux de cancer', advice: 'Recensez les antécédents familiaux et signalez-les à votre médecin pour adapter l’âge du dépistage.' },
    hpv_virus: { label: 'Exposition au HPV ou risque cervical', advice: 'Renseignez-vous sur la vaccination HPV et suivez les intervalles de dépistage HPV/frottis.' },
    hbv_liver: { label: 'Hépatite B/C ou maladie chronique du foie', advice: 'En cas de VHB/VHC, planifiez un suivi régulier (bilan hépatique, AFP, échographie) et évitez l’alcool.' },
    general_checkup: { label: 'Planification de bilan de routine', advice: 'Maintenez un bilan annuel régulier et consultez un spécialiste en cas d’anomalie.' },
  },
  de: {
    smoking: { label: 'Rauchen oder Passivrauchen', advice: 'Mit dem Rauchen aufhören und Passivrauch sowie starke Kochdämpfe meiden.' },
    alcohol: { label: 'Regelmäßiger Alkoholkonsum', advice: 'Alkohol reduzieren oder meiden, besonders auf nüchternen Magen oder in größeren Mengen.' },
    diet_salt_oil: { label: 'Salzreiche, gepökelte oder frittierte Kost', advice: 'Weniger salzige, gepökelte, geräucherte und frittierte Speisen; mehr frisches Obst und Gemüse.' },
    sun_uv: { label: 'Häufige Sonne oder viele Muttermale', advice: 'Auf Sonnenschutz achten und bei wachsenden, veränderten oder blutenden Muttermalen zum Hautarzt gehen.' },
    family_history: { label: 'Krebserkrankungen in der Familie', advice: 'Familiengeschichte klären und ärztlich besprechen, ob eine frühere Vorsorge sinnvoll ist.' },
    hpv_virus: { label: 'HPV-Kontakt oder Gebärmutterhals-Risiko', advice: 'HPV-Impfung prüfen und empfohlene HPV-/Pap-Vorsorgeintervalle einhalten.' },
    hbv_liver: { label: 'Hepatitis B/C oder chronische Lebererkrankung', advice: 'Bei HBV/HCV regelmäßig Leberwerte, AFP und Leber-Ultraschall kontrollieren und auf Alkohol verzichten.' },
    general_checkup: { label: 'Nur reguläre Vorsorgeplanung', advice: 'Jährliche Routine-Check-ups wahrnehmen und auffällige Werte fachärztlich abklären.' },
  },
  ru: {
    smoking: { label: 'Курение или пассивное курение', advice: 'Откажитесь от курения и избегайте пассивного курения и кухонного дыма.' },
    alcohol: { label: 'Регулярное употребление алкоголя', advice: 'Ограничьте или исключите алкоголь, особенно регулярное и обильное употребление.' },
    diet_salt_oil: { label: 'Солёная, копчёная или жареная пища', advice: 'Сократите солёные, маринованные, копчёные и жареные блюда; ешьте больше свежих овощей и фруктов.' },
    sun_uv: { label: 'Частое солнце или много родинок', advice: 'Используйте защиту от солнца и обратитесь к дерматологу при изменении размера, цвета или кровоточивости родинки.' },
    family_history: { label: 'Семейный анамнез рака', advice: 'Уточните семейную историю онкозаболеваний и сообщите врачу, чтобы обсудить более ранний скрининг.' },
    hpv_virus: { label: 'ВПЧ или риск рака шейки матки', advice: 'Узнайте о вакцинации против ВПЧ и регулярно проходите ВПЧ-тест и цитологию по рекомендации врача.' },
    hbv_liver: { label: 'Гепатит B/C или хронические болезни печени', advice: 'Носителям ВГВ/ВГС важно регулярно сдавать печёночные пробы, АФП и делать УЗИ печени, исключив алкоголь.' },
    general_checkup: { label: 'Плановый профилактический осмотр', advice: 'Проходите ежегодную диспансеризацию и обращайтесь к специалисту при отклонениях в анализах.' },
  },
  pt: {
    smoking: { label: 'Tabagismo ou fumo passivo', advice: 'Pare de fumar e reduza a exposição à fumaça passiva e fumaça de cozinha.' },
    alcohol: { label: 'Consumo regular de álcool', advice: 'Limite ou evite o álcool, especialmente em excesso ou de estômago vazio.' },
    diet_salt_oil: { label: 'Dieta rica em sal, embutidos ou frituras', advice: 'Reduza alimentos salgados, em conserva, defumados e fritos; aumente frutas e verduras frescas.' },
    sun_uv: { label: 'Exposição solar frequente ou muitas pintas', advice: 'Use protetor solar e procure dermatologia se alguma pinta crescer, mudar de cor ou sangrar.' },
    family_history: { label: 'Histórico familiar de câncer', advice: 'Confirme o histórico familiar e compartilhe com seu médico para avaliar rastreamento mais precoce.' },
    hpv_virus: { label: 'Exposição ao HPV ou risco cervical', advice: 'Informe-se sobre a vacina contra o HPV e siga a periodicidade do exame de HPV/Papanicolau.' },
    hbv_liver: { label: 'Hepatite B/C ou doença hepática crônica', advice: 'Portadores de HBV/HCV devem fazer acompanhamento regular com função hepática, AFP e ultrassom, evitando álcool.' },
    general_checkup: { label: 'Apenas planejamento de check-up de rotina', advice: 'Mantenha seus check-ups anuais e procure um especialista se algum exame vier alterado.' },
  },
};

export const EXTRA_SCREENING_TEXT: Record<ExtraLocaleCode, Record<string, LocalizedScreeningEntry>> = {
  ja: {
    lung_cancer: {
      oneLiner: '喫煙や煙などの長期刺激で肺の細胞が異常増殖して生じる悪性腫瘍です。',
      exam: '低線量胸部CT（LDCT）',
      audience: '50歳以上、長期喫煙者、受動喫煙が多い方、家族歴のある方は年1回推奨',
    },
    pancreatic_cancer: {
      oneLiner: '胃の裏側にある膵臓に発生する悪性腫瘍で、初期症状が出にくいのが特徴です。',
      exam: '腹部エコー / 造影CT・MRI（高リスク群）',
      audience: '40歳以上で家族歴・慢性膵炎・新規発症糖尿病がある方は消化器内科へ相談',
    },
    colorectal_cancer: {
      oneLiner: '大腸・直腸粘膜のポリープの一部が年月を経て悪性化することがあります。',
      exam: '便潜血検査（FIT）＋ 大腸内視鏡',
      audience: '45〜50歳から初回大腸カメラ、以降医師の判断で5〜10年毎（家族歴があれば早めに）',
    },
    gastric_cancer: {
      oneLiner: 'ピロリ菌感染や高塩分食などの影響で胃粘膜の細胞が異常増殖する腫瘍です。',
      exam: 'ピロリ菌検査 ＋ 胃内視鏡（胃カメラ）',
      audience: '40歳以上、ピロリ菌陽性、胃がん家族歴、高塩分食が続く方',
    },
    esophageal_cancer: {
      oneLiner: '喉と胃をつなぐ食道粘膜の悪性腫瘍で、飲み込み時の違和感などが初期サインです。',
      exam: '上部消化管内視鏡（胃カメラ）',
      audience: '40歳以上で喫煙・飲酒歴、熱い飲食物の習慣、家族歴がある方',
    },
    liver_cancer: {
      oneLiner: 'B型・C型肝炎、飲酒、脂肪肝などによる慢性的な肝障害から生じる悪性腫瘍です。',
      exam: '肝臓エコー ＋ 血清AFP検査',
      audience: 'B型・C型肝炎キャリア、肝硬変、家族歴のある方は6か月ごとの検査を推奨',
    },
    kidney_cancer: {
      oneLiner: '血液をろ過する腎臓の細胞から生じる腫瘍で、初期は自覚症状が乏しいことが多いです。',
      exam: '腎・泌尿器エコー ＋ 尿検査',
      audience: '40歳以上で喫煙、肥満、高血圧、または家族歴のある方',
    },
    bladder_cancer: {
      oneLiner: '膀胱内壁の細胞から発生する腫瘍で、痛みのない血尿が代表的なサインです。',
      exam: '尿検査 ＋ 泌尿器エコー（必要時膀胱鏡）',
      audience: '40歳以上で喫煙歴、化学染料への曝露、または無痛性血尿がある方',
    },
    thyroid_cancer: {
      oneLiner: '甲状腺の細胞が異常増殖する腫瘍で、多くは進行が緩やかで予後良好です。',
      exam: '甲状腺エコー ＋ 甲状腺機能（TSH）',
      audience: '30〜40歳以上、首のしこりに気づいた方、または家族歴のある方',
    },
    laryngeal_cancer: {
      oneLiner: '声帯や喉頭周囲の細胞ががん化するもので、長引く声のかすれが特徴です。',
      exam: '喉頭内視鏡検査',
      audience: '40歳以上で喫煙・飲酒歴がある方、または2週間以上声がかすれる方',
    },
    oral_cancer: {
      oneLiner: '喫煙・飲酒などの慢性刺激で口腔粘膜や舌の細胞が悪性化する腫瘍です。',
      exam: '歯科・口腔外科検診 / 粘膜チェック',
      audience: '40歳以上で喫煙・飲酒歴がある方、または2週間以上治らない口内炎がある方',
    },
    cll: {
      oneLiner: '骨髄で未熟なリンパ球が増え続ける、比較的進行の緩やかな白血病です。',
      exam: '血液検査（CBC）＋ リンパ節・肝脾触診',
      audience: '40歳以上で健診のリンパ球高値が続く方やリンパ節の腫れがある方',
    },
    lymphoma: {
      oneLiner: 'リンパ系の細胞が異常増殖する腫瘍で、痛みのないリンパ節の腫れが典型的です。',
      exam: '血液検査 ＋ リンパ節エコー ＋ LDH',
      audience: '原因不明のリンパ節腫脹・発熱・寝汗・体重減少があれば血液内科へ',
    },
    multiple_myeloma: {
      oneLiner: '骨髄の形質細胞が異常増殖し、骨・腎臓・造血に影響を及ぼす血液腫瘍です。',
      exam: '血液検査 ＋ 血清蛋白電気泳動 ＋ 免疫グロブリン',
      audience: '50歳以上で原因不明の骨痛、貧血、腎機能低下がある方',
    },
    basal_cell_carcinoma: {
      oneLiner: '皮膚の基底層から生じる腫瘍で、進行が遅く他臓器への転移はまれです。',
      exam: '皮膚科診察 ＋ ダーモスコピー',
      audience: '紫外線曝露が多い方、顔面に治りにくい小さなできものや潰瘍がある方',
    },
    glioma: {
      oneLiner: '脳のグリア細胞から発生する腫瘍で、症状は発生部位と進行速度により異なります。',
      exam: '頭部MRI（症状や家族歴がある場合）',
      audience: '新たな頭痛、けいれん、手足の脱力などの神経症状があれば脳神経内科・外科へ',
    },
    nasopharyngeal_cancer: {
      oneLiner: '鼻の奥の上咽頭粘膜に発生する悪性腫瘍で、EBウイルスや家族集積と関連します。',
      exam: '上咽頭内視鏡 ＋ EBウイルス抗体検査',
      audience: '40歳以上で家族歴・好発地域出身の方、血性鼻汁や耳鳴りがある方',
    },
    melanoma: {
      oneLiner: '皮膚のメラニン産生細胞から生じる悪性腫瘍で、ほくろの変化が手がかりになります。',
      exam: 'ダーモスコピー ＋ ABCDE セルフチェック',
      audience: 'ほくろが多い方、強い日焼け歴や家族歴のある方は年1回の皮膚科受診を推奨',
    },
    breast_cancer: {
      oneLiner: '乳腺の乳管や小葉の細胞が異常増殖して生じる悪性腫瘍です。',
      exam: '乳房エコー（必要に応じマンモグラフィ併用）',
      audience: '40〜45歳以上の女性は年1回；家族歴やBRCA変異があれば早めに相談',
    },
    cervical_cancer: {
      oneLiner: '持続的なHPV感染などを背景に子宮頸部の細胞ががん化する腫瘍です。',
      exam: 'HPV 検査 ＋ 子宮頸部細胞診',
      audience: '25〜30歳以上の女性は医師の案内に従い3〜5年ごとに受診',
    },
    ovarian_cancer: {
      oneLiner: '卵巣の細胞から発生する腫瘍で、初期は自覚症状がわかりにくいのが特徴です。',
      exam: '経腟エコー ＋ CA125',
      audience: '40歳以上の女性、または卵巣がん・乳がん家族歴がある方は年1回の婦人科検診',
    },
    uterine_fibroids: {
      oneLiner: '子宮平滑筋にできる良性のこぶで、多くはがんではありませんが経過観察が必要です。',
      exam: '婦人科エコー検査',
      audience: '30歳以上の女性で過多月経、月経期間の延長、下腹部の張りがある方',
    },
    male_breast_cancer: {
      oneLiner: '男性の乳腺組織に発生するまれな悪性腫瘍ですが、早期確認が大切です。',
      exam: '乳房視触診 ＋ 乳房エコー',
      audience: '胸のしこり・乳頭分泌物がある男性、または乳がん家族歴がある方',
    },
    prostate_cancer: {
      oneLiner: '中高年男性に多い前立腺の悪性腫瘍です。',
      exam: '血清PSA検査 ＋ 直腸診',
      audience: '50歳以上の男性は年1回；前立腺がん家族歴がある方は45歳から開始',
    },
    testicular_cancer: {
      oneLiner: '若い男性に多く見られる精巣の細胞由来の腫瘍です。',
      exam: '精巣セルフチェック ＋ 陰嚢エコー',
      audience: '15〜35歳の男性は月1回の自己確認を推奨；しこりや違和感があれば受診',
    },
  },

  ko: {
    lung_cancer: {
      oneLiner: '흡연이나 유해 연기 등의 장기 자극으로 폐 세포가 비정상 증식해 생기는 악성 종양입니다.',
      exam: '저선량 흉부 CT(LDCT)',
      audience: '50세 이상, 장기 흡연자, 간접흡연 노출 또는 가족력이 있는 경우 연 1회 권장',
    },
    pancreatic_cancer: {
      oneLiner: '위 뒤쪽 췌장에 생기는 악성 종양으로 초기 증상이 뚜렷하지 않은 편입니다.',
      exam: '복부 초음파 / 조영 CT 또는 MRI(고위험군)',
      audience: '40세 이상이며 가족력, 만성 췌장염, 신규 당뇨병이 있으면 소화기내과 상담',
    },
    colorectal_cancer: {
      oneLiner: '대장·직장 점막의 용종 중 일부가 수년에 걸쳐 악성으로 변할 수 있습니다.',
      exam: '분변잠혈검사(FIT) + 대장내시경',
      audience: '45~50세 첫 대장내시경 후 의사 권장에 따라 5~10년 주기(가족력 시 조기 시작)',
    },
    gastric_cancer: {
      oneLiner: '헬리코박터균 감염과 고염 식습관 등의 영향으로 위 점막 세포가 비정상 증식합니다.',
      exam: '헬리코박터 검사 + 위내시경',
      audience: '40세 이상, 헬리코박터 양성, 위암 가족력 또는 장기 고염 식습관자',
    },
    esophageal_cancer: {
      oneLiner: '식도 점막 세포가 악성화되는 종양으로 삼킴 시 이물감이 초기 신호일 수 있습니다.',
      exam: '상부위장관 내시경(위내시경)',
      audience: '40세 이상이며 흡연·음주, 뜨거운 음식 섭취 또는 가족력이 있는 경우',
    },
    liver_cancer: {
      oneLiner: 'B형·C형 간염, 음주, 지방간 등 만성 간 손상 후 발생하는 악성 종양입니다.',
      exam: '간 초음파 + 혈청 AFP 검사',
      audience: 'B형·C형 간염 보균자, 간경변증 또는 가족력이 있는 경우 6개월마다 권장',
    },
    kidney_cancer: {
      oneLiner: '혈액을 거르는 신장 세포에서 발생하는 종양으로 초기 증상이 없는 경우가 많습니다.',
      exam: '신장·비뇨기 초음파 + 소변검사',
      audience: '40세 이상이며 흡연, 비만, 고혈압 또는 가족력이 있는 경우',
    },
    bladder_cancer: {
      oneLiner: '방광 내벽 세포에서 생기는 종양으로 통증 없는 혈뇨가 대표적인 초기 신호입니다.',
      exam: '소변검사 + 비뇨기 초음파(필요 시 방광경)',
      audience: '40세 이상 흡연자, 화학 염료 노출자 또는 무통성 혈뇨가 있는 경우',
    },
    thyroid_cancer: {
      oneLiner: '갑상선 세포의 비정상 증식으로 대부분 진행이 느리고 예후가 좋은 편입니다.',
      exam: '갑상선 초음파 + 갑상선 기능(TSH)',
      audience: '30~40세 이상, 목 결절이 만져지거나 가족력이 있는 경우',
    },
    laryngeal_cancer: {
      oneLiner: '성대나 후두 조직 세포의 악성화로 지속적인 쉰목소리가 흔한 초기 증상입니다.',
      exam: '후두내시경 검사',
      audience: '40세 이상 흡연·음주자 또는 2주 이상 쉰목소리가 지속되는 경우',
    },
    oral_cancer: {
      oneLiner: '흡연·음주 등의 만성 자극으로 구강 점막이나 혀 세포가 악성화되는 종양입니다.',
      exam: '구강 검진 / 구강 점막 검사',
      audience: '40세 이상 흡연·음주자 또는 2주 이상 낫지 않는 구강 궤양이 있는 경우',
    },
    cll: {
      oneLiner: '골수에서 미성숙 림프구가 과도하게 생성되는 비교적 진행이 느린 백혈병입니다.',
      exam: '일반혈액검사(CBC) + 림프절·간비장 촉진',
      audience: '40세 이상에서 검진상 림프구 지속 상승 또는 림프절 비대가 있는 경우',
    },
    lymphoma: {
      oneLiner: '림프계의 림프구가 비정상 증식하는 종양으로 통증 없는 림프절 비대가 흔합니다.',
      exam: '혈액검사 + 림프절 초음파 + LDH',
      audience: '원인 불명의 림프절 비대, 발열, 야간 발한, 체중 감소 시 혈액내과 진료',
    },
    multiple_myeloma: {
      oneLiner: '골수 형질세포의 비정상 증식으로 뼈, 신장, 조혈 기능에 영향을 미칩니다.',
      exam: '혈액검사 + 혈청 단백 전기영동 + 면역글로불린',
      audience: '50세 이상에서 원인 불명의 뼈 통증, 빈혈, 신장 기능 저하가 있는 경우',
    },
    basal_cell_carcinoma: {
      oneLiner: '피부 표층 기저세포에서 생기며 진행이 느리고 전이가 매우 드뭅니다.',
      exam: '피부과 진찰 + 피부확대경(더모스코피)',
      audience: '자외선 노출이 많거나 얼굴에 잘 낫지 않는 결절·궤양이 있는 경우',
    },
    glioma: {
      oneLiner: '뇌의 신경교세포에서 발생하는 종양으로 위치와 속도에 따라 증상이 다릅니다.',
      exam: '뇌 MRI(증상 또는 가족력 시)',
      audience: '새로운 두통, 발작, 팔다리 힘 빠짐 등 신경 증상 시 신경과·신경외과 진료',
    },
    nasopharyngeal_cancer: {
      oneLiner: '코 뒤쪽 비인두 점막의 악성 종양으로 EBV 감염 및 가족력과 관련이 있습니다.',
      exam: '비인두 내시경 + EBV 항체 검사',
      audience: '40세 이상 가족력·고발 지역 출신이거나 피 섞인 콧물·이명이 있는 경우',
    },
    melanoma: {
      oneLiner: '피부 멜라닌 세포에서 발생하는 악성 종양으로 점의 크기·색 변화가 신호입니다.',
      exam: '피부확대경 + ABCDE 자가점검',
      audience: '점이 많거나 자외선 노출, 가족력이 있는 경우 연 1회 피부과 검진 권장',
    },
    breast_cancer: {
      oneLiner: '유방의 유관이나 소엽 세포가 비정상 증식해 형성되는 악성 종양입니다.',
      exam: '유방 초음파(필요 시 유방촬영술 병행)',
      audience: '40~45세 이상 여성 연 1회; 가족력이나 BRCA 변이가 있으면 조기 상담',
    },
    cervical_cancer: {
      oneLiner: '지속적인 HPV 감염 등의 영향으로 자궁경부 세포가 악성화되는 종양입니다.',
      exam: 'HPV 검사 + 자궁경부 세포검사(Pap/TCT)',
      audience: '25~30세 이상 여성은 의사 일정에 따라 3~5년마다 검진',
    },
    ovarian_cancer: {
      oneLiner: '난소 세포에서 발생하는 종양으로 초기 증상이 모호해 발견이 늦기 쉽습니다.',
      exam: '질 초음파 + CA125',
      audience: '40세 이상 여성 또는 난소암·유방암 가족력이 있는 경우 연 1회 부인과 검진',
    },
    uterine_fibroids: {
      oneLiner: '자궁 평활근에 생기는 양성 결절로 대부분 암이 아니지만 정기 추적이 필요할 수 있습니다.',
      exam: '부인과 초음파',
      audience: '30세 이상 여성에서 월경량 과다, 생리 기간 연장, 하복부 압박감이 있을 때',
    },
    male_breast_cancer: {
      oneLiner: '남성 유방 조직에 발생하는 드문 악성 종양이지만 조기 확인이 중요합니다.',
      exam: '유방 진찰 + 유방 초음파',
      audience: '가슴 멍울이나 유두 분비물이 있거나 유방암 가족력이 있는 남성',
    },
    prostate_cancer: {
      oneLiner: '중장년 남성에게 흔한 전립선 세포의 악성 종양입니다.',
      exam: '혈청 PSA + 직장수지검사',
      audience: '50세 이상 남성 연 1회; 전립선암 가족력이 있으면 45세부터 시작',
    },
    testicular_cancer: {
      oneLiner: '젊은 남성에게 비교적 흔한 고환 내 생식세포 유래 종양입니다.',
      exam: '고환 자가검진 + 음낭 초음파',
      audience: '15~35세 남성은 매월 자가검진 권장; 멍울이나 묵직함이 있으면 즉시 진료',
    },
  },

  es: {
    lung_cancer: {
      oneLiner: 'Tumor maligno causado por el crecimiento anómalo de células pulmonares tras exposición prolongada al humo.',
      exam: 'TC torácica de baja dosis (LDCT)',
      audience: 'Anual en adultos de 50+ años, fumadores de larga duración, humo pasivo o antecedentes familiares',
    },
    pancreatic_cancer: {
      oneLiner: 'Tumor maligno del páncreas detrás del estómago; sus señales tempranas suelen ser silenciosas.',
      exam: 'Ecografía abdominal / TC o RM con contraste (alto riesgo)',
      audience: 'Mayores de 40 años con antecedentes familiares, pancreatitis crónica o diabetes reciente',
    },
    colorectal_cancer: {
      oneLiner: 'Pólipos en la mucosa del colon o recto que pueden malignizarse con el paso de los años.',
      exam: 'Sangre oculta en heces (FIT) + colonoscopia',
      audience: 'Primera colonoscopia a los 45–50 años y luego cada 5–10 años; antes si hay antecedentes',
    },
    gastric_cancer: {
      oneLiner: 'Crecimiento anómalo de la mucosa gástrica influido por H. pylori y factores dietéticos.',
      exam: 'Prueba de H. pylori + gastroscopia',
      audience: 'Mayores de 40 años, H. pylori positivo, antecedentes familiares o dieta alta en sal',
    },
    esophageal_cancer: {
      oneLiner: 'Alteración maligna del revestimiento esofágico; la sensación de dificultad al tragar es una alerta temprana.',
      exam: 'Endoscopia digestiva alta (gastroscopia)',
      audience: 'Mayores de 40 años con tabaquismo/alcohol, bebidas muy calientes o antecedentes familiares',
    },
    liver_cancer: {
      oneLiner: 'Tumor hepático maligno tras daño crónico por hepatitis B/C, alcohol o hígado graso.',
      exam: 'Ecografía hepática + AFP sérica',
      audience: 'Cada 6 meses en portadores de VHB/VHC, cirrosis o antecedentes familiares',
    },
    kidney_cancer: {
      oneLiner: 'Tumor en las células renales que filtran la sangre; en fases iniciales suele cursar sin síntomas.',
      exam: 'Ecografía renal/urinaria + análisis de orina',
      audience: 'Mayores de 40 años con tabaquismo, obesidad, hipertensión o antecedentes familiares',
    },
    bladder_cancer: {
      oneLiner: 'Tumor del revestimiento vesical; la sangre indolora en la orina es un signo clásico.',
      exam: 'Análisis de orina + ecografía urinaria (cistoscopia si procede)',
      audience: 'Mayores de 40 años con tabaquismo, exposición a tintes químicos o hematuria indolora',
    },
    thyroid_cancer: {
      oneLiner: 'Crecimiento anómalo de células tiroideas; la mayoría evoluciona lentamente con buen pronóstico.',
      exam: 'Ecografía tiroidea + análisis de TSH',
      audience: 'Mayores de 30–40 años, nódulo palpable en el cuello o antecedentes familiares',
    },
    laryngeal_cancer: {
      oneLiner: 'Alteración maligna de las cuerdas vocales o laringe; la ronquera persistente es frecuente al inicio.',
      exam: 'Laringoscopia',
      audience: 'Mayores de 40 años con tabaco/alcohol o ronquera que dura más de 2 semanas',
    },
    oral_cancer: {
      oneLiner: 'Alteración maligna de la mucosa oral o lengua por irritación crónica de tabaco o alcohol.',
      exam: 'Examen oral / cribado de mucosa bucal',
      audience: 'Mayores de 40 años con tabaco/alcohol o úlceras bucales que no curan en >2 semanas',
    },
    cll: {
      oneLiner: 'Leucemia de evolución lenta en la que la médula ósea produce demasiados linfocitos inmaduros.',
      exam: 'Hemograma completo (CBC) + exploración ganglionar',
      audience: 'Mayores de 40 años con linfocitos persistentemente elevados o ganglios inflamados',
    },
    lymphoma: {
      oneLiner: 'Tumor de linfocitos del sistema linfático, a menudo manifestado por ganglios indoloros aumentados.',
      exam: 'Hemograma + ecografía ganglionar + LDH',
      audience: 'Acudir a hematología ante ganglios inflamados, fiebre, sudores nocturnos o pérdida de peso',
    },
    multiple_myeloma: {
      oneLiner: 'Proliferación anómala de células plasmáticas en médula ósea que afecta huesos, riñones y sangre.',
      exam: 'Hemograma + electroforesis sérica + inmunoglobulinas',
      audience: 'Mayores de 50 años con dolor óseo inexplicable, anemia o alteración renal',
    },
    basal_cell_carcinoma: {
      oneLiner: 'Tumor cutáneo de crecimiento lento en la capa basal que rara vez produce metástasis.',
      exam: 'Revisión dermatológica + dermatoscopia',
      audience: 'Exposición solar crónica, piel clara o lesión/úlcera facial que no cicatriza',
    },
    glioma: {
      oneLiner: 'Tumor originado en células gliales del cerebro; sus síntomas dependen de la ubicación.',
      exam: 'RM cerebral (con síntomas o antecedentes)',
      audience: 'Consultar a neurología ante cefaleas nuevas, convulsiones o debilidad en extremidades',
    },
    nasopharyngeal_cancer: {
      oneLiner: 'Tumor maligno de la parte posterior nasal vinculado al virus EBV y factores regionales/familiares.',
      exam: 'Nasofaringoscopia + serología de EBV',
      audience: 'Mayores de 40 años con antecedentes familiares o secreción nasal con sangre/acúfenos',
    },
    melanoma: {
      oneLiner: 'Tumor maligno de las células pigmentarias de la piel, a menudo anunciado por un lunar cambiante.',
      exam: 'Dermatoscopia + autoexamen ABCDE',
      audience: 'Revisión dermatológica anual si tienes muchos lunares, sol intenso o antecedentes',
    },
    breast_cancer: {
      oneLiner: 'Tumor maligno originado en los conductos o lóbulos mamarios.',
      exam: 'Ecografía mamaria y mamografía según indicación',
      audience: 'Mujeres de 40–45+ años anualmente; antes si hay antecedentes familiares o variante BRCA',
    },
    cervical_cancer: {
      oneLiner: 'Transformación maligna de células del cuello uterino, asociada principalmente a infección persistente por VPH.',
      exam: 'Prueba de VPH + citología cervical',
      audience: 'Mujeres de 25–30+ años cada 3–5 años según pauta médica',
    },
    ovarian_cancer: {
      oneLiner: 'Tumor originado en células ováricas cuyos síntomas tempranos suelen ser inespecíficos.',
      exam: 'Ecografía transvaginal + CA125',
      audience: 'Revisión ginecológica anual en mujeres de 40+ años o con antecedentes de ovario/mama',
    },
    uterine_fibroids: {
      oneLiner: 'Nódulos benignos del músculo uterino; no suelen ser cáncer, pero conviene vigilarlos.',
      exam: 'Ecografía ginecológica / pélvica',
      audience: 'Mujeres de 30+ años con reglas abundantes, sangrado prolongado o presión pélvica',
    },
    male_breast_cancer: {
      oneLiner: 'Tumor maligno poco frecuente del tejido mamario masculino que requiere evaluación oportuna.',
      exam: 'Exploración mamaria + ecografía mamaria',
      audience: 'Hombres con bulto mamario, secreción del pezón o antecedentes familiares',
    },
    prostate_cancer: {
      oneLiner: 'Tumor maligno de la próstata, más frecuente en hombres de mediana edad y mayores.',
      exam: 'PSA sérico + tacto rectal',
      audience: 'Hombres de 50+ años anualmente; desde los 45 años si hay antecedentes familiares',
    },
    testicular_cancer: {
      oneLiner: 'Crecimiento anómalo de células germinales testiculares, más común en hombres jóvenes.',
      exam: 'Autoexamen testicular + ecografía escrotal',
      audience: 'Autoexamen mensual en hombres de 15–35 años; consultar ante cualquier bulto o pesadez',
    },
  },

  fr: {
    lung_cancer: {
      oneLiner: 'Tumeur maligne due à une prolifération anormale des cellules pulmonaires après exposition prolongée à la fumée.',
      exam: 'Scanner thoracique faible dose (LDCT)',
      audience: 'Annuel dès 50 ans chez les fumeurs de longue date, exposés au tabagisme passif ou avec antécédents',
    },
    pancreatic_cancer: {
      oneLiner: 'Tumeur maligne du pancréas situé derrière l’estomac, souvent silencieuse au stade précoce.',
      exam: 'Échographie abdominale / scanner ou IRM avec contraste (haut risque)',
      audience: 'Dès 40 ans avec antécédents familiaux, pancréatite chronique ou diabète récent : avis gastro-entérologue',
    },
    colorectal_cancer: {
      oneLiner: 'Polypes de la paroi du côlon ou du rectum dont certains peuvent devenir malins avec le temps.',
      exam: 'Test immunologique fécal (FIT) + coloscopie',
      audience: 'Première coloscopie à 45–50 ans puis tous les 5–10 ans selon le médecin ; plus tôt si antécédents',
    },
    gastric_cancer: {
      oneLiner: 'Prolifération anormale de la muqueuse gastrique favorisée par H. pylori et l’alimentation.',
      exam: 'Test H. pylori + gastroscopie',
      audience: 'Dès 40 ans, H. pylori positif, antécédents familiaux ou alimentation très salée',
    },
    esophageal_cancer: {
      oneLiner: 'Atteinte maligne de la paroi de l’œsophage ; une gêne à la déglutition peut être un signe précoce.',
      exam: 'Endoscopie digestive haute (gastroscopie)',
      audience: 'Dès 40 ans avec tabac/alcool, aliments très chauds ou salaisons, ou antécédents familiaux',
    },
    liver_cancer: {
      oneLiner: 'Tumeur maligne du foie après atteinte chronique (hépatite B/C, alcool ou stéatose).',
      exam: 'Échographie hépatique + dosage AFP',
      audience: 'Tous les 6 mois chez les porteurs de VHB/VHC, en cas de cirrhose ou d’antécédents familiaux',
    },
    kidney_cancer: {
      oneLiner: 'Tumeur des cellules rénales filtrant le sang, souvent asymptomatique au début.',
      exam: 'Échographie rénale/urinaire + analyse d’urine',
      audience: 'Dès 40 ans avec tabagisme, obésité, hypertension ou antécédents familiaux',
    },
    bladder_cancer: {
      oneLiner: 'Tumeur de la paroi vésicale ; du sang indolore dans les urines est un signe classique.',
      exam: 'Analyse d’urine + échographie urinaire (cystoscopie si besoin)',
      audience: 'Dès 40 ans avec tabagisme, exposition chimique ou hématurie indolore',
    },
    thyroid_cancer: {
      oneLiner: 'Prolifération anormale des cellules thyroïdiennes, le plus souvent lente et de bon pronostic.',
      exam: 'Échographie thyroïdienne + dosage TSH',
      audience: 'Dès 30–40 ans, nodule cervical palpable ou antécédents familiaux',
    },
    laryngeal_cancer: {
      oneLiner: 'Atteinte maligne des cordes vocales ou du larynx ; un enrouement durable est un signe fréquent.',
      exam: 'Laryngoscopie',
      audience: 'Dès 40 ans avec tabac/alcool ou enrouement persistant plus de 2 semaines',
    },
    oral_cancer: {
      oneLiner: 'Transformation maligne de la muqueuse buccale ou de la langue liée au tabac ou à l’alcool.',
      exam: 'Examen buccal / dépistage muqueux',
      audience: 'Dès 40 ans avec tabac/alcool ou ulcération buccale persistante >2 semaines',
    },
    cll: {
      oneLiner: 'Leucémie d’évolution lente où la moelle osseuse produit trop de lymphocytes immatures.',
      exam: 'Numération formule sanguine (NFS) + examen ganglionnaire',
      audience: 'Dès 40 ans en cas de lymphocytose persistante ou de ganglions augmentés',
    },
    lymphoma: {
      oneLiner: 'Tumeur des lymphocytes du système lymphatique, souvent révélée par des ganglions indolores.',
      exam: 'NFS + échographie ganglionnaire + LDH',
      audience: 'Consulter en hématologie en cas de ganglions enflés, fièvre, sueurs nocturnes ou perte de poids',
    },
    multiple_myeloma: {
      oneLiner: 'Prolifération anormale des plasmocytes médullaires affectant os, reins et numération sanguine.',
      exam: 'NFS + électrophorèse des protéines sériques + immunoglobulines',
      audience: 'Dès 50 ans en cas de douleurs osseuses inexpliquées, anémie ou atteinte rénale',
    },
    basal_cell_carcinoma: {
      oneLiner: 'Tumeur cutanée lente de la couche basale qui métastase très rarement.',
      exam: 'Examen dermatologique + dermoscopie',
      audience: 'Exposition solaire chronique, peau claire ou lésion faciale ne cicatrisant pas',
    },
    glioma: {
      oneLiner: 'Tumeur issue des cellules gliales cérébrales ; les symptômes varient selon la localisation.',
      exam: 'IRM cérébrale (en cas de symptômes ou d’antécédents)',
      audience: 'Avis neurologique rapide devant céphalées nouvelles, crises ou faiblesse d’un membre',
    },
    nasopharyngeal_cancer: {
      oneLiner: 'Tumeur maligne de l’arrière-nez associée au virus EBV et à des facteurs régionaux/familiaux.',
      exam: 'Nasofibroscopie + sérologie EBV',
      audience: 'Dès 40 ans avec antécédents familiaux ou écoulement nasal sanglant/acouphènes',
    },
    melanoma: {
      oneLiner: 'Tumeur maligne des cellules pigmentaires cutanées, souvent signalée par un grain de beauté qui change.',
      exam: 'Dermoscopie + auto-surveillance ABCDE',
      audience: 'Bilan dermatologique annuel si nombreux nævus, fort soleil ou antécédents familiaux',
    },
    breast_cancer: {
      oneLiner: 'Tumeur maligne développée aux dépens des canaux ou lobules mammaires.',
      exam: 'Échographie mammaire, plus mammographie selon indication',
      audience: 'Femmes dès 40–45 ans chaque année ; plus tôt en cas d’antécédents ou variant BRCA',
    },
    cervical_cancer: {
      oneLiner: 'Transformation maligne des cellules du col utérin, le plus souvent liée à un HPV persistant.',
      exam: 'Test HPV + frottis cervical',
      audience: 'Femmes dès 25–30 ans tous les 3–5 ans selon le suivi médical',
    },
    ovarian_cancer: {
      oneLiner: 'Tumeur des cellules ovariennes dont les signes précoces restent souvent discrets.',
      exam: 'Échographie endovaginale + CA125',
      audience: 'Suivi gynécologique annuel dès 40 ans ou en cas d’antécédents ovaire/sein',
    },
    uterine_fibroids: {
      oneLiner: 'Tumeurs bénignes du muscle utérin ; généralement non cancéreuses mais à surveiller.',
      exam: 'Échographie pelvienne / gynécologique',
      audience: 'Femmes dès 30 ans avec règles abondantes, prolongées ou pesanteur pelvienne',
    },
    male_breast_cancer: {
      oneLiner: 'Tumeur maligne rare du tissu mammaire masculin nécessitant une évaluation rapide.',
      exam: 'Examen clinique mammaire + échographie mammaire',
      audience: 'Hommes présentant une masse mammaire, un écoulement ou des antécédents familiaux',
    },
    prostate_cancer: {
      oneLiner: 'Tumeur maligne de la prostate, surtout fréquente chez l’homme d’âge mûr ou âgé.',
      exam: 'Dosage PSA sérique + toucher rectal',
      audience: 'Hommes dès 50 ans chaque année ; dès 45 ans en cas d’antécédents familiaux',
    },
    testicular_cancer: {
      oneLiner: 'Prolifération anormale de cellules germinales testiculaires, surtout chez l’homme jeune.',
      exam: 'Auto-examen testiculaire + échographie scrotale',
      audience: 'Auto-examen mensuel entre 15 et 35 ans ; consulter rapidement en cas de masse ou lourdeur',
    },
  },

  de: {
    lung_cancer: {
      oneLiner: 'Bösartiger Tumor durch abnormes Wachstum von Lungenzellen nach langfristiger Rauchbelastung.',
      exam: 'Niedrigdosis-Thorax-CT (LDCT)',
      audience: 'Jährlich ab 50 Jahren bei langjährigem Rauchen, starkem Passivrauch oder Familiengeschichte',
    },
    pancreatic_cancer: {
      oneLiner: 'Bösartiger Tumor der Bauchspeicheldrüse hinter dem Magen; Frühzeichen sind oft unauffällig.',
      exam: 'Oberbauch-Ultraschall / Kontrast-CT oder MRT (Hochrisiko)',
      audience: 'Ab 40 Jahren mit Familiengeschichte, chronischer Pankreatitis oder neuem Diabetes: Gastroenterologie',
    },
    colorectal_cancer: {
      oneLiner: 'Polypen der Dickdarm- oder Enddarmschleimhaut, die über Jahre bösartig werden können.',
      exam: 'Stuhltest auf okkultes Blut (FIT) + Darmspiegelung',
      audience: 'Erste Koloskopie ab 45–50 Jahren, dann alle 5–10 Jahre; früher bei Familiengeschichte',
    },
    gastric_cancer: {
      oneLiner: 'Abnormes Wachstum der Magenschleimhaut, begünstigt durch H. pylori und Ernährungsfaktoren.',
      exam: 'H.-pylori-Test + Magenspiegelung (Gastroskopie)',
      audience: 'Ab 40 Jahren, H.-pylori-positiv, Familiengeschichte oder sehr salzreiche Ernährung',
    },
    esophageal_cancer: {
      oneLiner: 'Bösartige Veränderung der Speiseröhrenschleimhaut; Schluckbeschwerden sind ein frühes Warnsignal.',
      exam: 'Magenspiegelung (obere Endoskopie)',
      audience: 'Ab 40 Jahren bei Rauchen/Alkohol, sehr heißen/gepökelten Speisen oder Familiengeschichte',
    },
    liver_cancer: {
      oneLiner: 'Bösartiger Lebertumor nach chronischer Schädigung durch Hepatitis B/C, Alkohol oder Fettleber.',
      exam: 'Leber-Ultraschall + Serum-AFP',
      audience: 'Alle 6 Monate bei HBV/HCV-Trägern, Leberzirrhose oder Familiengeschichte',
    },
    kidney_cancer: {
      oneLiner: 'Tumor der blutfilternden Nierenzellen; im Frühstadium meist ohne spürbare Beschwerden.',
      exam: 'Nieren-/Harnwegs-Ultraschall + Urinanalyse',
      audience: 'Ab 40 Jahren bei Rauchen, Übergewicht, Bluthochdruck oder Familiengeschichte',
    },
    bladder_cancer: {
      oneLiner: 'Tumor der Blasenschleimhaut; schmerzloses Blut im Urin ist ein klassisches Frühzeichen.',
      exam: 'Urinanalyse + Harnwegs-Ultraschall (bei Bedarf Zystoskopie)',
      audience: 'Ab 40 Jahren bei Rauchen, Kontakt zu Farbstoffen oder schmerzlosem Blut im Urin',
    },
    thyroid_cancer: {
      oneLiner: 'Abnormes Wachstum von Schilddrüsenzellen; wächst meist langsam mit günstiger Prognose.',
      exam: 'Schilddrüsen-Ultraschall + TSH-Blutwert',
      audience: 'Ab 30–40 Jahren, tastbarer Halsknoten oder Familiengeschichte',
    },
    laryngeal_cancer: {
      oneLiner: 'Bösartige Veränderung an Stimmbändern oder Kehlkopf; anhaltende Heiserkeit ist typisch.',
      exam: 'Kehlkopfspiegelung (Laryngoskopie)',
      audience: 'Ab 40 Jahren bei Rauchen/Alkohol oder Heiserkeit über mehr als 2 Wochen',
    },
    oral_cancer: {
      oneLiner: 'Bösartige Veränderung der Mundschleimhaut oder Zunge durch Tabak- oder Alkoholreizung.',
      exam: 'Zahnärztliche / HNO-Schleimhautkontrolle',
      audience: 'Ab 40 Jahren bei Rauchen/Alkohol oder nicht heilenden Mundgeschwüren >2 Wochen',
    },
    cll: {
      oneLiner: 'Langsam fortschreitende Leukämie mit übermäßiger Bildung unreifer Lymphozyten im Knochenmark.',
      exam: 'Großes Blutbild (CBC) + Lymphknoten-/Milzuntersuchung',
      audience: 'Ab 40 Jahren bei anhaltend erhöhten Lymphozyten oder geschwollenen Lymphknoten',
    },
    lymphoma: {
      oneLiner: 'Tumor der Lymphozyten im Lymphsystem, oft mit schmerzlosen Lymphknotenschwellungen.',
      exam: 'Blutbild + Lymphknoten-Ultraschall + Serum-LDH',
      audience: 'Hämatologie bei unklaren Lymphknotenschwellungen, Fieber, Nachtschweiß oder Gewichtsverlust',
    },
    multiple_myeloma: {
      oneLiner: 'Abnorme Vermehrung von Plasmazellen im Knochenmark mit Wirkung auf Knochen, Nieren und Blut.',
      exam: 'Blutbild + Serumelektrophorese + Immunglobuline',
      audience: 'Ab 50 Jahren bei unklaren Knochenschmerzen, Blutarmut oder Nierenveränderungen',
    },
    basal_cell_carcinoma: {
      oneLiner: 'Langsam wachsender Hauttumor der Basalschicht, der nur sehr selten streut.',
      exam: 'Hautärztliche Untersuchung + Dermatoskopie',
      audience: 'Viel Sonne, helle Haut oder nicht heilende Knötchen/Wunden im Gesicht',
    },
    glioma: {
      oneLiner: 'Tumor der Gliazellen im Gehirn; Beschwerden hängen von Lage und Wachstum ab.',
      exam: 'Schädel-MRT (bei Symptomen oder Familiengeschichte)',
      audience: 'Neurologie bei neuen Kopfschmerzen, Krampfanfällen oder Lähmungserscheinungen',
    },
    nasopharyngeal_cancer: {
      oneLiner: 'Bösartiger Tumor im Nasenrachenraum, verbunden mit EBV und regionaler/familiärer Häufung.',
      exam: 'Nasopharyngoskopie + EBV-Antikörpertest',
      audience: 'Ab 40 Jahren mit Familiengeschichte oder blutigem Nasensekret/Ohrgeräuschen',
    },
    melanoma: {
      oneLiner: 'Bösartiger Tumor pigmentbildender Hautzellen, oft erkennbar an sich verändernden Muttermalen.',
      exam: 'Dermatoskopie + ABCDE-Selbstcheck',
      audience: 'Jährlicher Hautcheck bei vielen Muttermalen, starker Sonne oder Familiengeschichte',
    },
    breast_cancer: {
      oneLiner: 'Bösartiger Tumor aus Zellen der Milchgänge oder Drüsenläppchen der Brust.',
      exam: 'Brust-Ultraschall, bei Bedarf plus Mammografie',
      audience: 'Frauen ab 40–45 Jahren jährlich; früher bei Familiengeschichte oder BRCA-Variante',
    },
    cervical_cancer: {
      oneLiner: 'Bösartige Veränderung von Gebärmutterhalszellen, meist durch anhaltende HPV-Infektion.',
      exam: 'HPV-Test + Pap-Abstrich',
      audience: 'Frauen ab 25–30 Jahren alle 3–5 Jahre nach ärztlicher Empfehlung',
    },
    ovarian_cancer: {
      oneLiner: 'Tumor der Eierstockzellen; frühe Anzeichen sind oft unspezifisch.',
      exam: 'Transvaginaler Ultraschall + CA125',
      audience: 'Jährliche gynäkologische Kontrolle ab 40 Jahren oder bei Eierstock-/Brustkrebs-Familiengeschichte',
    },
    uterine_fibroids: {
      oneLiner: 'Gutartige Muskelknoten der Gebärmutter; meist kein Krebs, aber kontrollbedürftig.',
      exam: 'Gynäkologischer Ultraschall',
      audience: 'Frauen ab 30 Jahren bei starker oder verlängerter Blutung oder Druckgefühl im Unterbauch',
    },
    male_breast_cancer: {
      oneLiner: 'Seltener bösartiger Tumor des männlichen Brustgewebes, der rasch abgeklärt werden sollte.',
      exam: 'Brusttastuntersuchung + Brust-Ultraschall',
      audience: 'Männer mit Knoten in der Brust, Sekretion oder familiärer Brustkrebsgeschichte',
    },
    prostate_cancer: {
      oneLiner: 'Bösartiger Tumor der Prostata, vor allem bei Männern mittleren und höheren Alters.',
      exam: 'Serum-PSA + Tastuntersuchung',
      audience: 'Männer ab 50 Jahren jährlich; ab 45 Jahren bei familiärer Vorbelastung',
    },
    testicular_cancer: {
      oneLiner: 'Abnormes Wachstum spermienbildender Zellen im Hoden, häufiger bei jüngeren Männern.',
      exam: 'Hoden-Selbstuntersuchung + Hoden-Ultraschall',
      audience: 'Monatlicher Selbstcheck für Männer von 15–35 Jahren; bei Knoten sofort ärztlich abklären',
    },
  },

  ru: {
    lung_cancer: {
      oneLiner: 'Злокачественная опухоль из клеток лёгких, часто связанная с длительным воздействием дыма.',
      exam: 'Низкодозовая КТ грудной клетки (НДКТ)',
      audience: 'Ежегодно с 50 лет при длительном курении, пассивном курении или семейном анамнезе',
    },
    pancreatic_cancer: {
      oneLiner: 'Злокачественная опухоль поджелудочной железы; на ранних стадиях обычно протекает скрыто.',
      exam: 'УЗИ брюшной полости / КТ или МРТ с контрастом (группа риска)',
      audience: 'С 40 лет при семейном анамнезе, хроническом панкреатите или впервые выявленном диабете',
    },
    colorectal_cancer: {
      oneLiner: 'Полипы слизистой толстой или прямой кишки, часть которых со временем может стать злокачественной.',
      exam: 'Анализ кала на скрытую кровь (FIT) + колоноскопия',
      audience: 'Первая колоноскопия в 45–50 лет, далее раз в 5–10 лет по назначению врача; раньше при анамнезе',
    },
    gastric_cancer: {
      oneLiner: 'Аномальный рост клеток слизистой желудка на фоне H. pylori и особенностей питания.',
      exam: 'Тест на H. pylori + гастроскопия',
      audience: 'С 40 лет, при H. pylori, семейном анамнезе или избытке соли в рационе',
    },
    esophageal_cancer: {
      oneLiner: 'Злокачественное перерождение слизистой пищевода; чувство кома при глотании — ранний сигнал.',
      exam: 'Гастроскопия (ЭГДС)',
      audience: 'С 40 лет при курении, алкоголе, любви к очень горячей/маринованной пище или семейном анамнезе',
    },
    liver_cancer: {
      oneLiner: 'Злокачественная опухоль печени на фоне гепатита B/C, алкоголя или жировой болезни печени.',
      exam: 'УЗИ печени + анализ крови на АФП',
      audience: 'Каждые 6 месяцев при носительстве ВГВ/ВГС, циррозе или семейном анамнезе',
    },
    kidney_cancer: {
      oneLiner: 'Опухоль клеток почек, фильтрующих кровь; на ранней стадии часто протекает бессимптомно.',
      exam: 'УЗИ почек и мочевых путей + общий анализ мочи',
      audience: 'С 40 лет при курении, ожирении, гипертонии или семейном анамнезе',
    },
    bladder_cancer: {
      oneLiner: 'Опухоль слизистой мочевого пузыря; безболезненная примесь крови в моче — классический признак.',
      exam: 'Анализ мочи + УЗИ мочевого пузыря (при необходимости цистоскопия)',
      audience: 'С 40 лет при курении, контакте с химикатами или безболезненной гематурии',
    },
    thyroid_cancer: {
      oneLiner: 'Аномальный рост клеток щитовидной железы; большинство форм растут медленно и хорошо поддаются лечению.',
      exam: 'УЗИ щитовидной железы + анализ на ТТГ',
      audience: 'С 30–40 лет, при прощупываемом узле на шее или семейном анамнезе',
    },
    laryngeal_cancer: {
      oneLiner: 'Злокачественное изменение голосовых связок или гортани; стойкая осиплость — частый ранний симптом.',
      exam: 'Ларингоскопия',
      audience: 'С 40 лет при курении и алкоголе или осиплости голоса дольше 2 недель',
    },
    oral_cancer: {
      oneLiner: 'Злокачественное перерождение слизистой рта или языка при длительном раздражении табаком и алкоголем.',
      exam: 'Осмотр стоматолога / скрининг слизистой рта',
      audience: 'С 40 лет при курении/алкоголе или незаживающих язвах во рту >2 недель',
    },
    cll: {
      oneLiner: 'Медленно прогрессирующий лейкоз с избыточной выработкой незрелых лимфоцитов в костном мозге.',
      exam: 'Общий анализ крови (ОАК) + осмотр лимфоузлов и селезёнки',
      audience: 'С 40 лет при стойко повышенных лимфоцитах или увеличении лимфоузлов',
    },
    lymphoma: {
      oneLiner: 'Опухоль лимфоцитов лимфатической системы, часто проявляющаяся безболезненным увеличением узлов.',
      exam: 'ОАК + УЗИ лимфоузлов + ЛДГ крови',
      audience: 'Обратиться к гематологу при увеличении лимфоузлов, лихорадке, ночной потливости или похудении',
    },
    multiple_myeloma: {
      oneLiner: 'Патологический рост плазматических клеток костного мозга, влияющий на кости, почки и кровь.',
      exam: 'ОАК + электрофорез белков сыворотки + иммуноглобулины',
      audience: 'С 50 лет при необъяснимой боли в костях, анемии или нарушении функции почек',
    },
    basal_cell_carcinoma: {
      oneLiner: 'Медленно растущая опухоль базального слоя кожи, которая крайне редко даёт метастазы.',
      exam: 'Осмотр дерматолога + дерматоскопия',
      audience: 'Частое солнце, светлая кожа или незаживающий узелок/язвочка на лице',
    },
    glioma: {
      oneLiner: 'Опухоль глиальных клеток мозга; проявления зависят от расположения и темпа роста.',
      exam: 'МРТ головного мозга (при симптомах или анамнезе)',
      audience: 'Консультация невролога при новых головных болях, судорогах или слабости конечностей',
    },
    nasopharyngeal_cancer: {
      oneLiner: 'Злокачественная опухоль носоглотки, связанная с вирусом Эпштейна–Барр и семейными факторами.',
      exam: 'Эндоскопия носоглотки + антитела к ВЭБ',
      audience: 'С 40 лет при семейном анамнезе, кровянистых выделениях из носа или шуме в ушах',
    },
    melanoma: {
      oneLiner: 'Злокачественная опухоль пигментных клеток кожи, часто проявляющаяся изменением родинки.',
      exam: 'Дерматоскопия + самоосмотр по правилу ABCDE',
      audience: 'Ежегодный осмотр дерматолога при множестве родинок, сильном загаре или семейном анамнезе',
    },
    breast_cancer: {
      oneLiner: 'Злокачественная опухоль протоков или долек молочной железы.',
      exam: 'УЗИ молочных желёз, при показаниях — маммография',
      audience: 'Женщинам с 40–45 лет ежегодно; раньше при семейном анамнезе или мутациях BRCA',
    },
    cervical_cancer: {
      oneLiner: 'Злокачественное перерождение клеток шейки матки, обычно связанное с длительной инфекцией ВПЧ.',
      exam: 'ВПЧ-тест + цитология шейки матки (ПАП-тест)',
      audience: 'Женщинам с 25–30 лет раз в 3–5 лет по графику врача',
    },
    ovarian_cancer: {
      oneLiner: 'Опухоль клеток яичников; ранние признаки часто неспецифичны.',
      exam: 'Трансвагинальное УЗИ + CA125',
      audience: 'Ежегодный осмотр гинеколога с 40 лет или при семейном анамнезе рака яичников/груди',
    },
    uterine_fibroids: {
      oneLiner: 'Доброкачественные узлы гладкой мышцы матки; обычно не являются раком, но требуют наблюдения.',
      exam: 'Гинекологическое УЗИ',
      audience: 'Женщинам с 30 лет при обильных или длительных менструациях, чувстве тяжести внизу живота',
    },
    male_breast_cancer: {
      oneLiner: 'Редкая злокачественная опухоль грудной железы у мужчин, требующая своевременной проверки.',
      exam: 'Осмотр грудной железы + УЗИ',
      audience: 'Мужчинам при уплотнении, выделениях из соска или семейном анамнезе рака груди',
    },
    prostate_cancer: {
      oneLiner: 'Злокачественная опухоль предстательной железы, наиболее частая у мужчин среднего и старшего возраста.',
      exam: 'Анализ крови на ПСА + пальцевое ректальное исследование',
      audience: 'Мужчинам с 50 лет ежегодно; с 45 лет при семейном анамнезе рака простаты',
    },
    testicular_cancer: {
      oneLiner: 'Аномальный рост половых клеток яичка, чаще встречающийся у молодых мужчин.',
      exam: 'Самоосмотр яичек + УЗИ мошонки',
      audience: 'Ежемесячный самоосмотр для мужчин 15–35 лет; при уплотнении или тяжести обратиться к врачу',
    },
  },

  pt: {
    lung_cancer: {
      oneLiner: 'Tumor maligno causado pelo crescimento anormal de células pulmonares após longa exposição à fumaça.',
      exam: 'TC de tórax de baixa dose (LDCT)',
      audience: 'Anualmente a partir dos 50 anos para fumantes de longa data, fumo passivo ou histórico familiar',
    },
    pancreatic_cancer: {
      oneLiner: 'Tumor maligno no pâncreas atrás do estômago; sinais iniciais costumam ser silenciosos.',
      exam: 'Ultrassom abdominal / TC ou RM com contraste (alto risco)',
      audience: 'A partir dos 40 anos com histórico familiar, pancreatite crônica ou diabetes recente',
    },
    colorectal_cancer: {
      oneLiner: 'Pólipos na parede do intestino grosso ou reto que podem se tornar malignos ao longo dos anos.',
      exam: 'Sangue oculto nas fezes (FIT) + colonoscopia',
      audience: 'Primeira colonoscopia aos 45–50 anos, repetindo a cada 5–10 anos; mais cedo com histórico familiar',
    },
    gastric_cancer: {
      oneLiner: 'Crescimento anormal das células da mucosa gástrica ligado à H. pylori e hábitos alimentares.',
      exam: 'Teste de H. pylori + endoscopia digestiva alta',
      audience: 'A partir dos 40 anos, H. pylori positivo, histórico familiar ou dieta rica em sal',
    },
    esophageal_cancer: {
      oneLiner: 'Alteração maligna no revestimento do esôfago; sensação de alimento preso é um alerta inicial.',
      exam: 'Endoscopia digestiva alta',
      audience: 'A partir dos 40 anos com tabagismo/álcool, bebidas muito quentes ou histórico familiar',
    },
    liver_cancer: {
      oneLiner: 'Tumor hepático maligno após lesão crônica por hepatite B/C, álcool ou esteatose.',
      exam: 'Ultrassom hepático + AFP sérica',
      audience: 'A cada 6 meses para portadores de HBV/HCV, cirrose ou histórico familiar',
    },
    kidney_cancer: {
      oneLiner: 'Tumor nas células renais que filtram o sangue; fases iniciais costumam não dar sintomas.',
      exam: 'Ultrassom renal/urinário + exame de urina',
      audience: 'A partir dos 40 anos com tabagismo, obesidade, hipertensão ou histórico familiar',
    },
    bladder_cancer: {
      oneLiner: 'Tumor do revestimento da bexiga; sangue indolor na urina é um sinal clássico.',
      exam: 'Exame de urina + ultrassom urinário (cistoscopia se necessário)',
      audience: 'A partir dos 40 anos com tabagismo, exposição a corantes químicos ou hematúria indolor',
    },
    thyroid_cancer: {
      oneLiner: 'Crescimento anormal de células da tireoide; a maioria cresce lentamente com bom prognóstico.',
      exam: 'Ultrassom da tireoide + exame de TSH',
      audience: 'A partir dos 30–40 anos, nódulo palpável no pescoço ou histórico familiar',
    },
    laryngeal_cancer: {
      oneLiner: 'Alteração maligna das cordas vocais ou laringe; rouquidão persistente é um sinal inicial comum.',
      exam: 'Laringoscopia',
      audience: 'A partir dos 40 anos com tabaco/álcool ou rouquidão por mais de 2 semanas',
    },
    oral_cancer: {
      oneLiner: 'Alteração maligna da mucosa oral ou língua após irritação crônica por tabaco ou álcool.',
      exam: 'Exame odontológico / rastreamento da mucosa oral',
      audience: 'A partir dos 40 anos com tabaco/álcool ou feridas na boca sem cicatrização >2 semanas',
    },
    cll: {
      oneLiner: 'Leucemia de progressão lenta em que a medula produz excesso de linfócitos imaturos.',
      exam: 'Hemograma completo + exame de linfonodos e baço',
      audience: 'A partir dos 40 anos com linfócitos persistentemente elevados ou gânglios aumentados',
    },
    lymphoma: {
      oneLiner: 'Tumor de linfócitos do sistema linfático, frequentemente com aumento indolor de gânglios.',
      exam: 'Hemograma + ultrassom de linfonodos + LDH',
      audience: 'Procurar hematologia diante de gânglios aumentados, febre, suor noturno ou perda de peso',
    },
    multiple_myeloma: {
      oneLiner: 'Proliferação anormal de plasmócitos na medula óssea, afetando ossos, rins e sangue.',
      exam: 'Hemograma + eletroforese de proteínas + imunoglobulinas',
      audience: 'A partir dos 50 anos com dor óssea inexplicada, anemia ou alteração renal',
    },
    basal_cell_carcinoma: {
      oneLiner: 'Tumor de pele de crescimento lento na camada basal que raramente gera metástases.',
      exam: 'Exame dermatológico + dermatoscopia',
      audience: 'Exposição solar crônica, pele clara ou ferida/nódulo facial que não cicatriza',
    },
    glioma: {
      oneLiner: 'Tumor originado em células gliais do cérebro; sintomas dependem da localização.',
      exam: 'RM cerebral (com sintomas ou histórico familiar)',
      audience: 'Procurar neurologia em caso de dores de cabeça novas, convulsões ou fraqueza em membros',
    },
    nasopharyngeal_cancer: {
      oneLiner: 'Tumor maligno da parte posterior do nariz ligado ao vírus EBV e fatores familiares.',
      exam: 'Nasofaringoscopia + sorologia EBV',
      audience: 'A partir dos 40 anos com histórico familiar ou secreção nasal com sangue/zumbido',
    },
    melanoma: {
      oneLiner: 'Tumor maligno das células de pigmento da pele, muitas vezes sinalizado por uma pinta em mudança.',
      exam: 'Dermatoscopia + autoexame ABCDE',
      audience: 'Avaliação dermatológica anual para quem tem muitas pintas, sol intenso ou histórico familiar',
    },
    breast_cancer: {
      oneLiner: 'Tumor maligno originado nos ductos ou lóbulos da mama.',
      exam: 'Ultrassom mamário, mais mamografia conforme indicação',
      audience: 'Mulheres a partir dos 40–45 anos anualmente; mais cedo com histórico familiar ou variante BRCA',
    },
    cervical_cancer: {
      oneLiner: 'Alteração maligna das células do colo do útero, geralmente ligada à infecção persistente por HPV.',
      exam: 'Teste de HPV + Papanicolau',
      audience: 'Mulheres a partir dos 25–30 anos a cada 3–5 anos conforme orientação médica',
    },
    ovarian_cancer: {
      oneLiner: 'Tumor originado em células ovarianas, com sintomas iniciais frequentemente inespecíficos.',
      exam: 'Ultrassom transvaginal + CA125',
      audience: 'Check-up ginecológico anual a partir dos 40 anos ou com histórico familiar de ovário/mama',
    },
    uterine_fibroids: {
      oneLiner: 'Nódulos benignos do músculo uterino; geralmente não são câncer, mas merecem acompanhamento.',
      exam: 'Ultrassom pélvico / ginecológico',
      audience: 'Mulheres a partir dos 30 anos com fluxo intenso, sangramento prolongado ou pressão pélvica',
    },
    male_breast_cancer: {
      oneLiner: 'Tumor maligno raro do tecido mamário masculino que merece avaliação rápida.',
      exam: 'Exame clínico das mamas + ultrassom mamário',
      audience: 'Homens que notem nódulo mamário, secreção ou tenham histórico familiar',
    },
    prostate_cancer: {
      oneLiner: 'Tumor maligno da próstata, mais comum em homens de meia-idade e idosos.',
      exam: 'PSA sérico + exame de toque retal',
      audience: 'Homens a partir dos 50 anos anualmente; iniciar aos 45 com histórico familiar',
    },
    testicular_cancer: {
      oneLiner: 'Crescimento anormal de células germinativas no testículo, mais comum em homens jovens.',
      exam: 'Autoexame testicular + ultrassom escrotal',
      audience: 'Autoexame mensal para homens de 15–35 anos; procurar médico ao notar nódulo ou peso',
    },
  },
};
