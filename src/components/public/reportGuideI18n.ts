import type { LocaleCode } from '../../i18n/locales';

export interface GuideStepItem {
  num: string;
  title: string;
  subtitle: string;
  desc: string;
}

export interface GuideKeywordItem {
  id: 'germline' | 'snp' | 'rsid' | 'genotype';
  term: string;
  nickname: string;
  summary: string;
  detail: string;
  badge: string;
}

export interface GuideReassuranceItem {
  id: 'not_destiny' | 'few_loci' | 'not_diagnosis';
  title: string;
  summary: string;
  body: string;
}

export interface ReportGuideCopy {
  eyebrow: string;
  pageTitle: string;
  pageSubtitle: string;
  readingTimeBadge: string;
  sec01Label: string;
  sec01Title: string;
  sec01Subtitle: string;
  steps: [GuideStepItem, GuideStepItem, GuideStepItem, GuideStepItem];
  sec02Label: string;
  sec02Title: string;
  sec02Subtitle: string;
  keywords: [GuideKeywordItem, GuideKeywordItem, GuideKeywordItem, GuideKeywordItem];
  snpCompareRef: string;
  snpCompareYou: string;
  genoZeroZero: string;
  genoZeroOne: string;
  genoOneOne: string;
  rsidExampleHint: string;
  sec03Label: string;
  sec03Title: string;
  sec03Subtitle: string;
  reassurances: [GuideReassuranceItem, GuideReassuranceItem, GuideReassuranceItem];
  ctaTitle: string;
  ctaSubtitle: string;
  ctaGoHome: string;
  ctaTrySample: string;
}

const ZH: ReportGuideCopy = {
  eyebrow: '零专业门槛 · 3 分钟读懂报告',
  pageTitle: '报告解读指南',
  pageSubtitle: '拿到基因检测报告不用慌。用 4 个简单步骤、4 个常见名词和 3 条安心常识，帮你轻松看懂报告真正想传达的健康提醒。',
  readingTimeBadge: '阅读约 2 分钟 · 纯本地离线',
  sec01Label: '第一步 · 了解来龙去脉',
  sec01Title: '从抽血到拿到报告，一共 4 步',
  sec01Subtitle: '不需要懂复杂的仪器原理，只要知道你的样本经历了这 4 个清晰环节：',
  steps: [
    {
      num: '01',
      title: '抽血采样',
      subtitle: '获取先天基因底本',
      desc: '通过常规抽血或口腔细胞采样，提取伴随你一生的先天遗传信息底本。',
    },
    {
      num: '02',
      title: '重点读取',
      subtitle: '聚焦与健康最相关的基因片段',
      desc: '把注意力集中在与常见健康风险关系最紧密的关键片段上，清晰读出其中的字母组合。',
    },
    {
      num: '03',
      title: '对照标准图谱',
      subtitle: '找出与大众参考不同的位点',
      desc: '把你的读取结果与人群常见参考版本逐一比对，圈出存在个体差异的位置。',
    },
    {
      num: '04',
      title: '生成解读报告',
      subtitle: '整理出与你相关的风险提示',
      desc: '结合公开医学研究结论，将差异位点整理成通俗易懂的风险提示与日常体检参考。',
    },
  ],
  sec02Label: '第二步 · 认识报告字眼',
  sec02Title: '看懂报告里的 4 个关键词',
  sec02Subtitle: '翻开纸质或电子报告时，最常看到的其实就是下面这 4 个词：',
  keywords: [
    {
      id: 'germline',
      term: '胚系遗传',
      nickname: '先天底色',
      summary: '出生自带、全身细胞共有、可能遗传给下一代。',
      detail: '它就像每个人天生自带的“健康底色”，一辈子基本保持稳定，不会因为近期熬夜、感冒或饮食而突然改变；因为来自身体最初的受精卵，也可能按一定概率传递给子女。',
      badge: '与生俱来 · 全身一致',
    },
    {
      id: 'snp',
      term: 'SNP',
      nickname: '单碱基差异',
      summary: '基因序列中单个字母的不同，绝大多数是正常个体差异。',
      detail: '如果把基因看作一本长书，SNP 就是某一页里单个字母的拼写不同（例如别人是 C、你是 T）。每个人身上都有数百万处这样的自然差别，绝大多数和健康问题无关，只有少数与某些疾病的相对风险有关。',
      badge: '单个字母不同',
    },
    {
      id: 'rsid',
      term: 'rs 编号',
      nickname: '位点身份证',
      summary: '如 rs1801133，全球科研界用来查证同一个位点的统一编号。',
      detail: '不同检测机构的报告排版五花八门，但只要标出同一个 rs 编号（以 rs 开头加一串数字），全球医生和研究者就知道指向的是同一个基因位置。在本工具首页直接输入或粘贴 rs 编号，就能查询对应解读。',
      badge: '例：rs1801133',
    },
    {
      id: 'genotype',
      term: '基因型（0/1 与 1/1）',
      nickname: '来自父母的两份拷贝',
      summary: '每个人有来自父母的两份拷贝，0/1 代表一份携带差异，1/1 代表两份均携带。',
      detail: '因为遗传信息成对存在（一份来自父亲、一份来自母亲），报告常用斜杠表示两份拷贝的状态：0/1 叫“杂合”，表示其中一份带有该差异；1/1 叫“纯合”，表示两份都带有该差异。具体风险高低仍要看该位点本身的医学结论。',
      badge: '杂合 0/1 · 纯合 1/1',
    },
  ],
  snpCompareRef: '大众参考',
  snpCompareYou: '你的位点',
  genoZeroZero: '两份均为常规参考',
  genoZeroOne: '杂合 · 一份携带差异',
  genoOneOne: '纯合 · 两份均携带差异',
  rsidExampleHint: '可在「报告解读」页直接搜索或粘贴核对',
  sec03Label: '第三步 · 保持平和心态',
  sec03Title: '读报告前，先记住这 3 条安心小常识',
  sec03Subtitle: '基因报告的价值在于“早知道、早留意”，而不是制造焦虑。',
  reassurances: [
    {
      id: 'not_destiny',
      title: '查出风险位点 ≠ 一定会得病',
      summary: '相对风险升高只是“多一份提醒”，远不等于已经患病或必然患病。',
      body: '报告里常见的“风险偏高”属于人群统计层面的概率提示，并不代表你一定会生病。健康是先天底色、生活方式、环境因素与规律体检共同作用的结果——戒烟限酒、均衡饮食、规律作息并按时做针对性体检，往往能大幅降低实际发病风险。',
    },
    {
      id: 'few_loci',
      title: '为什么报告里只列了少数位点？',
      summary: '绝大多数基因差异都是无害的个人特点，报告只筛选与健康筛查最相关的部分。',
      body: '人与人之间本来就存在数百万处正常的基因差异（就像单双眼皮、发色和身高的不同）。检测报告并不会把所有差异都堆给你看，而是只挑出目前医学研究证据较充分、且能转化为具体体检与生活建议的少数代表性位点。',
    },
    {
      id: 'not_diagnosis',
      title: '本工具仅作科普与参考，不替代医生诊断',
      summary: '所有解读都在本机离线完成，用于帮你更好地与医生沟通。',
      body: '本工具不会上传你的任何健康信息，目的是把晦涩的报告整理成易懂的筛查建议和就医问题清单。任何疾病诊断、复查频率调整或临床治疗方案，都请带着原始报告咨询专业临床医生或遗传咨询门诊。',
    },
  ],
  ctaTitle: '准备好看懂你手上的报告了吗？',
  ctaSubtitle: '回到首页直接粘贴或上传报告文件，或者先点开示例报告体验一遍完整流程。',
  ctaGoHome: '返回报告解读',
  ctaTrySample: '查看示例报告',
};

