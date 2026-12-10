import type { LocaleCode } from '../i18n/locales';
import type { BodySystem, LifestyleTrigger } from './cancerScreeningMeta';
import { CONSUMER_PACKS } from './consumerLocalePacks';

export interface ConsumerUI {
  htmlLang: string;
  pageTitle: string;
  // Dock
  navHome: string;
  navAtlas: string;
  navSheet: string;
  navGuide: string;
  ariaPrimaryNav: string;
  dockSearchTooltip: string;
  ariaToggleLang: string;
  // Toasts
  toastAlreadyInSheet: string;
  toastAddedCount: (count: number) => string;
  toastRemovedFromSheet: string;
  toastAddedOne: string;
  toastSheetEmptyPrint: string;
  // Home header
  homeTitle: string;
  homeSubtitle: string;
  statCancersUnit: string;
  statOffline: string;
  statNoUpload: string;
  // Input panel
  tabSearchPaste: string;
  tabUpload: string;
  btnSampleReport: string;
  btnClear: string;
  searchPlaceholder: string;
  quickTerms: string[];
  btnStartAnalyze: string;
  dropTitle: string;
  dropSubtitle: string;
  parsingText: string;
  // Filters
  filterTitle: string;
  btnReset: string;
  labelSex: string;
  sexAll: string;
  sexMale: string;
  sexFemale: string;
  labelAge: string;
  ageUnder35: string;
  age35to49: string;
  age50plus: string;
  labelHabits: string;
  filterReportHint: string;
  // Sheet card
  sheetCardTitle: string;
  countSuffix: string;
  btnAddAllCurrent: string;
  btnOpenSheet: (count: number) => string;
  sheetCardHint: string;
  // Canvas
  allSystems: string;
  allBodyParts: string;
  overviewLabelReport: string;
  overviewLabelSearch: string;
  overviewLabelDefault: string;
  kbBadge: (count: number) => string;
  kpiMatched: string;
  kpiAttention: string;
  kpiInSheet: string;
  kpiFiltered: string;
  kpiCoreExams: string;
  unitItems: string;
  unitKinds: string;
  listTitleReport: string;
  listTitleDefault: string;
  listSearchPlaceholder: string;
  btnPrint: string;
  colCancer: string;
  colExam: string;
  colAttention: string;
  colReason: string;
  colAction: string;
  btnAdded: string;
  btnAdd: string;
  btnRemoveFromSheet: string;
  btnAddToSheet: string;
  btnViewDetail: string;
  emptyListText: string;
  btnClearFilters: string;
  statusClear: string;
  footerAttention: string;
  footerRoutine: string;
  footerDisclaimer: string;
  footerOffline: string;
  // Atlas
  atlasTitle: string;
  atlasSubtitle: string;
  atlasCount: (shown: number, total: number) => string;
  atlasSearchPlaceholder: string;
  atlasEmpty: string;
  coreScreeningPrefix: string;
  // Detail
  backToAtlas: string;
  backToResult: string;
  backToWorkbench: string;
  detailNotFound: string;
  detailLociCount: (count: number) => string;
  cardOverview: string;
  cardEtiology: string;
  cardHeredity: string;
  cardEnvironment: string;
  cardSymptoms: string;
  cardScreening: string;
  recommendedScreening: string;
  commonExams: string;
  dailyPrevention: string;
  scienceSummary: string;
  scienceBasis: string;
  limitations: string;
  references: string;
  // Command palette
  paletteTitle: string;
  palettePlaceholder: string;
  paletteEmpty: string;
  paletteGroupTerms: string;
  paletteGroupActions: string;
  paletteFooterHint: string;
  paletteOffline: string;
  actSample: string;
  actSampleMeta: string;
  actUpload: string;
  actSheet: string;
  actSheetMeta: string;
  actPrint: string;
  actPrintMeta: string;
  actGuide: string;
  actGuideMeta: string;
  // Checkup sheet studio
  sheetTitle: string;
  subjectSection: string;
  fieldName: string;
  fieldNamePlaceholder: string;
  fieldSex: string;
  fieldSexUnset: string;
  fieldSexFemale: string;
  fieldSexMale: string;
  fieldAge: string;
  fieldAgePlaceholder: string;
  fieldDate: string;
  selectedCancersTitle: string;
  emptySelectedCancers: string;
  addCancerPlaceholder: string;
  includeAppendixLabel: string;
  btnPrintPdf: string;
  printHint: string;
  previewLabel: string;
  // Checkup print document
  docBrand: string;
  docBrandSub: string;
  docTitle: string;
  docIntro: string;
  sec01Title: string;
  sec01Empty: string;
  sec02Title: string;
  sec02DefaultAdvice: string;
  sec03Title: string;
  sec03Q1: string;
  sec03Q2: string;
  sec03Q3: string;
  disclaimerTitle: string;
  disclaimerBody: string;
  footerLeft: string;
  page1: string;
  page2: string;
  appendixHeader: string;
  appendixSub: string;
  appendixIntro: string;
  appendixEmpty: string;
  appendixFooterLeft: string;
  thCancer: string;
  thLocus: string;
  thGene: string;
  thResult: string;
  thRef: string;
  thOr: string;
  thNote: string;
  thPValue: string;
  thCitation: string;
  // Shared UI & Result View
  sexFemaleOnly: string;
  sexMaleOnly: string;
  scaleBelowAvg: string;
  scaleAvg: string;
  scaleAboveAvg: string;
  proLociTitle: string;
  suggestedScreeningPrefix: string;
  consultSpecialist: string;
  lociSummary: (total: number, increased: number, decreased: number) => string;
  viewRecordedLoci: (count: number) => string;
  moreLociTotal: (count: number) => string;
  relatedCancersHeading: (query: string) => string;
  resultDisclaimer: string;
  glossaryPrefix: string;
  statLocalLoci: string;
  statInvolvedCancers: string;
  statElevated: string;
  statOutOfKb: string;
  statRelatedCancers: string;
  statRecordedLoci: string;
  groupAttention: string;
  groupOtherCancers: string;
  summarySheetTitle: string;
  summarySheetProgress: (added: number, total: number) => string;
  btnOpenSheetShort: string;
  // Not found
  notFoundTitle: (q: string) => string;
  notFoundHint: string;
  // Workbench dynamic copy (localized formatters replacing isZh ternaries)
  folioTagline: string;
  statLocalLabel: string;
  atlasCoverageLabel: string;
  ariaScrollLeft: string;
  ariaScrollRight: string;
  atlasEyebrow: string;
  detailEyebrow: string;
  sheetEyebrow: string;
  headlineReportFound: (count: number) => string;
  headlineReportNone: string;
  headlineFocus: (label: string, count: number) => string;
  headlineFiltered: (count: number) => string;
  headlineDefault: (count: number) => string;
  sublineReport: string;
  sublineFocus: string;
  sublineFiltered: string;
  sublineDefault: string;
  reasonTrigger: (label: string) => string;
  reasonAge: (age: number) => string;
  reasonDefault: string;
  statusMeta: (loci: number, cancers: number) => string;
  noTriggerAdvice: string;
  errNoLociFound: string;
}