const ZH_TW: ReportGuideCopy = {
  eyebrow: '零專業門檻 · 3 分鐘讀懂報告',
  pageTitle: '報告解讀指南',
  pageSubtitle: '拿到基因檢測報告不用慌。用 4 個簡單步驟、4 個常見名詞與 3 條安心常識，幫你輕鬆看懂報告想傳達的健康提醒。',
  readingTimeBadge: '閱讀約 2 分鐘 · 純本機離線',
  sec01Label: '第一步 · 了解來龍去脈',
  sec01Title: '從抽血到拿到報告，一共 4 步',
  sec01Subtitle: '不需要懂複雜的儀器原理，只要知道你的檢體經歷了這 4 個清楚環節：',
  steps: [
    {
      num: '01',
      title: '抽血採樣',
      subtitle: '取得先天基因底本',
      desc: '透過常規抽血或口腔細胞採樣，取得伴隨你一生的先天遺傳資訊底本。',
    },
    {
      num: '02',
      title: '重點讀取',
      subtitle: '聚焦與健康最相關的基因片段',
      desc: '將注意力集中在與常見健康風險最相關的關鍵片段，清楚讀出其中的字母組合。',
    },
    {
      num: '03',
      title: '對照標準圖譜',
      subtitle: '找出與大眾參考不同的位點',
      desc: '把你的讀取結果與族群常見參考版本逐一比對，標記出存在個體差異的位置。',
    },
    {
      num: '04',
      title: '產生解讀報告',
      subtitle: '整理出與你相關的風險提示',
      desc: '結合公開醫學研究結論，將差異位點整理成通俗易懂的風險提示與日常健檢參考。',
    },
  ],
  sec02Label: '第二步 · 認識報告字眼',
  sec02Title: '看懂報告裡的 4 個關鍵詞',
  sec02Subtitle: '翻開紙本或電子報告時，最常看到的其實就是下面這 4 個詞：',
  keywords: [
    {
      id: 'germline',
      term: '胚系遺傳',
      nickname: '先天底色',
      summary: '出生自帶、全身細胞共有、可能遺傳給下一代。',
      detail: '它就像每個人天生自帶的「健康底色」，一輩子基本穩定，不會因近期熬夜或感冒而改變；因來自最初的受精卵，也可能按機率傳遞給子女。',
      badge: '與生俱來 · 全身一致',
    },
    {
      id: 'snp',
      term: 'SNP',
      nickname: '單鹼基差異',
      summary: '基因序列中單個字母的不同，絕大多數是正常個體差異。',
      detail: '若把基因比喻成一本長書，SNP 就是某一頁中單一字母的拼寫差異（如別人是 C、你是 T）。每個人身上都有數百萬處自然差異，絕大多數與疾病無關。',
      badge: '單個字母不同',
    },
    {
      id: 'rsid',
      term: 'rs 編號',
      nickname: '位點身分證',
      summary: '如 rs1801133，全球科研界用來查證同一個位點的統一編號。',
      detail: '各家檢測機構的報告排版不同，但只要標出相同的 rs 編號，全球醫師與研究人員就知道指向同一個位置。在首頁直接輸入或貼上 rs 編號即可查詢。',
      badge: '例：rs1801133',
    },
    {
      id: 'genotype',
      term: '基因型（0/1 與 1/1）',
      nickname: '來自父母的兩份拷貝',
      summary: '每個人有來自父母的兩份拷貝，0/1 代表一份攜帶差異，1/1 代表兩份均攜帶。',
      detail: '遺傳資訊成對存在（一份來自父親、一份來自母親）：0/1 稱作「雜合」，代表其中一份帶有該差異；1/1 稱作「純合」，代表兩份皆帶有該差異。',
      badge: '雜合 0/1 · 純合 1/1',
    },
  ],
  snpCompareRef: '大眾參考',
  snpCompareYou: '你的位點',
  genoZeroZero: '兩份皆為常規參考',
  genoZeroOne: '雜合 · 一份攜帶差異',
  genoOneOne: '純合 · 兩份均攜帶差異',
  rsidExampleHint: '可在「報告解讀」頁直接搜尋或貼上核對',
  sec03Label: '第三步 · 保持平和心態',
  sec03Title: '讀報告前，先記住這 3 條安心小常識',
  sec03Subtitle: '基因報告的價值在於「早知道、早留意」，而非製造焦慮。',
  reassurances: [
    {
      id: 'not_destiny',
      title: '查出風險位點 ≠ 一定會得病',
      summary: '相對風險升高只是「多一份提醒」，遠不等於已經患病或必然發病。',
      body: '報告中的風險提示屬於族群統計層面的相對機率，並不代表必然患病。健康由先天底色、生活習慣、環境與定期健檢共同決定，規律作息與適齡篩檢能大幅降低風險。',
    },
    {
      id: 'few_loci',
      title: '為什麼報告裡只列了少數位點？',
      summary: '絕大多數基因差異屬於無害的個人特徵，報告只挑選與健康篩檢最相關的項目。',
      body: '人與人之間原本就存在數百萬處自然差異。報告只挑出醫學研究證據較充分、且能轉化為日常保養與健檢建議的少數代表性位點呈現給你。',
    },
    {
      id: 'not_diagnosis',
      title: '本工具僅作科普與參考，不替代醫師診斷',
      summary: '所有解讀皆於本機離線完成，協助你更從容地與醫師溝通。',
      body: '本工具不會上傳任何個人資料，目的是將報告整理成易懂的健檢與就醫提問清單。任何診斷或醫療決策，請務必攜帶原始報告諮詢專科醫師。',
    },
  ],
  ctaTitle: '準備好看懂手上的報告了嗎？',
  ctaSubtitle: '回到首頁直接貼上或上傳報告檔案，或先點開範例報告體驗完整流程。',
  ctaGoHome: '返回報告解讀',
  ctaTrySample: '查看範例報告',
};

const EN: ReportGuideCopy = {
  eyebrow: 'Plain-Language Guide · 2-Minute Read',
  pageTitle: 'How to Read Your Report',
  pageSubtitle:
    'No biology background needed. Four simple steps, four everyday definitions, and three reassuring truths to help you read your genetic report calmly.',
  readingTimeBadge: '2-min read · 100% Offline',
  sec01Label: 'Part 1 · The Big Picture',
  sec01Title: 'From Blood Draw to Report in 4 Simple Steps',
  sec01Subtitle: 'Here is all that happens behind the scenes between sample collection and your report:',
  steps: [
    {
      num: '01',
      title: 'Blood Sample',
      subtitle: 'Collect your lifelong baseline',
      desc: 'A routine blood draw or cheek swab gathers cells carrying the inherited genetic code you were born with.',
    },
    {
      num: '02',
      title: 'Focused Reading',
      subtitle: 'Read health-relevant regions',
      desc: 'The lab focuses on the DNA segments most closely linked to common health and screening topics.',
    },
    {
      num: '03',
      title: 'Compare to Reference',
      subtitle: 'Spot differences from typical patterns',
      desc: 'Your readings are compared against a population reference map to highlight individual spelling differences.',
    },
    {
      num: '04',
      title: 'Clear Report',
      subtitle: 'Summarize personalized reminders',
      desc: 'Medical research turns those differences into plain-language risk reminders and routine screening ideas.',
    },
  ],
  sec02Label: 'Part 2 · Report Terms Made Plain',
  sec02Title: '4 Key Words You Will Actually See on Your Report',
  sec02Subtitle: 'Ignore the complex jargon — these four terms explain almost everything printed on a typical report:',
  keywords: [
    {
      id: 'germline',
      term: 'Germline Heredity',
      nickname: 'Your inborn baseline',
      summary: 'Present from birth, shared across your body’s cells, and potentially passed to children.',
      detail: 'Think of it as your lifelong baseline. It does not change because of a busy week or a cold, and because it comes from your earliest cells, it can sometimes be passed down within a family.',
      badge: 'From Birth · Lifelong',
    },
    {
      id: 'snp',
      term: 'SNP',
      nickname: 'Single-letter variation',
      summary: 'A one-letter difference in your DNA sequence — most are completely normal personal traits.',
      detail: 'If DNA is a long book, a SNP is a single letter spelled differently on one page (such as T instead of C). Every person has millions of normal SNPs; only a small subset gently nudges health probabilities.',
      badge: 'Single Letter Difference',
    },
    {
      id: 'rsid',
      term: 'rs Number',
      nickname: 'Global site ID card',
      summary: 'An ID like rs1801133 used worldwide so doctors and studies always refer to the exact same spot.',
      detail: 'Different labs format reports differently, yet the rs number always identifies the exact same genetic address. You can type or paste any rs number on the home page to look it up offline.',
      badge: 'Example: rs1801133',
    },
    {
      id: 'genotype',
      term: 'Genotype (0/1 vs 1/1)',
      nickname: 'Your two inherited copies',
      summary: 'You inherit one copy from each parent: 0/1 means one copy carries the difference; 1/1 means both do.',
      detail: 'Because chromosomes come in pairs (one maternal, one paternal), 0/1 (heterozygous) indicates one copy carries the variant letter while 1/1 (homozygous) indicates both copies do. What it means for health always depends on the specific spot.',
      badge: 'Het 0/1 · Hom 1/1',
    },
  ],
  snpCompareRef: 'Typical Reference',
  snpCompareYou: 'Your Reading',
  genoZeroZero: 'Neither copy differs from reference',
  genoZeroOne: 'Heterozygous · One copy differs',
  genoOneOne: 'Homozygous · Both copies differ',
  rsidExampleHint: 'Search or paste any rs number on the Report page to check it locally',
  sec03Label: 'Part 3 · Peace of Mind',
  sec03Title: '3 Reassuring Things to Keep in Mind',
  sec03Subtitle: 'A genetic report is meant to support proactive checkups — never to cause alarm.',
  reassurances: [
    {
      id: 'not_destiny',
      title: 'A risk variant does NOT mean you will get sick',
      summary: 'Higher relative risk is a gentle nudge to stay on top of routine checkups, not a diagnosis.',
      body: 'Population risk markers reflect statistical probabilities, not certainty. Daily habits, environment, and age-appropriate screening play huge roles — knowing early simply helps you and your doctor choose smarter preventive checkups.',
    },
    {
      id: 'few_loci',
      title: 'Why does the report only list a small number of sites?',
      summary: 'Millions of variations are harmless personal traits; reports focus on well-studied health markers.',
      body: 'Everyone carries millions of harmless spelling differences that make us unique. Your report filters out the noise and shows only the well-researched sites that connect to practical screening or lifestyle conversations.',
    },
    {
      id: 'not_diagnosis',
      title: 'Educational reference only — never a replacement for a doctor',
      summary: 'Everything runs offline on your device to help you prepare clear questions for your clinic visit.',
      body: 'This tool never uploads your personal data. It helps translate report items into everyday language and a printable doctor checkup sheet. Always confirm medical diagnoses, screening schedules, or treatments with a qualified clinician.',
    },
  ],
  ctaTitle: 'Ready to explore your own report?',
  ctaSubtitle: 'Head back to paste or upload your file offline, or try the built-in sample report first.',
  ctaGoHome: 'Go to Report Analysis',
  ctaTrySample: 'Try Sample Report',
};