const ZH_UI: ConsumerUI = {
  htmlLang: 'zh-CN',
  pageTitle: 'OncoLocus 大众版 · 看懂基因报告，早一步关心自己',
  navHome: '报告解读',
  navAtlas: '早筛图鉴',
  navSheet: '就医清单',
  navGuide: '报告解读指南',
  ariaPrimaryNav: '大众版主要导航',
  dockSearchTooltip: '快速搜索',
  ariaToggleLang: '切换语言',
  toastAlreadyInSheet: '这些项目已经在就医清单里了',
  toastAddedCount: (n) => `已加入 ${n} 项到就医沟通单`,
  toastRemovedFromSheet: '已从就医沟通单移除',
  toastAddedOne: '已加入就医沟通单',
  toastSheetEmptyPrint: '就医清单还是空的，先加入几项再打印',
  homeTitle: '看懂基因报告',
  homeSubtitle: '输入关心的问题或上传报告，离线获取通俗筛查建议。',
  statCancersUnit: '种常见肿瘤',
  statOffline: '本地离线解析',
  statNoUpload: '数据不上传',
  tabSearchPaste: '搜索 / 粘贴',
  tabUpload: '上传报告',
  btnSampleReport: '示例报告',
  btnClear: '清空',
  searchPlaceholder: '输入癌种、体检项目或生活习惯，例如：胃镜、抽烟、乳腺癌；也可直接粘贴报告内容',
  quickTerms: ['抽烟', '胃镜', '乳腺癌', '肠镜'],
  btnStartAnalyze: '开始解读',
  dropTitle: '拖拽报告到这里',
  dropSubtitle: '或点击选择文件 · 只在本机解析',
  parsingText: '正在本地解析…',
  filterTitle: '按个人情况筛选',
  btnReset: '重置',
  labelSex: '性别',
  sexAll: '全部',
  sexMale: '男性',
  sexFemale: '女性',
  labelAge: '年龄',
  ageUnder35: '35 岁以下',
  age35to49: '35–49 岁',
  age50plus: '50 岁以上',
  labelHabits: '生活习惯（可多选）',
  filterReportHint: '筛选只影响下方列表，不会改变报告结论。',
  sheetCardTitle: '就医沟通单',
  countSuffix: '项',
  btnAddAllCurrent: '全部加入当前列表',
  btnOpenSheet: (n) => `打开就医沟通单 (${n})`,
  sheetCardHint: '右侧列表里的项目可以逐项加入，最后打印成 A4 沟通单。',
  allSystems: '全部',
  allBodyParts: '全部部位',
  overviewLabelReport: '报告解读',
  overviewLabelSearch: '搜索结果',
  overviewLabelDefault: '筛查概览',
  kbBadge: (n) => `本地知识库 · ${n} 种肿瘤`,
  kpiMatched: '匹配癌种',
  kpiAttention: '重点关注',
  kpiInSheet: '已入清单',
  kpiFiltered: '当前筛出',
  kpiCoreExams: '核心筛查',
  unitItems: '项',
  unitKinds: '种',
  listTitleReport: '报告涉及癌种',
  listTitleDefault: '筛查建议',
  listSearchPlaceholder: '搜癌种或检查项目…',
  btnPrint: '打印',
  colCancer: '癌种',
  colExam: '核心筛查',
  colAttention: '关注度',
  colReason: '匹配原因',
  colAction: '操作',
  btnAdded: '已加入',
  btnAdd: '加入清单',
  btnRemoveFromSheet: '移出沟通单',
  btnAddToSheet: '加入沟通单',
  btnViewDetail: '查看完整科普',
  emptyListText: '当前条件下没有匹配的癌种。',
  btnClearFilters: '清空筛选条件',
  statusClear: '切换回全部浏览',
  footerAttention: '重点关注',
  footerRoutine: '常规',
  footerDisclaimer: '仅供健康科普与就医沟通，不替代临床诊断',
  footerOffline: '纯离线本地运行',
  atlasTitle: '早筛图鉴',
  atlasSubtitle: '按身体部位浏览常见肿瘤与核心筛查方式。',
  atlasCount: (s, t) => `${s} / ${t} 种肿瘤`,
  atlasSearchPlaceholder: '搜癌种或检查项目，例如：胃镜',
  atlasEmpty: '这个筛选组合下暂无癌种，换个部位或清空搜索试试。',
  coreScreeningPrefix: '核心筛查：',
  backToAtlas: '返回图鉴',
  backToResult: '返回解读',
  backToWorkbench: '返回工作台',
  detailNotFound: '没有找到这个癌种。',
  detailLociCount: (n) => `收录 ${n} 个相关位点`,
  cardOverview: '认识它',
  cardEtiology: '遗传与环境因素',
  cardHeredity: '先天遗传',
  cardEnvironment: '后天环境与习惯',
  cardSymptoms: '需要留意的信号',
  cardScreening: '体检筛查与日常预防',
  recommendedScreening: '建议筛查',
  commonExams: '常见检查',
  dailyPrevention: '日常预防',
  scienceSummary: '科学依据与参考文献（供医生参考）',
  scienceBasis: '科学依据',
  limitations: '局限性',
  references: '参考文献',
  paletteTitle: '快速搜索',
  palettePlaceholder: '搜癌种、体检项目或生活习惯，例如：胃镜、抽烟',
  paletteEmpty: '没有找到，换个日常说法试试，例如「胃镜」「抽烟」。',
  paletteGroupTerms: '癌种与常见说法',
  paletteGroupActions: '快捷操作',
  paletteFooterHint: '↑↓ 选择 · ↵ 打开 · Esc 关闭',
  paletteOffline: '纯离线运行',
  actSample: '加载示例报告',
  actSampleMeta: '看看解读长什么样',
  actUpload: '上传基因报告',
  actSheet: '打开就医清单',
  actSheetMeta: '整理成 A4 沟通单',
  actPrint: '打印就医清单',
  actPrintMeta: 'A4 · 可保存 PDF',
  actGuide: '打开报告解读指南',
  actGuideMeta: '4 步流程 · 4 个常见词 · 3 条安心常识',
  sheetTitle: '就医沟通单',
  subjectSection: '受检人信息（选填）',
  fieldName: '称呼',
  fieldNamePlaceholder: '例如：王女士',
  fieldSex: '性别',
  fieldSexUnset: '不填',
  fieldSexFemale: '女',
  fieldSexMale: '男',
  fieldAge: '年龄',
  fieldAgePlaceholder: '例如：45 岁',
  fieldDate: '日期',
  selectedCancersTitle: '关注的癌种',
  emptySelectedCancers: '暂无项目，可在下方添加。',
  addCancerPlaceholder: '添加癌种…',
  includeAppendixLabel: '附带专业位点明细附录',
  btnPrintPdf: '打印 / 保存为 PDF',
  printHint: '默认 1 页 A4；勾选附录后为 2 页。打印时自动隐藏导航与侧栏。',
  previewLabel: 'A4 预览',
  docBrand: 'OncoLocus 大众版',
  docBrandSub: '本地生成 · 不上传任何个人数据',
  docTitle: '个人早筛与就医沟通单',
  docIntro: '把这份清单带去体检中心或门诊，和医生一起决定先做哪些检查。勾选框方便纸面记录。',
  sec01Title: '重点关注癌种与建议筛查清单',
  sec01Empty: '还没有加入关注的癌种。回到「早筛图鉴」或解读结果，把想和医生讨论的项目加进来。',
  sec02Title: '可以一起做的生活方式调整',
  sec02DefaultAdvice: '保持规律作息、均衡饮食和适量运动；戒烟限酒，按年龄完成常规体检。',
  sec03Title: '带去门诊可以问医生的 3 个问题',
  sec03Q1: '1. 根据我的年龄、家族史和生活习惯，这份清单里哪一项最适合先做？',
  sec03Q2: '2. 如果检查结果异常，下一步需要做哪些复查，或转诊到哪个专科？',
  sec03Q3: '3. 这些检查的建议频率、注意事项和费用大概是多少？',
  disclaimerTitle: '重要说明',
  disclaimerBody:
    '本清单由 OncoLocus 大众版根据公开科普知识在本地生成，只用于健康教育和就医沟通，不是临床诊断，也不能替代医生的面诊、检查与处方。基因风险升高不等于一定会患病；具体筛查项目、频率与治疗方案请遵医嘱。',
  footerLeft: 'OncoLocus Public Edition · 个人早筛与就医沟通单',
  page1: '第 1 页',
  page2: '第 2 页',
  appendixHeader: 'OncoLocus 大众版 · 专业位点附录',
  appendixSub: '供医生 / 科研人员参考',
  appendixIntro:
    '下表仅列出本次已加入清单且有过检测结果的癌种位点。OR 与 P 值来自公开人群研究，不能用于个人确诊；空白表示本地知识库暂未收录可引用数据。',
  appendixEmpty:
    '本次没有导入基因检测结果，或加入清单的癌种没有对应的已检测位点。附录留空即可，不影响上面的筛查建议。',
  appendixFooterLeft: '本页由浏览器本地生成 · 未上传任何数据',
  thCancer: '癌种',
  thLocus: '位点',
  thGene: '基因',
  thResult: '检测结果',
  thRef: '参考',
  thOr: 'OR（95% CI）',
  thNote: '提示',
  thPValue: 'P 值',
  thCitation: '文献',
  sexFemaleOnly: '女性专属',
  sexMaleOnly: '男性专属',
  scaleBelowAvg: '低于平均',
  scaleAvg: '平均',
  scaleAboveAvg: '高于平均',
  proLociTitle: '专业位点数据（供医生参考）',
  suggestedScreeningPrefix: '建议筛查：',
  consultSpecialist: '请咨询专科医生',
  lociSummary: (total, increased, decreased) =>
    `${total} 个位点${increased > 0 ? ` · ${increased} 个风险升高` : ''}${decreased > 0 ? ` · ${decreased} 个保护倾向` : ''}`,
  viewRecordedLoci: (count) => `查看收录的 ${count} 个位点`,
  moreLociTotal: (count) => `等 ${count} 个`,
  relatedCancersHeading: (q) => `和「${q}」相关的癌种`,
  resultDisclaimer: '风险升高不代表一定会患病，以下内容仅供就医沟通与体检参考，不替代临床诊断。',
  glossaryPrefix: '术语：',
  statLocalLoci: '本地位点',
  statInvolvedCancers: '涉及癌种',
  statElevated: '风险升高',
  statOutOfKb: '库外位点',
  statRelatedCancers: '相关癌种',
  statRecordedLoci: '收录位点',
  groupAttention: '重点关注',
  groupOtherCancers: '其他相关癌种',
  summarySheetTitle: '整理成就医沟通单',
  summarySheetProgress: (added, total) => `已加入 ${added} / ${total} 项，可打印或保存为 PDF。`,
  btnOpenSheetShort: '打开就医清单',
  notFoundTitle: (q) => `没有找到「${q}」`,
  notFoundHint: '可以换个说法，或粘贴报告里的 rs 位点行试试。',
  folioTagline: 'OncoLocus · 个人早筛手册',
  statLocalLabel: '本地',
  atlasCoverageLabel: '覆盖癌种',
  ariaScrollLeft: '向左滚动',
  ariaScrollRight: '向右滚动',
  atlasEyebrow: '个人筛查图鉴 · 六大身体系统',
  detailEyebrow: '筛查简报',
  sheetEyebrow: 'A4 就医沟通单',
  headlineReportFound: (n) => `发现 ${n} 项重点关注方向`,
  headlineReportNone: '这份报告里没有需要重点关注的癌种',
  headlineFocus: (label, n) => `与「${label}」相关的 ${n} 个癌种`,
  headlineFiltered: (n) => `按你的情况筛出 ${n} 个癌种`,
  headlineDefault: (n) => `${n} 种常见肿瘤的筛查建议`,
  sublineReport: '风险升高不等于一定会患病，建议结合常规体检与医生意见。',
  sublineFocus: '先看核心筛查项目，再和医生确认是否需要做。',
  sublineFiltered: '先从核心筛查项目看起，再和医生确认是否需要做。',
  sublineDefault: '选择左侧的性别、年龄和习惯，可以进一步缩小范围。',
  reasonTrigger: (label) => `与「${label}」相关`,
  reasonAge: (age) => `建议 ${age} 岁起关注`,
  reasonDefault: '按症状或家族史咨询医生',
  statusMeta: (loci, cancers) => `${loci} 个位点 · ${cancers} 项`,
  noTriggerAdvice: '没有特别的遗传或习惯风险提示，按常规体检即可。',
  errNoLociFound: '文件里没有找到本地知识库覆盖的位点。请确认文件包含 rs 开头的位点编号，或换一个文件试试。',
};