const JA: ReportGuideCopy = {
  eyebrow: '専門用語なし · 約 2 分でわかる',
  pageTitle: 'レポートの見方ガイド',
  pageSubtitle: '遺伝子レポートを受け取っても慌てる必要はありません。4つの流れ、4つのキーワード、3つの安心ポイントでやさしく解説します。',
  readingTimeBadge: '約 2 分 · 完全オフライン',
  sec01Label: 'ステップ 1 · 全体の流れ',
  sec01Title: '採血からレポート完成までの 4 ステップ',
  sec01Subtitle: '難しい機械の仕組みを知らなくても、次の 4 段階だけで十分イメージできます。',
  steps: [
    { num: '01', title: '採血・採取', subtitle: '生まれ持った情報の採取', desc: '通常の採血や口腔スワブから、生涯変わらない遺伝情報の原本を取り出します。' },
    { num: '02', title: '重要箇所の読取', subtitle: '健康に関わる部分に注目', desc: '健康管理や検診に関わる重要な遺伝子領域を中心に、文字の並びを読み取ります。' },
    { num: '03', title: '標準地図との比較', subtitle: '一般的な並びとの違いを確認', desc: '一般的な参考データと照らし合わせ、個人差のある位置を見つけ出します。' },
    { num: '04', title: 'レポート作成', subtitle: '役立つ検診ヒントに整理', desc: '医学研究の知見をもとに、わかりやすい傾向や検診の目安としてまとめます。' },
  ],
  sec02Label: 'ステップ 2 · よく出る言葉',
  sec02Title: 'レポートに出てくる 4 つのキーワード',
  sec02Subtitle: 'レポート上で実際によく目にする 4 つの言葉だけを、普段の言葉でまとめました。',
  keywords: [
    { id: 'germline', term: '生殖細胞系列（生まれつきの体質）', nickname: '先天的なベース', summary: '生まれつき全身の細胞に共通し、次世代に受け継がれることがあります。', detail: '体調や生活習慣で急に変わるものではなく、生涯ほぼ安定した体質の土台です。', badge: '生まれつき · 全身共通' },
    { id: 'snp', term: 'SNP（一文字の違い）', nickname: '単一塩基の違い', summary: '遺伝子配列の中の 1 文字だけの違いで、ほとんどは自然な個人差です。', detail: '長い本の 1 文字だけつづりが違うようなもので、多くは健康と無関係な個性です。', badge: '1 文字の自然な違い' },
    { id: 'rsid', term: 'rs 番号', nickname: '位置の共通 ID', summary: 'rs1801133 のように、世界中で同じ位置を確認するための統一番号です。', detail: '検査会社ごとの書式が違っても、同じ rs 番号なら同じ場所を指します。', badge: '例：rs1801133' },
    { id: 'genotype', term: '遺伝子型（0/1 と 1/1）', nickname: '父母からの 2 つのコピー', summary: '父母から 1 つずつ受け継ぐため、0/1 は片方、1/1 は両方に違いがある状態です。', detail: '0/1 はヘテロ、1/1 はホモと呼ばれ、それぞれの位置の医学的意味とあわせて確認します。', badge: '片方 0/1 · 両方 1/1' },
  ],
  snpCompareRef: '一般的な参考',
  snpCompareYou: 'あなたの結果',
  genoZeroZero: '両方とも標準と同じ',
  genoZeroOne: '0/1 · 片方に違いあり',
  genoOneOne: '1/1 · 両方に違いあり',
  rsidExampleHint: 'トップ画面で rs 番号をそのまま検索・貼付できます',
  sec03Label: 'ステップ 3 · 安心ポイント',
  sec03Title: '知っておきたい 3 つの安心常識',
  sec03Subtitle: 'レポートは不安になるためではなく、早めの検診に活かすための道具です。',
  reassurances: [
    { id: 'not_destiny', title: 'リスク項目が出ても、必ず発症するわけではありません', summary: '統計上の「少し気をつけたい目安」であり、診断結果ではありません。', body: '生活習慣や定期的な検診のほうが大きく影響することも多く、早めに知ることは予防のチャンスになります。' },
    { id: 'few_loci', title: 'レポートに一部の項目しか載っていない理由は？', summary: '無害な個人差を除き、健康管理に役立つ項目だけを厳選しているためです。', body: '誰にでも何百万もの自然な違いがありますが、医学的根拠が整理された代表的な位置だけを表示しています。' },
    { id: 'not_diagnosis', title: '本ツールは参考情報であり、医師の診断に代わりません', summary: '端末内でオフライン動作し、受診時の相談準備に役立てるものです。', body: '診断や治療、検診計画の最終判断は、必ず元のレポートを持参して担当医にご相談ください。' },
  ],
  ctaTitle: 'さっそくレポートを読み解いてみましょう',
  ctaSubtitle: 'ホームに戻って貼り付け・アップロードするか、サンプルレポートでお試しください。',
  ctaGoHome: 'レポート解説へ戻る',
  ctaTrySample: 'サンプルを見る',
};

const KO: ReportGuideCopy = {
  eyebrow: '쉬운 안내 · 2분 만에 이해하기',
  pageTitle: '보고서 해석 가이드',
  pageSubtitle: '유전자 검사 보고서를 받아도 걱정하지 마세요. 4단계 흐름, 4가지 핵심 용어, 3가지 안심 상식으로 쉽게 이해할 수 있습니다.',
  readingTimeBadge: '약 2분 · 100% 오프라인',
  sec01Label: '1단계 · 전체 흐름',
  sec01Title: '채혈부터 보고서까지 4단계',
  sec01Subtitle: '복잡한 장비 원리를 몰라도 아래 4단계만 알면 충분합니다.',
  steps: [
    { num: '01', title: '채혈 및 채취', subtitle: '선천적 유전 정보 확보', desc: '일반 채혈이나 구강 채취로 평생 변하지 않는 선천적 유전 정보를 얻습니다.' },
    { num: '02', title: '핵심 구간 판독', subtitle: '건강과 관련된 부분에 집중', desc: '건강 검진과 연관성이 높은 핵심 유전자 구간의 문자 배열을 읽어냅니다.' },
    { num: '03', title: '표준 지도 대조', subtitle: '일반 기준과 다른 위치 찾기', desc: '일반 참고 기준과 비교하여 개인차가 나타나는 위치를 표시합니다.' },
    { num: '04', title: '보고서 생성', subtitle: '이해하기 쉬운 건강 참고 정리', desc: '의학 연구 결과를 바탕으로 알기 쉬운 위험 참고와 검진 안내를 정리합니다.' },
  ],
  sec02Label: '2단계 · 보고서 용어',
  sec02Title: '보고서에서 자주 보는 4가지 키워드',
  sec02Subtitle: '보고서에 실제로 등장하는 핵심 단어 4가지만 쉽게 풀었습니다.',
  keywords: [
    { id: 'germline', term: '생식세포 유전(선천적 바탕)', nickname: '타고난 유전 정보', summary: '태어날 때부터 전신 세포에 공통으로 존재하며 자녀에게 전달될 수 있습니다.', detail: '일시적인 컨디션에 따라 바뀌지 않는 평생의 유전적 바탕입니다.', badge: '선천적 · 전신 공통' },
    { id: 'snp', term: 'SNP(단일 문자 차이)', nickname: '한 글자 변이', summary: '유전자 서열 중 한 글자만 다른 현상으로, 대부분은 정상적인 개인차입니다.', detail: '긴 책의 한 글자 철자가 다른 것과 같으며 대부분 건강 문제와 무관합니다.', badge: '한 글자 차이' },
    { id: 'rsid', term: 'rs 번호', nickname: '위치 주민번호', summary: 'rs1801133처럼 전 세계에서 같은 위치를 확인하는 표준 번호입니다.', detail: '검사 기관이 달라도 같은 rs 번호라면 동일한 유전자 위치를 뜻합니다.', badge: '예: rs1801133' },
    { id: 'genotype', term: '유전자형 (0/1 vs 1/1)', nickname: '부모에게 받은 두 사본', summary: '부모에게 각각 한 부씩 물려받아 0/1은 한쪽, 1/1은 양쪽 모두 차이를 지닌 상태입니다.', detail: '0/1은 이형접합, 1/1은 동형접합을 의미하며 해당 위치의 의학적 해석을 함께 확인해야 합니다.', badge: '이형 0/1 · 동형 1/1' },
  ],
  snpCompareRef: '일반 참고',
  snpCompareYou: '내 결과',
  genoZeroZero: '양쪽 모두 일반 참고와 동일',
  genoZeroOne: '이형 · 한쪽 사본에 차이',
  genoOneOne: '동형 · 양쪽 사본에 차이',
  rsidExampleHint: '홈 화면에서 rs 번호를 바로 검색하거나 붙여넣을 수 있습니다',
  sec03Label: '3단계 · 안심 상식',
  sec03Title: '보고서를 볼 때 기억할 3가지 안심 상식',
  sec03Subtitle: '유전자 보고서는 불안이 아닌 예방과 정기 검진을 돕기 위한 참고 자료입니다.',
  reassurances: [
    { id: 'not_destiny', title: '위험 위치가 나왔다고 반드시 발병하는 것은 아닙니다', summary: '통계적 상대 위험 참고일 뿐 질병 진단이 아닙니다.', body: '생활습관과 정기 검진이 실제 건강에 매우 큰 영향을 미칩니다. 미리 알수록 현명하게 예방할 수 있습니다.' },
    { id: 'few_loci', title: '왜 보고서에 일부 위치만 표시되나요?', summary: '무해한 개인차를 제외하고 건강 검진과 관련된 대표 항목만 선별했기 때문입니다.', body: '사람마다 수백만 개의 정상적인 차이가 있지만, 의학적 근거가 정리된 핵심 항목만 추려 보여줍니다.' },
    { id: 'not_diagnosis', title: '본 도구는 참고용이며 의사 진단을 대신하지 않습니다', summary: '모든 해석은 기기 내 오프라인에서 처리됩니다.', body: '정확한 진단과 검진 일정은 반드시 원본 보고서를 지참해 담당 의사와 상담하세요.' },
  ],
  ctaTitle: '이제 내 보고서를 살펴볼까요?',
  ctaSubtitle: '홈으로 돌아가 파일을 업로드하거나 예시 보고서를 먼저 확인해 보세요.',
  ctaGoHome: '보고서 해석으로 돌아가기',
  ctaTrySample: '예시 보고서 보기',
};

const ES: ReportGuideCopy = {
  eyebrow: 'Guía sencilla · Lectura de 2 minutos',
  pageTitle: 'Guía para entender tu informe',
  pageSubtitle: 'Sin tecnicismos complejos: 4 pasos sencillos, 4 términos clave y 3 ideas tranquilizadoras para leer tu informe genético con calma.',
  readingTimeBadge: '2 min · 100% sin conexión',
  sec01Label: 'Parte 1 · El proceso',
  sec01Title: 'De la muestra de sangre al informe en 4 pasos',
  sec01Subtitle: 'Esto es lo único que ocurre entre la toma de muestra y el resumen que recibes:',
  steps: [
    { num: '01', title: 'Muestra de sangre', subtitle: 'Base genética de nacimiento', desc: 'Una extracción sencilla recoge células con la información hereditaria con la que naciste.' },
    { num: '02', title: 'Lectura enfocada', subtitle: 'Zonas clave para tu salud', desc: 'El análisis se centra en los fragmentos más relacionados con la prevención y el cribado.' },
    { num: '03', title: 'Comparación', subtitle: 'Detectar diferencias habituales', desc: 'Se compara tu resultado con un mapa de referencia para identificar variaciones individuales.' },
    { num: '04', title: 'Informe claro', subtitle: 'Orientación práctica', desc: 'La evidencia médica resume esas diferencias en consejos comprensibles para tus chequeos.' },
  ],
  sec02Label: 'Parte 2 · Palabras del informe',
  sec02Title: '4 términos clave que verás en tu informe',
  sec02Subtitle: 'Estos cuatro conceptos explican casi todo lo que aparece impreso:',
  keywords: [
    { id: 'germline', term: 'Herencia germinal', nickname: 'Tu base de nacimiento', summary: 'Presente desde el nacimiento, compartida por todo tu cuerpo y transmisible a hijos.', detail: 'Es tu base genética estable durante toda la vida; no cambia por un resfriado ni por el estrés.', badge: 'De nacimiento' },
    { id: 'snp', term: 'SNP', nickname: 'Diferencia de una letra', summary: 'Un cambio de una sola letra en la secuencia; casi todos son rasgos normales.', detail: 'Como una letra distinta en una página de un libro largo: la inmensa mayoría son inofensivos.', badge: 'Una sola letra' },
    { id: 'rsid', term: 'Código rs', nickname: 'Documento de identidad del sitio', summary: 'Por ejemplo rs1801133: un código internacional para ubicar exactamente el mismo punto.', detail: 'Aunque cada laboratorio use otro diseño, el número rs siempre identifica la misma posición.', badge: 'Ej.: rs1801133' },
    { id: 'genotype', term: 'Genotipo (0/1 y 1/1)', nickname: 'Tus dos copias heredadas', summary: 'Heredamos dos copias (madre y padre): 0/1 indica una copia con diferencia; 1/1, ambas.', detail: '0/1 es heterocigoto (una copia) y 1/1 es homocigoto (las dos copias).', badge: '0/1 · 1/1' },
  ],
  snpCompareRef: 'Referencia común',
  snpCompareYou: 'Tu lectura',
  genoZeroZero: 'Ambas copias igual a la referencia',
  genoZeroOne: 'Heterocigoto · 1 copia diferente',
  genoOneOne: 'Homocigoto · 2 copias diferentes',
  rsidExampleHint: 'Puedes pegar cualquier número rs en la página principal',
  sec03Label: 'Parte 3 · Tranquilidad',
  sec03Title: '3 datos tranquilizadores antes de empezar',
  sec03Subtitle: 'Un informe genético sirve para prevenir mejor, no para alarmarse.',
  reassurances: [
    { id: 'not_destiny', title: 'Tener una variante de riesgo NO significa enfermar', summary: 'Es una probabilidad estadística orientativa, nunca un diagnóstico.', body: 'Los hábitos diarios, el entorno y los chequeos periódicos tienen un peso decisivo en tu salud.' },
    { id: 'few_loci', title: '¿Por qué solo aparecen pocos sitios en el informe?', summary: 'La mayoría de las variaciones son rasgos normales sin impacto médico.', body: 'El informe selecciona únicamente los marcadores mejor estudiados y útiles para orientar revisiones.' },
    { id: 'not_diagnosis', title: 'Solo informativo: no sustituye al médico', summary: 'Todo se procesa en tu dispositivo sin subir datos.', body: 'Comparte siempre tu informe original con un profesional sanitario antes de tomar decisiones clínicas.' },
  ],
  ctaTitle: '¿Listo para revisar tu informe?',
  ctaSubtitle: 'Vuelve al inicio para cargar tu archivo o prueba el informe de ejemplo.',
  ctaGoHome: 'Ir al análisis',
  ctaTrySample: 'Ver ejemplo',
};