const ZH_TW_BASE: ConsumerUI = {
  ...ZH_UI,
  htmlLang: 'zh-TW',
  pageTitle: 'OncoLocus 大眾版 · 看懂基因報告，早一步關心自己',
  navHome: '報告解讀',
  navAtlas: '早篩圖鑑',
  navSheet: '就醫清單',
  navGuide: '報告解讀指南',
  ariaPrimaryNav: '大眾版主要導覽',
  dockSearchTooltip: '快速搜尋',
  ariaToggleLang: '切換語言',
  toastAlreadyInSheet: '這些項目已經在就醫清單裡了',
  toastAddedCount: (n) => `已加入 ${n} 項到就醫溝通單`,
  toastRemovedFromSheet: '已從就醫溝通單移除',
  toastAddedOne: '已加入就醫溝通單',
  toastSheetEmptyPrint: '就醫清單還是空的，先加入幾項再列印',
  homeTitle: '看懂基因報告',
  homeSubtitle: '輸入關心的問題或上傳報告，離線取得通俗篩檢建議。',
  statCancersUnit: '種常見腫瘤',
  statOffline: '本機離線解析',
  statNoUpload: '資料不上傳',
  tabSearchPaste: '搜尋 / 貼上',
  tabUpload: '上傳報告',
  btnSampleReport: '範例報告',
  searchPlaceholder: '輸入癌種、健檢項目或生活習慣，例如：胃鏡、抽菸、乳癌；也可直接貼上報告內容',
  btnStartAnalyze: '開始解讀',
  dropTitle: '拖曳報告到這裡',
  dropSubtitle: '或點擊選擇檔案 · 僅在本機解析',
  parsingText: '正在本機解析…',
  filterTitle: '按個人情況篩選',
  labelAge: '年齡',
  ageUnder35: '35 歲以下',
  age35to49: '35–49 歲',
  age50plus: '50 歲以上',
  labelHabits: '生活習慣（可複選）',
  filterReportHint: '篩選僅影響下方清單，不會改變報告結論。',
  sheetCardTitle: '就醫溝通單',
  btnAddAllCurrent: '全部加入目前清單',
  btnOpenSheet: (n) => `開啟就醫溝通單 (${n})`,
  sheetCardHint: '右側清單裡的項目可以逐項加入，最後列印成 A4 溝通單。',
  overviewLabelReport: '報告解讀',
  overviewLabelSearch: '搜尋結果',
  overviewLabelDefault: '篩檢概覽',
  kbBadge: (n) => `本機知識庫 · ${n} 種腫瘤`,
  kpiMatched: '符合癌種',
  kpiAttention: '重點關注',
  kpiInSheet: '已入清單',
  kpiFiltered: '目前篩出',
  kpiCoreExams: '核心篩檢',
  unitKinds: '種',
  listTitleReport: '報告涉及癌種',
  listTitleDefault: '篩檢建議',
  listSearchPlaceholder: '搜癌種或檢查項目…',
  btnPrint: '列印',
  colCancer: '癌種',
  colExam: '核心篩檢',
  colAttention: '關注度',
  colReason: '符合原因',
  btnRemoveFromSheet: '移出溝通單',
  btnAddToSheet: '加入溝通單',
  btnViewDetail: '查看完整科普',
  emptyListText: '目前條件下沒有符合的癌種。',
  btnClearFilters: '清空篩選條件',
  statusClear: '切換回全部瀏覽',
  footerAttention: '重點關注',
  footerRoutine: '常規',
  footerDisclaimer: '僅供健康科普與就醫溝通，不取代臨床診斷',
  footerOffline: '純離線本機執行',
  atlasTitle: '早篩圖鑑',
  atlasSubtitle: '按身體部位瀏覽常見腫瘤與核心篩檢方式。',
  atlasCount: (s, t) => `${s} / ${t} 種腫瘤`,
  atlasSearchPlaceholder: '搜癌種或檢查項目，例如：胃鏡',
  coreScreeningPrefix: '核心篩檢：',
  backToAtlas: '返回圖鑑',
  backToResult: '返回解讀',
  backToWorkbench: '返回工作台',
  sheetTitle: '就醫溝通單',
  subjectSection: '受檢人資訊（選填）',
  fieldName: '稱呼',
  fieldNamePlaceholder: '例如：王女士',
  fieldSex: '性別',
  fieldSexUnset: '不填',
  fieldAge: '年齡',
  fieldAgePlaceholder: '例如：45 歲',
  selectedCancersTitle: '關注的癌種',
  emptySelectedCancers: '暫無項目，可在下方新增。',
  addCancerPlaceholder: '新增癌種…',
  includeAppendixLabel: '附帶專業位點明細附錄',
  btnPrintPdf: '列印 / 儲存為 PDF',
  printHint: '預設 1 頁 A4；勾選附錄後為 2 頁。列印時自動隱藏導覽與側欄。',
  previewLabel: 'A4 預覽',
  docBrand: 'OncoLocus 大眾版',
  docBrandSub: '本機生成 · 不上傳任何個人資料',
  docTitle: '個人早篩與就醫溝通單',
  docIntro: '把這份清單帶去健檢中心或門診，和醫師一起決定先做哪些檢查。勾選框方便紙面記錄。',
  sec01Title: '重點關注癌種與建議篩檢清單',
  sec01Empty: '還沒有加入關注的癌種。回到「早篩圖鑑」或解讀結果，把想和醫師討論的項目加進來。',
  sec02Title: '可以一起做的生活方式調整',
  sec02DefaultAdvice: '保持規律作息、均衡飲食和適量運動；戒菸限酒，按年齡完成常規健檢。',
  sec03Title: '帶去門診可以問醫師的 3 個問題',
  sec03Q1: '1. 根據我的年齡、家族史和生活習慣，這份清單裡哪一項最適合先做？',
  sec03Q2: '2. 如果檢查結果異常，下一步需要做哪些複檢，或轉診到哪個專科？',
  sec03Q3: '3. 這些檢查的建議頻率、注意事項和費用大概是多少？',
  disclaimerTitle: '重要說明',
  disclaimerBody:
    '本清單由 OncoLocus 大眾版根據公開科普知識在本機生成，僅用於健康教育和就醫溝通，不是臨床診斷，也不能替代醫師的面診、檢查與處方。基因風險升高不等於一定會患病；具體篩檢項目、頻率與治療方案請遵醫囑。',
  footerLeft: 'OncoLocus Public Edition · 個人早篩與就醫溝通單',
  page1: '第 1 頁',
  page2: '第 2 頁',
  appendixHeader: 'OncoLocus 大眾版 · 專業位點附錄',
  appendixSub: '供醫師 / 科研人員參考',
  appendixIntro:
    '下表僅列出本次已加入清單且有檢測結果的癌種位點。OR 與 P 值來自公開族群研究，不能用於個人確診；空白表示本機知識庫暫未收錄可引用資料。',
  appendixEmpty:
    '本次沒有匯入基因檢測結果，或加入清單的癌種沒有對應的已檢測位點。附錄留空即可，不影響上面的篩檢建議。',
  appendixFooterLeft: '本頁由瀏覽器本機生成 · 未上傳任何資料',
  thCancer: '癌種',
  thResult: '檢測結果',
  thRef: '參考',
  thNote: '提示',
  thPValue: 'P 值',
  thCitation: '文獻',
  sexFemaleOnly: '女性專屬',
  sexMaleOnly: '男性專屬',
  scaleBelowAvg: '低於平均',
  scaleAvg: '平均',
  scaleAboveAvg: '高於平均',
  proLociTitle: '專業位點數據（供醫師參考）',
  suggestedScreeningPrefix: '建議篩查：',
  consultSpecialist: '請諮詢專科醫師',
  lociSummary: (total, increased, decreased) =>
    `${total} 個位點${increased > 0 ? ` · ${increased} 個風險升高` : ''}${decreased > 0 ? ` · ${decreased} 個保護傾向` : ''}`,
  viewRecordedLoci: (count) => `查看收錄的 ${count} 個位點`,
  moreLociTotal: (count) => `等 ${count} 個`,
  relatedCancersHeading: (q) => `與「${q}」相關的癌種`,
  resultDisclaimer: '風險升高不代表一定會患病，以下內容僅供就醫溝通與健檢參考，不替代臨床診斷。',
  glossaryPrefix: '術語：',
  statLocalLoci: '本地位點',
  statInvolvedCancers: '涉及癌種',
  statElevated: '風險升高',
  statOutOfKb: '庫外位點',
  statRelatedCancers: '相關癌種',
  statRecordedLoci: '收錄位點',
  groupAttention: '重點關注',
  groupOtherCancers: '其他相關癌種',
  summarySheetTitle: '整理成醫療溝通單',
  summarySheetProgress: (added, total) => `已加入 ${added} / ${total} 項，可列印或儲存為 PDF。`,
  btnOpenSheetShort: '開啟就醫清單',
};