const FR: ReportGuideCopy = {
  eyebrow: 'Guide clair · Lecture en 2 minutes',
  pageTitle: 'Comprendre votre rapport',
  pageSubtitle: 'Sans jargon compliqué : 4 étapes simples, 4 mots clés et 3 repères rassurants pour lire votre rapport génétique sereinement.',
  readingTimeBadge: '2 min · 100% hors ligne',
  sec01Label: 'Partie 1 · Le parcours',
  sec01Title: 'De la prise de sang au rapport en 4 étapes',
  sec01Subtitle: 'Voici simplement ce qui se passe entre le prélèvement et vos résultats :',
  steps: [
    { num: '01', title: 'Prélèvement', subtitle: 'Votre base génétique de naissance', desc: 'Une prise de sang ou un prélèvement buccal recueille votre patrimoine génétique inné.' },
    { num: '02', title: 'Lecture ciblée', subtitle: 'Zones liées à la santé', desc: 'L’analyse se concentre sur les segments les plus pertinents pour la prévention.' },
    { num: '03', title: 'Comparaison', subtitle: 'Repérer les différences individuelles', desc: 'Votre résultat est comparé à une carte de référence pour signaler les variations.' },
    { num: '04', title: 'Rapport clair', subtitle: 'Repères pratiques de dépistage', desc: 'Les données médicales traduisent ces variations en conseils simples de suivi.' },
  ],
  sec02Label: 'Partie 2 · Les mots du rapport',
  sec02Title: '4 mots clés présents sur votre rapport',
  sec02Subtitle: 'Ces quatre notions suffisent pour comprendre l’essentiel de votre document :',
  keywords: [
    { id: 'germline', term: 'Hérédité germinale', nickname: 'Votre patrimoine inné', summary: 'Présent dès la naissance, partagé par tout le corps et transmissible aux enfants.', detail: 'C’est votre base génétique stable toute la vie, indépendante de la fatigue ou d’une infection passagère.', badge: 'De naissance' },
    { id: 'snp', term: 'SNP', nickname: 'Variation d’une seule lettre', summary: 'Une différence d’une lettre dans l’ADN ; presque toutes sont des variations normales.', detail: 'Comme une lettre différente sur une page d’un livre : la très grande majorité est sans danger.', badge: 'Une seule lettre' },
    { id: 'rsid', term: 'Numéro rs', nickname: 'Identifiant universel', summary: 'Par exemple rs1801133 : un identifiant international désignant le même emplacement.', detail: 'Quel que soit le laboratoire, le numéro rs désigne toujours exactement le même point.', badge: 'Ex. : rs1801133' },
    { id: 'genotype', term: 'Génotype (0/1 et 1/1)', nickname: 'Vos deux copies héritées', summary: 'Nous avons deux copies (père et mère) : 0/1 signifie une copie différente ; 1/1, les deux.', detail: '0/1 est hétérozygote (1 copie) et 1/1 homozygote (2 copies).', badge: '0/1 · 1/1' },
  ],
  snpCompareRef: 'Référence courante',
  snpCompareYou: 'Votre résultat',
  genoZeroZero: 'Les deux copies identiques à la référence',
  genoZeroOne: 'Hétérozygote · 1 copie différente',
  genoOneOne: 'Homozygote · 2 copies différentes',
  rsidExampleHint: 'Recherchez ou collez un numéro rs sur la page d’accueil',
  sec03Label: 'Partie 3 · Repères rassurants',
  sec03Title: '3 vérités rassurantes à garder en tête',
  sec03Subtitle: 'Un rapport génétique aide à mieux prévenir, jamais à paniquer.',
  reassurances: [
    { id: 'not_destiny', title: 'Un marqueur de risque ne signifie PAS tomber malade', summary: 'Il s’agit d’une tendance statistique, pas d’un diagnostic.', body: 'Le mode de vie, l’environnement et un dépistage régulier jouent un rôle majeur dans la protection de votre santé.' },
    { id: 'few_loci', title: 'Pourquoi le rapport n’affiche-t-il que quelques sites ?', summary: 'La majorité des variations sont des traits personnels inoffensifs.', body: 'Le rapport ne retient que les sites bien documentés utiles pour discuter prévention avec votre médecin.' },
    { id: 'not_diagnosis', title: 'Outil informatif : ne remplace pas un médecin', summary: 'Tout reste local sur votre appareil sans aucun envoi.', body: 'Apportez toujours votre rapport original lors de votre consultation médicale.' },
  ],
  ctaTitle: 'Prêt à consulter votre rapport ?',
  ctaSubtitle: 'Retournez à l’accueil pour importer votre fichier ou essayez l’exemple intégré.',
  ctaGoHome: 'Retour à l’analyse',
  ctaTrySample: 'Voir l’exemple',
};