/** Traditional-character corrections for any simplified residue inherited from ZH_UI. */
const ZH_TW_FIXES = {
  quickTerms: ['抽菸', '胃鏡', '乳癌', '大腸鏡'],
  countSuffix: '項',
  unitItems: '項',
  atlasEmpty: '這個篩選組合下暫無癌種，換個部位或清空搜尋試試。',
  palettePlaceholder: '搜癌種、健檢項目或生活習慣，例如：胃鏡、抽菸',
  paletteEmpty: '沒有找到，換個日常說法試試，例如「胃鏡」「抽菸」。',
  paletteGroupTerms: '癌種與常見說法',
  paletteFooterHint: '↑↓ 選擇 · ↵ 開啟 · Esc 關閉',
  paletteOffline: '純離線執行',
  actSample: '載入範例報告',
  actSampleMeta: '看看解讀長什麼樣子',
  actUpload: '上傳基因報告',
  actSheet: '開啟就醫清單',
  actSheetMeta: '整理成 A4 溝通單',
  actPrint: '列印就醫清單',
  actPrintMeta: 'A4 · 可儲存 PDF',
  actGuide: '開啟報告解讀指南',
  actGuideMeta: '4 步流程 · 4 個常見詞 · 3 條安心常識',
  footerLeft: 'OncoLocus Public Edition · 個人早篩與就醫溝通單',
  thLocus: '位點',
  suggestedScreeningPrefix: '建議篩檢：',
  detailNotFound: '沒有找到這個癌種。',
  detailLociCount: (n: number) => `收錄 ${n} 個相關位點`,
  cardOverview: '認識它',
  cardEtiology: '遺傳與環境因素',
  cardHeredity: '先天遺傳',
  cardEnvironment: '後天環境與習慣',
  cardSymptoms: '需要留意的訊號',
  cardScreening: '健檢篩檢與日常預防',
  recommendedScreening: '建議篩檢',
  commonExams: '常見檢查',
  dailyPrevention: '日常預防',
  scienceSummary: '科學依據與參考文獻（供醫師參考）',
  scienceBasis: '科學依據',
  references: '參考文獻',
  statLocalLoci: '本機位點',
  statInvolvedCancers: '涉及癌種',
  statElevated: '風險升高',
  statOutOfKb: '庫外位點',
  statRelatedCancers: '相關癌種',
  statRecordedLoci: '收錄位點',
  groupAttention: '重點關注',
  groupOtherCancers: '其他相關癌種',
  summarySheetTitle: '整理成就醫溝通單',
  summarySheetProgress: (a: number, t: number) => `已加入 ${a} / ${t} 項，可列印或儲存為 PDF。`,
  notFoundTitle: (q: string) => `沒有找到「${q}」`,
  notFoundHint: '可以換個說法，或貼上報告裡的 rs 位點列試試。',
  folioTagline: 'OncoLocus · 個人早篩手冊',
  statLocalLabel: '本機',
  atlasCoverageLabel: '涵蓋癌種',
  ariaScrollLeft: '向左捲動',
  ariaScrollRight: '向右捲動',
  atlasEyebrow: '個人篩檢圖鑑 · 六大身體系統',
  detailEyebrow: '篩檢簡報',
  sheetEyebrow: 'A4 就醫溝通單',
  headlineReportFound: (n: number) => `發現 ${n} 項重點關注方向`,
  headlineReportNone: '這份報告裡沒有需要重點關注的癌種',
  headlineFocus: (label: string, n: number) => `與「${label}」相關的 ${n} 個癌種`,
  headlineFiltered: (n: number) => `依你的情況篩出 ${n} 個癌種`,
  headlineDefault: (n: number) => `${n} 種常見腫瘤的篩檢建議`,
  sublineReport: '風險升高不等於一定會患病，建議結合常規健檢與醫師意見。',
  sublineFocus: '先看核心篩檢項目，再和醫師確認是否需要做。',
  sublineFiltered: '先從核心篩檢項目看起，再和醫師確認是否需要做。',
  sublineDefault: '選擇左側的性別、年齡和習慣，可以進一步縮小範圍。',
  reasonTrigger: (label: string) => `與「${label}」相關`,
  reasonAge: (age: number) => `建議 ${age} 歲起關注`,
  reasonDefault: '依症狀或家族史諮詢醫師',
  statusMeta: (loci: number, cancers: number) => `${loci} 個位點 · ${cancers} 項`,
  noTriggerAdvice: '沒有特別的遺傳或習慣風險提示，按常規健檢即可。',
  errNoLociFound: '檔案裡沒有找到本機知識庫涵蓋的位點。請確認檔案包含 rs 開頭的位點編號，或換一個檔案試試。',
};