const DE: ReportGuideCopy = {
  eyebrow: 'Verständlicher Leitfaden · 2 Min. Lesezeit',
  pageTitle: 'Bericht einfach verstehen',
  pageSubtitle: 'Ohne Fachchinesisch: 4 einfache Schritte, 4 zentrale Begriffe und 3 beruhigende Fakten für einen entspannten Blick auf Ihren Genbericht.',
  readingTimeBadge: '2 Min. · 100% lokal & offline',
  sec01Label: 'Teil 1 · Der Ablauf',
  sec01Title: 'Von der Blutprobe zum Bericht in 4 Schritten',
  sec01Subtitle: 'Diese vier klaren Stationen durchläuft Ihre Probe:',
  steps: [
    { num: '01', title: 'Blutprobe', subtitle: 'Angeborene Grundinformation', desc: 'Eine einfache Blut- oder Abstrichprobe liefert Zellen mit Ihrem angeborenen Erbgut.' },
    { num: '02', title: 'Gezieltes Auslesen', subtitle: 'Gesundheitsrelevante Abschnitte', desc: 'Die Auswertung konzentriert sich auf Abschnitte mit Bezug zur Vorsorge.' },
    { num: '03', title: 'Abgleich', subtitle: 'Abweichungen von der Referenz erkennen', desc: 'Ihre Werte werden mit einer Standardkarte verglichen, um individuelle Unterschiede zu finden.' },
    { num: '04', title: 'Klarer Bericht', subtitle: 'Verständliche Vorsorgehinweise', desc: 'Medizinische Erkenntnisse übersetzen Unterschiede in alltagstaugliche Vorsorgetipps.' },
  ],
  sec02Label: 'Teil 2 · Wichtige Begriffe',
  sec02Title: '4 Begriffe, die Sie im Bericht sehen',
  sec02Subtitle: 'Diese vier Wörter erklären fast alles auf Ihrem Ausdruck:',
  keywords: [
    { id: 'germline', term: 'Angeborene Vererbung', nickname: 'Ihre lebenslange Basis', summary: 'Von Geburt an in allen Körperzellen vorhanden und möglicherweise vererbbar.', detail: 'Ihre angeborene Grundausstattung bleibt ein Leben lang stabil.', badge: 'Angeboren' },
    { id: 'snp', term: 'SNP', nickname: 'Einzelbuchstaben-Unterschied', summary: 'Ein einzelner anderer Buchstabe im Erbgut – meist eine völlig normale Eigenheit.', detail: 'Wie ein einziger anderer Buchstabe in einem langen Buch; fast alle sind harmlos.', badge: 'Einzelner Buchstabe' },
    { id: 'rsid', term: 'rs-Nummer', nickname: 'Weltweite Kennnummer', summary: 'Zum Beispiel rs1801133 – eine einheitliche Nummer für exakt dieselbe Stelle.', detail: 'Egal von welchem Labor der Bericht stammt: Die rs-Nummer meint immer dieselbe Position.', badge: 'Bsp.: rs1801133' },
    { id: 'genotype', term: 'Genotyp (0/1 vs. 1/1)', nickname: 'Zwei ererbte Kopien', summary: 'Jeder Mensch hat zwei Kopien (Mutter & Vater): 0/1 = eine Kopie verändert, 1/1 = beide.', detail: '0/1 heißt heterozygot (eine Kopie), 1/1 homozygot (beide Kopien).', badge: '0/1 · 1/1' },
  ],
  snpCompareRef: 'Übliche Referenz',
  snpCompareYou: 'Ihr Wert',
  genoZeroZero: 'Beide Kopien entsprechen der Referenz',
  genoZeroOne: 'Heterozygot · 1 Kopie abweichend',
  genoOneOne: 'Homozygot · 2 Kopien abweichend',
  rsidExampleHint: 'Jede rs-Nummer lässt sich auf der Startseite offline prüfen',
  sec03Label: 'Teil 3 · Beruhigendes Wissen',
  sec03Title: '3 beruhigende Fakten vorab',
  sec03Subtitle: 'Ein Genbericht hilft bei kluger Vorsorge – nicht zur Beunruhigung.',
  reassurances: [
    { id: 'not_destiny', title: 'Ein Risikomarker bedeutet NICHT, sicher zu erkranken', summary: 'Er beschreibt nur eine statistische Tendenz, keine Diagnose.', body: 'Lebensstil, Umwelt und regelmäßige Vorsorgeuntersuchungen haben enormen schützenden Einfluss.' },
    { id: 'few_loci', title: 'Warum listet der Bericht nur wenige Stellen auf?', summary: 'Millionen Unterschiede sind harmlose Merkmale – gezeigt wird nur medizinisch Relevantes.', body: 'Nur gut untersuchte Stellen mit praktischem Nutzen für die Vorsorge werden hervorgehoben.' },
    { id: 'not_diagnosis', title: 'Nur zur Information – ersetzt keine ärztliche Diagnose', summary: 'Alle Auswertungen laufen lokal offline auf Ihrem Gerät.', body: 'Besprechen Sie Ihren Originalbericht stets mit Ihrer Ärztin oder Ihrem Arzt.' },
  ],
  ctaTitle: 'Bereit für Ihren Bericht?',
  ctaSubtitle: 'Kehren Sie zur Startseite zurück oder testen Sie den integrierten Beispielbericht.',
  ctaGoHome: 'Zur Auswertung',
  ctaTrySample: 'Beispiel ansehen',
};

const RU: ReportGuideCopy = {
  eyebrow: 'Простым языком · Чтение за 2 минуты',
  pageTitle: 'Гид по чтению отчёта',
  pageSubtitle: 'Без сложных терминов: 4 понятных шага, 4 ключевых слова и 3 спокойных факта, чтобы уверенно понимать свой генетический отчёт.',
  readingTimeBadge: '2 мин · 100% офлайн',
  sec01Label: 'Часть 1 · Как это работает',
  sec01Title: 'От анализа крови до отчёта — всего 4 шага',
  sec01Subtitle: 'Вот что происходит с образцом на пути к вашему результату:',
  steps: [
    { num: '01', title: 'Забор крови', subtitle: 'Врождённая генетическая основа', desc: 'Обычный анализ крови или мазок даёт клетки с вашей врождённой генетической информацией.' },
    { num: '02', title: 'Прицельное чтение', subtitle: 'Участки, важные для здоровья', desc: 'Считываются ключевые участки, наиболее связанные с профилактикой и обследованиями.' },
    { num: '03', title: 'Сравнение с эталоном', subtitle: 'Поиск индивидуальных отличий', desc: 'Ваш результат сверяется с общей картой-ориентиром, чтобы отметить отличия.' },
    { num: '04', title: 'Понятный отчёт', subtitle: 'Практические ориентиры', desc: 'Научные данные переводятся в понятные подсказки для регулярных обследований.' },
  ],
  sec02Label: 'Часть 2 · Слова из отчёта',
  sec02Title: '4 главных понятия из вашего отчёта',
  sec02Subtitle: 'Эти четыре термина объясняют почти всё, что вы увидите на странице:',
  keywords: [
    { id: 'germline', term: 'Врождённая наследственность', nickname: 'База с рождения', summary: 'Есть с рождения во всех клетках организма и может передаваться детям.', detail: 'Это постоянная основа организма, которая не меняется от простуды или усталости.', badge: 'С рождения' },
    { id: 'snp', term: 'SNP', nickname: 'Отличие в одной букве', summary: 'Разница всего в одной букве последовательности; большинство — обычная норма.', detail: 'Как одна другая буква на странице большой книги: почти все такие отличия безвредны.', badge: 'Одна буква' },
    { id: 'rsid', term: 'Номер rs', nickname: 'Паспорт участка', summary: 'Например, rs1801133 — единый международный номер одной и той же точки.', detail: 'Даже в разных лабораториях одинаковый номер rs всегда обозначает одно и то же место.', badge: 'Напр.: rs1801133' },
    { id: 'genotype', term: 'Генотип (0/1 и 1/1)', nickname: 'Две копии от родителей', summary: 'Мы получаем две копии (от мамы и папы): 0/1 — отличие в одной, 1/1 — в обеих.', detail: '0/1 называют гетерозиготой, а 1/1 — гомозиготой.', badge: '0/1 · 1/1' },
  ],
  snpCompareRef: 'Обычный ориентир',
  snpCompareYou: 'Ваш результат',
  genoZeroZero: 'Обе копии совпадают с ориентиром',
  genoZeroOne: 'Гетерозигота · отличие в 1 копии',
  genoOneOne: 'Гомозигота · отличие в 2 копиях',
  rsidExampleHint: 'Любой номер rs можно проверить офлайн на главной странице',
  sec03Label: 'Часть 3 · Спокойствие',
  sec03Title: '3 важных факта для спокойствия',
  sec03Subtitle: 'Отчёт нужен для разумной профилактики, а не для тревоги.',
  reassurances: [
    { id: 'not_destiny', title: 'Найденный маркер риска ≠ неизбежная болезнь', summary: 'Это статистическая подсказка, а не диагноз.', body: 'Образ жизни, привычки и регулярные обследования во многом определяют реальный риск.' },
    { id: 'few_loci', title: 'Почему в отчёте указано лишь немного участков?', summary: 'Большинство отличий — безобидные особенности каждого человека.', body: 'В отчёт отбирают только хорошо изученные точки, полезные для планирования профилактики.' },
    { id: 'not_diagnosis', title: 'Только для справки — не заменяет врача', summary: 'Всё работает локально на устройстве без отправки данных.', body: 'Всегда обсуждайте оригинальный отчёт и план обследований с врачом.' },
  ],
  ctaTitle: 'Готовы разобрать свой отчёт?',
  ctaSubtitle: 'Вернитесь на главную, чтобы загрузить файл, или откройте демонстрационный пример.',
  ctaGoHome: 'К разбору отчёта',
  ctaTrySample: 'Открыть пример',
};

const PT: ReportGuideCopy = {
  eyebrow: 'Guia simples · Leitura de 2 minutos',
  pageTitle: 'Como ler seu relatório',
  pageSubtitle: 'Sem termos difíceis: 4 passos simples, 4 palavras-chave e 3 informações tranquilizadoras para entender seu exame com calma.',
  readingTimeBadge: '2 min · 100% offline',
  sec01Label: 'Parte 1 · O caminho',
  sec01Title: 'Da coleta de sangue ao relatório em 4 passos',
  sec01Subtitle: 'Veja de forma simples o que acontece até o resultado chegar até você:',
  steps: [
    { num: '01', title: 'Coleta de sangue', subtitle: 'Sua base genética de nascença', desc: 'Uma coleta simples reúne células com a informação hereditária que acompanha você pela vida toda.' },
    { num: '02', title: 'Leitura focada', subtitle: 'Trechos ligados à saúde', desc: 'A leitura concentra-se nas regiões mais relevantes para prevenção e exames de rotina.' },
    { num: '03', title: 'Comparação', subtitle: 'Identificar diferenças individuais', desc: 'Seu resultado é comparado a um mapa de referência para destacar variações pessoais.' },
    { num: '04', title: 'Relatório claro', subtitle: 'Orientações práticas', desc: 'Estudos médicos transformam essas diferenças em dicas claras para seus check-ups.' },
  ],
  sec02Label: 'Parte 2 · Palavras do relatório',
  sec02Title: '4 termos que aparecem no seu relatório',
  sec02Subtitle: 'Estes quatro conceitos explicam quase tudo o que está impresso:',
  keywords: [
    { id: 'germline', term: 'Herança germinativa', nickname: 'Sua base de nascença', summary: 'Presente desde o nascimento, em todas as células do corpo, podendo ser passada aos filhos.', detail: 'É sua base genética estável por toda a vida; não muda com estresse ou gripes.', badge: 'De nascença' },
    { id: 'snp', term: 'SNP', nickname: 'Diferença de uma letra', summary: 'Uma única letra diferente na sequência; quase todas são variações normais.', detail: 'Como uma letra diferente na página de um livro: a grande maioria é totalmente natural.', badge: 'Uma única letra' },
    { id: 'rsid', term: 'Número rs', nickname: 'RG do ponto genético', summary: 'Como rs1801133: código internacional para identificar exatamente o mesmo local.', detail: 'Mesmo entre laboratórios diferentes, o número rs aponta sempre para o mesmo ponto.', badge: 'Ex.: rs1801133' },
    { id: 'genotype', term: 'Genótipo (0/1 e 1/1)', nickname: 'Suas duas cópias herdadas', summary: 'Recebemos duas cópias (mãe e pai): 0/1 significa uma cópia com diferença; 1/1, as duas.', detail: '0/1 é heterozigoto (1 cópia) e 1/1 é homozigoto (2 cópias).', badge: '0/1 · 1/1' },
  ],
  snpCompareRef: 'Referência comum',
  snpCompareYou: 'Sua leitura',
  genoZeroZero: 'Ambas as cópias iguais à referência',
  genoZeroOne: 'Heterozigoto · 1 cópia diferente',
  genoOneOne: 'Homozigoto · 2 cópias diferentes',
  rsidExampleHint: 'Pesquise ou cole qualquer número rs na página inicial',
  sec03Label: 'Parte 3 · Tranquilidade',
  sec03Title: '3 fatos tranquilizadores para lembrar',
  sec03Subtitle: 'O objetivo do relatório é ajudar na prevenção, nunca gerar ansiedade.',
  reassurances: [
    { id: 'not_destiny', title: 'Encontrar uma variante de risco NÃO significa adoecer', summary: 'É apenas uma estimativa estatística, nunca um diagnóstico.', body: 'Hábitos saudáveis, ambiente e exames periódicos têm papel decisivo na proteção da sua saúde.' },
    { id: 'few_loci', title: 'Por que o relatório lista apenas poucos pontos?', summary: 'Milhões de diferenças são características normais sem impacto clínico.', body: 'O relatório destaca apenas os pontos mais estudados e úteis para orientar exames preventivos.' },
    { id: 'not_diagnosis', title: 'Apenas informativo — não substitui o médico', summary: 'Tudo roda offline no seu aparelho, sem enviar dados.', body: 'Leve sempre seu relatório original para conversar com um médico.' },
  ],
  ctaTitle: 'Pronto para explorar seu relatório?',
  ctaSubtitle: 'Volte ao início para enviar seu arquivo ou experimente o relatório de exemplo.',
  ctaGoHome: 'Voltar para análise',
  ctaTrySample: 'Ver exemplo',
};

const REPORT_GUIDE_I18N: Record<LocaleCode, ReportGuideCopy> = {
  zh: ZH,
  'zh-TW': ZH_TW,
  en: EN,
  ja: JA,
  ko: KO,
  es: ES,
  fr: FR,
  de: DE,
  ru: RU,
  pt: PT,
};

export function getReportGuideCopy(lang: LocaleCode): ReportGuideCopy {
  return REPORT_GUIDE_I18N[lang];
}