const ZH_TW_UI: ConsumerUI = { ...ZH_TW_BASE, ...ZH_TW_FIXES };

const EN_UI: ConsumerUI = {
  htmlLang: 'en',
  pageTitle: 'OncoLocus Public · Plain-Language Genetic Screening Guide',
  navHome: 'Report Guide',
  navAtlas: 'Screening Atlas',
  navSheet: 'Doctor Sheet',
  navGuide: 'How to Read',
  ariaPrimaryNav: 'Public edition navigation',
  dockSearchTooltip: 'Quick Search',
  ariaToggleLang: 'Switch language',
  toastAlreadyInSheet: 'All of these are already on your doctor sheet',
  toastAddedCount: (n) => `Added ${n} item${n === 1 ? '' : 's'} to your doctor sheet`,
  toastRemovedFromSheet: 'Removed from doctor sheet',
  toastAddedOne: 'Added to doctor sheet',
  toastSheetEmptyPrint: 'Your sheet is empty — add items before printing',
  homeTitle: 'Understand Your Report',
  homeSubtitle: 'Search a concern or upload a report for offline, plain-language screening guidance.',
  statCancersUnit: 'common cancers',
  statOffline: '100% offline',
  statNoUpload: 'No data uploaded',
  tabSearchPaste: 'Search / Paste',
  tabUpload: 'Upload Report',
  btnSampleReport: 'Sample Report',
  btnClear: 'Clear',
  searchPlaceholder: 'Search a cancer, checkup exam, or habit — or paste rows from your report',
  quickTerms: ['Smoking', 'Gastroscopy', 'Breast Cancer', 'Colonoscopy'],
  btnStartAnalyze: 'Interpret',
  dropTitle: 'Drop your report here',
  dropSubtitle: 'or click to choose a file · parsed locally only',
  parsingText: 'Parsing locally…',
  filterTitle: 'Filter by Your Profile',
  btnReset: 'Reset',
  labelSex: 'Sex',
  sexAll: 'All',
  sexMale: 'Male',
  sexFemale: 'Female',
  labelAge: 'Age',
  ageUnder35: 'Under 35',
  age35to49: '35–49',
  age50plus: '50+',
  labelHabits: 'Lifestyle & History',
  filterReportHint: 'Filters only narrow the list below and do not alter report findings.',
  sheetCardTitle: 'Doctor Discussion Sheet',
  countSuffix: 'items',
  btnAddAllCurrent: 'Add All Visible',
  btnOpenSheet: (n) => `Open Doctor Sheet (${n})`,
  sheetCardHint: 'Add items from the list on the right, then print as a 1-page A4 clinic guide.',
  allSystems: 'All',
  allBodyParts: 'All Systems',
  overviewLabelReport: 'Report Interpretation',
  overviewLabelSearch: 'Search Results',
  overviewLabelDefault: 'Screening Overview',
  kbBadge: (n) => `Local KB · ${n} Cancers`,
  kpiMatched: 'Matched',
  kpiAttention: 'Focus Areas',
  kpiInSheet: 'On Sheet',
  kpiFiltered: 'Showing',
  kpiCoreExams: 'Core Exams',
  unitItems: '',
  unitKinds: '',
  listTitleReport: 'Cancers in Report',
  listTitleDefault: 'Screening Suggestions',
  listSearchPlaceholder: 'Filter cancer or exam…',
  btnPrint: 'Print',
  colCancer: 'Cancer',
  colExam: 'Core Screening',
  colAttention: 'Attention',
  colReason: 'Match Reason',
  colAction: 'Action',
  btnAdded: 'Added',
  btnAdd: 'Add',
  btnRemoveFromSheet: 'Remove from Sheet',
  btnAddToSheet: 'Add to Sheet',
  btnViewDetail: 'Full Guide',
  emptyListText: 'No matching cancers under the current filters.',
  btnClearFilters: 'Clear filters',
  statusClear: 'Back to all',
  footerAttention: 'Focus',
  footerRoutine: 'Routine',
  footerDisclaimer: 'For health education and clinic discussion only — not a medical diagnosis',
  footerOffline: '100% Offline',
  atlasTitle: 'Screening Atlas',
  atlasSubtitle: 'Browse common cancers and core screening tests by body system.',
  atlasCount: (s, t) => `${s} / ${t} cancers`,
  atlasSearchPlaceholder: 'Search cancer or exam…',
  atlasEmpty: 'No cancers match this filter. Try another body system or clear your search.',
  coreScreeningPrefix: 'Core exam: ',
  backToAtlas: 'Back to Atlas',
  backToResult: 'Back to Results',
  backToWorkbench: 'Back to Workbench',
  detailNotFound: 'Cancer not found.',
  detailLociCount: (n) => `${n} loci indexed`,
  cardOverview: 'Overview',
  cardEtiology: 'Genetics & Environment',
  cardHeredity: 'Inherited Factors',
  cardEnvironment: 'Environment & Habits',
  cardSymptoms: 'Signals to Watch',
  cardScreening: 'Screening & Prevention',
  recommendedScreening: 'Recommended Screening',
  commonExams: 'Common Exams',
  dailyPrevention: 'Daily Prevention',
  scienceSummary: 'Scientific Basis & References (For Clinicians)',
  scienceBasis: 'Scientific Basis',
  limitations: 'Limitations',
  references: 'References',
  paletteTitle: 'Quick Search',
  palettePlaceholder: 'Search cancers, exams, or habits…',
  paletteEmpty: 'No matches found. Try an everyday term or cancer name.',
  paletteGroupTerms: 'Cancers & Terms',
  paletteGroupActions: 'Quick Actions',
  paletteFooterHint: '↑↓ Select · ↵ Open · Esc Close',
  paletteOffline: 'Offline',
  actSample: 'Load Sample Report',
  actSampleMeta: 'Preview an example interpretation',
  actUpload: 'Upload Genetic Report',
  actSheet: 'Open Doctor Sheet',
  actSheetMeta: 'Prepare an A4 clinic checklist',
  actPrint: 'Print Doctor Sheet',
  actPrintMeta: 'A4 · Save as PDF',
  actGuide: 'Open How to Read Guide',
  actGuideMeta: '4 steps · 4 report terms · 3 reassuring facts',
  sheetTitle: 'Doctor Sheet',
  subjectSection: 'Patient Details (Optional)',
  fieldName: 'Name',
  fieldNamePlaceholder: 'e.g. Alex Chen',
  fieldSex: 'Sex',
  fieldSexUnset: 'Not specified',
  fieldSexFemale: 'Female',
  fieldSexMale: 'Male',
  fieldAge: 'Age',
  fieldAgePlaceholder: 'e.g. 45',
  fieldDate: 'Date',
  selectedCancersTitle: 'Selected Cancers',
  emptySelectedCancers: 'No items yet. Add one below.',
  addCancerPlaceholder: 'Add a cancer…',
  includeAppendixLabel: 'Include Technical Loci Appendix',
  btnPrintPdf: 'Print / Save as PDF',
  printHint: '1 A4 page by default; 2 pages with appendix. Navigation hides automatically when printing.',
  previewLabel: 'A4 Preview',
  docBrand: 'OncoLocus Public',
  docBrandSub: 'Generated locally · Zero data uploaded',
  docTitle: 'Personal Screening & Clinic Discussion Sheet',
  docIntro: 'Bring this checklist to your checkup or clinic visit to decide with your doctor which exams to prioritize.',
  sec01Title: 'Focus Cancers & Recommended Screening',
  sec01Empty: 'No cancers added yet. Return to the Screening Atlas or Report Guide to add topics you want to discuss.',
  sec02Title: 'Lifestyle Adjustments to Consider',
  sec02DefaultAdvice: 'Maintain regular sleep, a balanced diet, and physical activity; avoid smoking, limit alcohol, and keep up with age-appropriate checkups.',
  sec03Title: '3 Questions to Ask Your Doctor',
  sec03Q1: '1. Given my age, family history, and habits, which exam on this list should I prioritize first?',
  sec03Q2: '2. If a screening result is abnormal, what follow-up test or specialist referral is recommended?',
  sec03Q3: '3. What is the recommended frequency, preparation, and typical cost for these exams?',
  disclaimerTitle: 'Important Notice',
  disclaimerBody:
    'Generated locally by OncoLocus Public from public health references for education and clinic communication only. It is not a clinical diagnosis and does not replace a physician evaluation. Elevated genetic risk does not mean you will develop cancer; follow your doctor’s advice.',
  footerLeft: 'OncoLocus Public Edition · Personal Screening & Clinic Sheet',
  page1: 'Page 1',
  page2: 'Page 2',
  appendixHeader: 'OncoLocus Public · Technical Loci Appendix',
  appendixSub: 'For Clinicians / Researchers',
  appendixIntro:
    'This table lists only loci from your imported report for the cancers selected above. OR and P-values come from published population studies and cannot diagnose disease.',
  appendixEmpty:
    'No genetic report loci matched the selected cancers. Leave this appendix blank — it does not affect the screening checklist above.',
  appendixFooterLeft: 'Generated locally in your browser · Zero data uploaded',
  thCancer: 'Cancer',
  thLocus: 'Locus',
  thGene: 'Gene',
  thResult: 'Genotype',
  thRef: 'Ref',
  thOr: 'OR (95% CI)',
  thNote: 'Note',
  thPValue: 'P-value',
  thCitation: 'Citation',
  sexFemaleOnly: 'Women only',
  sexMaleOnly: 'Men only',
  scaleBelowAvg: 'Below avg',
  scaleAvg: 'Average',
  scaleAboveAvg: 'Above avg',
  proLociTitle: 'Technical loci data (for clinicians)',
  suggestedScreeningPrefix: 'Suggested screening: ',
  consultSpecialist: 'Consult a specialist',
  lociSummary: (total, increased, decreased) =>
    `${total} loc${total === 1 ? 'us' : 'i'}${increased > 0 ? ` · ${increased} elevated` : ''}${decreased > 0 ? ` · ${decreased} protective` : ''}`,
  viewRecordedLoci: (count) => `View ${count} recorded loci`,
  moreLociTotal: (count) => `${count} total`,
  relatedCancersHeading: (q) => `Cancers related to "${q}"`,
  resultDisclaimer: 'Higher genetic risk is not a diagnosis. Use these notes for screening and doctor discussions only.',
  glossaryPrefix: 'Terms: ',
  statLocalLoci: 'Matched loci',
  statInvolvedCancers: 'Cancers',
  statElevated: 'Elevated',
  statOutOfKb: 'Unmatched',
  statRelatedCancers: 'Related cancers',
  statRecordedLoci: 'Recorded loci',
  groupAttention: 'Pay Attention',
  groupOtherCancers: 'Other Related Cancers',
  summarySheetTitle: 'Compile Your Doctor Sheet',
  summarySheetProgress: (added, total) => `${added} / ${total} added — print or save as PDF.`,
  btnOpenSheetShort: 'Open Doctor Sheet',
  notFoundTitle: (q) => `No match for "${q}"`,
  notFoundHint: 'Try another everyday term or paste an rsID row from your report.',
  folioTagline: 'OncoLocus · Personal Screening Folio',
  statLocalLabel: 'Local',
  atlasCoverageLabel: 'Cancers',
  ariaScrollLeft: 'Scroll left',
  ariaScrollRight: 'Scroll right',
  atlasEyebrow: 'Personal Screening Atlas · Six Anatomical Systems',
  detailEyebrow: 'Screening Briefing',
  sheetEyebrow: 'A4 Checkup Briefing',
  headlineReportFound: (n) => `${n} focus area${n === 1 ? '' : 's'} found`,
  headlineReportNone: 'No elevated focus areas found in this report',
  headlineFocus: (label, n) => `${n} cancer${n === 1 ? '' : 's'} related to "${label}"`,
  headlineFiltered: (n) => `${n} cancer${n === 1 ? '' : 's'} matching your profile`,
  headlineDefault: (n) => `Screening guide for ${n} common cancers`,
  sublineReport: 'Elevated genetic risk does not mean you will develop cancer — discuss routine screening with your doctor.',
  sublineFocus: 'Review the core screening exams below and confirm with your doctor.',
  sublineFiltered: 'Start with the core screening exams below and confirm with your doctor.',
  sublineDefault: 'Use the profile filters on the left to narrow down relevant screening options.',
  reasonTrigger: (label) => `Related to ${label}`,
  reasonAge: (age) => `Suggested from age ${age}+`,
  reasonDefault: 'Discuss by symptoms or family history',
  statusMeta: (loci, cancers) => `${loci} loci · ${cancers}`,
  noTriggerAdvice: 'Follow routine age-appropriate checkups.',
  errNoLociFound: 'No loci covered by the local knowledge base were found in this file. Make sure it contains rsID rows.',
};

// Complete packs for the 7 non-Chinese locales (generated by scripts/i18n/merge-consumer-locales.mjs).

/** Full dictionary table — Record<LocaleCode, ConsumerUI> blocks silent English fallback at compile time. */
const CONSUMER_STRINGS: Record<LocaleCode, ConsumerUI> = {
  zh: ZH_UI,
  'zh-TW': ZH_TW_UI,
  en: EN_UI,
  ja: CONSUMER_PACKS.ja,
  ko: CONSUMER_PACKS.ko,
  es: CONSUMER_PACKS.es,
  fr: CONSUMER_PACKS.fr,
  de: CONSUMER_PACKS.de,
  ru: CONSUMER_PACKS.ru,
  pt: CONSUMER_PACKS.pt,
};

export function getConsumerUI(lang: LocaleCode): ConsumerUI {
  return CONSUMER_STRINGS[lang];
}

/** Six body-system captions in all 10 supported locales. */
const BODY_SYSTEM_LABELS: Record<LocaleCode, Record<BodySystem, string>> = {
  zh: { respiratory_head: '呼吸与头颈', digestive: '消化与泌尿', blood_immune: '血液与免疫', skin: '皮肤', female_only: '女性专属', male_only: '男性专属' },
  'zh-TW': { respiratory_head: '呼吸與頭頸', digestive: '消化與泌尿', blood_immune: '血液與免疫', skin: '皮膚', female_only: '女性專屬', male_only: '男性專屬' },
  en: { respiratory_head: 'Respiratory & Head/Neck', digestive: 'Digestive & Urinary', blood_immune: 'Blood & Immune', skin: 'Skin', female_only: 'Women’s Health', male_only: 'Men’s Health' },
  ja: { respiratory_head: '呼吸・頭頸部', digestive: '消化・泌尿器', blood_immune: '血液・免疫', skin: '皮膚', female_only: '女性特有', male_only: '男性特有' },
  ko: { respiratory_head: '호흡·두경부', digestive: '소화·비뇨', blood_immune: '혈액·면역', skin: '피부', female_only: '여성 전용', male_only: '남성 전용' },
  es: { respiratory_head: 'Respiratorio y cabeza/cuello', digestive: 'Digestivo y urinario', blood_immune: 'Sangre e inmunidad', skin: 'Piel', female_only: 'Salud femenina', male_only: 'Salud masculina' },
  fr: { respiratory_head: 'Respiratoire et tête/cou', digestive: 'Digestif et urinaire', blood_immune: 'Sang et immunité', skin: 'Peau', female_only: 'Santé des femmes', male_only: 'Santé des hommes' },
  de: { respiratory_head: 'Atmung & Kopf/Hals', digestive: 'Verdauung & Harnwege', blood_immune: 'Blut & Immunsystem', skin: 'Haut', female_only: 'Frauengesundheit', male_only: 'Männergesundheit' },
  ru: { respiratory_head: 'Дыхание и голова/шея', digestive: 'Пищеварение и мочевыделение', blood_immune: 'Кровь и иммунитет', skin: 'Кожа', female_only: 'Женское здоровье', male_only: 'Мужское здоровье' },
  pt: { respiratory_head: 'Respiratório e cabeça/pescoço', digestive: 'Digestivo e urinário', blood_immune: 'Sangue e imunidade', skin: 'Pele', female_only: 'Saúde da mulher', male_only: 'Saúde do homem' },
};

export function getBodySystemLabel(id: BodySystem, lang: LocaleCode): string {
  return BODY_SYSTEM_LABELS[lang][id];
}

/** Short chip labels for the 8 lifestyle triggers in all 10 supported locales. */
const TRIGGER_SHORT_LABELS: Record<LocaleCode, Record<LifestyleTrigger, string>> = {
  zh: { smoking: '抽烟', alcohol: '喝酒', diet_salt_oil: '高盐油炸', sun_uv: '日晒 / 多痣', family_history: '家族史', hpv_virus: 'HPV', hbv_liver: '乙肝 / 丙肝', general_checkup: '常规体检' },
  'zh-TW': { smoking: '抽菸', alcohol: '喝酒', diet_salt_oil: '高鹽油炸', sun_uv: '日曬 / 多痣', family_history: '家族史', hpv_virus: 'HPV', hbv_liver: 'B 肝 / C 肝', general_checkup: '常規健檢' },
  en: { smoking: 'Smoking', alcohol: 'Alcohol', diet_salt_oil: 'High-Salt / Fried', sun_uv: 'UV / Moles', family_history: 'Family History', hpv_virus: 'HPV', hbv_liver: 'HBV / HCV', general_checkup: 'Routine Checkup' },
  ja: { smoking: '喫煙', alcohol: '飲酒', diet_salt_oil: '塩分・揚げ物', sun_uv: '紫外線 / ほくろ', family_history: '家族歴', hpv_virus: 'HPV', hbv_liver: 'B型 / C型肝炎', general_checkup: '定期健診' },
  ko: { smoking: '흡연', alcohol: '음주', diet_salt_oil: '짠 음식·튀김', sun_uv: '자외선 / 점', family_history: '가족력', hpv_virus: 'HPV', hbv_liver: 'B형 / C형 간염', general_checkup: '정기 검진' },
  es: { smoking: 'Tabaco', alcohol: 'Alcohol', diet_salt_oil: 'Sal / Fritos', sun_uv: 'Sol / Lunares', family_history: 'Historia familiar', hpv_virus: 'VPH', hbv_liver: 'VHB / VHC', general_checkup: 'Chequeo rutinario' },
  fr: { smoking: 'Tabac', alcohol: 'Alcool', diet_salt_oil: 'Sel / Fritures', sun_uv: 'Soleil / Grains de beauté', family_history: 'Antécédents familiaux', hpv_virus: 'HPV', hbv_liver: 'VHB / VHC', general_checkup: 'Bilan de routine' },
  de: { smoking: 'Rauchen', alcohol: 'Alkohol', diet_salt_oil: 'Salz / Frittiertes', sun_uv: 'Sonne / Leberflecken', family_history: 'Familiengeschichte', hpv_virus: 'HPV', hbv_liver: 'Hepatitis B / C', general_checkup: 'Routine-Check' },
  ru: { smoking: 'Курение', alcohol: 'Алкоголь', diet_salt_oil: 'Солёное / жареное', sun_uv: 'Солнце / родинки', family_history: 'Семейная история', hpv_virus: 'ВПЧ', hbv_liver: 'Гепатит B / C', general_checkup: 'Плановый осмотр' },
  pt: { smoking: 'Tabagismo', alcohol: 'Álcool', diet_salt_oil: 'Sal / Frituras', sun_uv: 'Sol / Pintas', family_history: 'Histórico familiar', hpv_virus: 'HPV', hbv_liver: 'HBV / HCV', general_checkup: 'Check-up de rotina' },
};

export function getTriggerShortLabel(trigger: LifestyleTrigger, lang: LocaleCode): string {
  return TRIGGER_SHORT_LABELS[lang][trigger];
}
