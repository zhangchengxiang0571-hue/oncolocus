import type { ApplicableSex, RiskLevel } from '../types/knowledge';
import { APP_BRAND } from '../lib/brand';

export interface UIStrings {
  brandName: string;
  brandSubtitle: string;
  modeSearch: string;
  modeBatch: string;
  modeCatalog: string;
  langToggleLabel: string;
  offlineBadge: string;
  privacyFooter: string;
  homeTitle: string;
  homeSubtitle: string;
  searchPlaceholder: string;
  searchButton: string;
  clearSearch: string;
  quickExamplesLabel: string;
  homeStatsCancers: string;
  homeStatsLoci: string;
  homeStatsOffline: string;
  disclaimerLine: string;
  suggestionTypeRsid: string;
  suggestionTypeGene: string;
  suggestionTypeCancer: string;
  backToHome: string;
  applicableSexLabel: string;
  sexBoth: string;
  sexMale: string;
  sexFemale: string;
  geneLabel: string;
  referenceGenotypeLabel: string;
  sourceLocationLabel: string;
  reportPresenceLabel: string;
  associatedCancersCount: (n: number) => string;
  multiCancerNotice: (n: number) => string;
  recordedLociTitle: string;
  recordedLociSubtitle: string;
  associatedCancersTitle: string;
  lociCountLabel: (n: number) => string;
  clickRsidTip: string;
  expandAllSections: string;
  collapseToTabs: string;
  sections: {
    overview: string;
    etiology: string;
    symptoms: string;
    diagnosis: string;
    prevention: string;
    scientific_basis: string;
    references: string;
    limitations: string;
  };
  notFoundTitle: string;
  notFoundDesc: (q: string) => string;
  notFoundSuggestionsTitle: string;
  batchTitle: string;
  batchSubtitle: string;
  downloadTemplate: string;
  uploadPromptTitle: string;
  uploadPromptDesc: string;
  uploadButton: string;
  replaceFile: string;
  currentFileLabel: string;
  sheetSelectorTitle: string;
  sheetSelectorDesc: string;
  sheetRowsBadge: (rows: number, rsids: number) => string;
  subjectInfoTitle: string;
  subjectInfoSubtitle: string;
  subjectFields: {
    reportTitle: string;
    reportTitlePlaceholder: string;
    nameOrId: string;
    nameOrIdPlaceholder: string;
    sex: string;
    sexPlaceholder: string;
    age: string;
    agePlaceholder: string;
    sampleId: string;
    sampleIdPlaceholder: string;
    reportDate: string;
  };
  statsImportedRows: string;
  statsMatchedRsids: string;
  statsMatchedCancers: string;
  statsUnmatchedRsids: string;
  viewUnmatchedList: string;
  hideUnmatchedList: string;
  unmatchedEmptyNote: string;
  exportPdfButton: string;
  quickJumpTitle: string;
  noMatchedAlert: string;
  parseErrorPrefix: string;
  reportCoverKicker: string;
  reportDefaultTitle: string;
  reportCoverSubtitle: string;
  reportSubjectSectionTitle: string;
  reportSummaryMetricsTitle: string;
  reportGuideTitle: string;
  reportDetectionNotesTitle: string;
  reportLimitationsTitle: string;
  reportRiskLegendTitle: string;
  reportSummaryTableTitle: string;
  reportChapterPrefix: (idx: number) => string;
  reportMatchedLociTableTitle: string;
  reportColCancer: string;
  reportColSex: string;
  reportColMatchedCount: string;
  reportColRiskBreakdown: string;
  reportColGene: string;
  reportColRsid: string;
  reportColSampleResult: string;
  reportColRefResult: string;
  reportColRiskHint: string;
  reportColSource: string;
  riskIncreased: string;
  riskDecreased: string;
  riskNormal: string;
  riskUnannotated: string;
  reportFooterNote: string;
  /** Catalog / 病种总览 */
  catalogTitle: string;
  catalogSubtitle: string;
  catalogOpen: string;
  catalogSearchPlaceholder: string;
  catalogEmpty: string;
  catalogClose: string;
  catalogLociUnit: (n: number) => string;
  /** Search history */
  historyTitle: string;
  historyClear: string;
  /** Copy + toast */
  copiedToast: (text: string) => string;
  copyFailedToast: string;
  copyLabel: string;
  /** Keyboard hints */
  shortcutHint: (key: string) => string;
  /** Single-locus result page */
  exportCardPdf: string;
  relatedCancersSummary: (n: number) => string;
  refGenotypeByCancer: string;
  /** Excel batch */
  loadSampleData: string;
  sampleFileName: string;
  previewTitle: string;
  tocTitle: string;
  filterAll: string;
  filterIncreasedOnly: string;
  subjectInfoCollapse: string;
  subjectInfoExpand: string;
  subjectSexMale: string;
  subjectSexFemale: string;
  printHint: string;
  /** Multi-rsID batch paste lookup */
  multiRsidHint: string;
  multiRsidTitle: (matched: number, total: number) => string;
  multiRsidSendToReport: string;
  multiRsidMatchedSummary: (cancers: number) => string;
  multiRsidUnmatchedLabel: string;
  multiRsidSheetName: string;
  multiRsidFileName: (n: number) => string;
  /** Cleaned Excel export & TOC selection */
  exportMatchedExcel: string;
  tocSelectAll: string;
  tocSelectedCount: (selected: number, total: number) => string;
  tocNoneSelectedAlert: string;
  catalogAllFilter: string;
  catalogCountSummary: (cancers: number, loci: number) => string;
  /** Genomic Atlas Home & Bento */
  headerOfflinePill: string;
  homeTelemetry: (cancers: number, loci: number) => string;
  homeHeroPrefix: string;
  homeHeroAccent: string;
  homeHeroSuffix: string;
  homeUploadCta: string;
  homeDropActive: string;
  bentoPanelsKicker: string;
  bentoPanelsTitle: string;
  bentoPanelsViewAll: (n: number) => string;
  bentoLociShort: (n: number) => string;
  bentoPleiotropicKicker: string;
  bentoPleiotropicTitle: string;
  bentoPleiotropicSub: string;
  bentoBatchKicker: string;
  bentoBatchTitle: string;
  bentoBatchDesc: string;
  bentoStepMatch: string;
  bentoTrySample: string;
  bentoUploadTable: string;
  sectionEyebrow: (num: string) => string;
  /** Editorial Home Monograph links & colophon */
  homeColophonSpec: string;
  /** Locus Specimen Plate & Enriched Monograph Detail */
  specimenAlleleLabel: string;
  specimenTrackTitle: (n: number) => string;
  specimenTrackHint: string;
  panelLociSidebarTitle: string;
  abstractEyebrow: string;
  referencesCountLabel: (n: number) => string;
  itemsCountLabel: (n: number) => string;
  panelCoverageLabel: (m: number, f: number) => string;
  pleiotropicCountLabel: (n: number) => string;
  /** a11y */
  ariaPrimaryNav: string;
  ariaToggleLang: string;
  ariaCatalog: string;
  ariaClose: string;
  /** Phase 2: Workbench Shell (TopNav, Hero, CommandBar, CommandPalette) */
  navLocusSearch: string;
  navCancers25: string;
  navA4Report: string;
  navMethods: string;
  atlasPlateCaption: string;
  proofingPlateCaption: string;
  offlineReadyTooltip: string;
  openCommandPalette: string;
  heroMainTitle: string;
  heroMonoSubtitle: string;
  commandInputPlaceholder: string;
  searchCtaLabel: string;
  auxExcelDropTrigger: string;
  auxExcelDropActive: string;
  auxLocalKbLoaded: (loci: number) => string;
  backToHeroStage: string;
  cmdPlaceholder: string;
  cmdGroupActions: string;
  cmdGroupLoci: string;
  cmdGroupCancers: string;
  cmdActionToggleLang: string;
  cmdActionExportPdf: string;
  cmdActionLoadSample: string;
  cmdActionUploadExcel: string;
  cmdActionGoHero: string;
  cmdActionGoCatalog: string;
  cmdActionGoReport: string;
  cmdActionGoMethods: string;
  cmdEmpty: string;
  cmdFooterNav: string;
  cmdOfflineTag: string;
  addToReport: string;
  addedToReport: string;
  addedLocusToast: (rsid: string) => string;
  removedLocusToast: (rsid: string) => string;
  /** Phase 3: High-Density Workbench & Real-Time Locus Inspector */
  workbenchTitle: string;
  workbenchAllFilter: string;
  workbenchCoreToggle: string;
  workbenchAllLociToggle: (n: number) => string;
  workbenchColGeneRsid: string;
  workbenchColGenotype: string;
  workbenchColBand: string;
  workbenchColOr: string;
  workbenchColTier: string;
  workbenchKeyHint: string;
  workbenchEmptyFilter: string;
  inspectorChrRuler: string;
  inspectorRiskCurve: string;
  inspectorClinicalSummary: string;
  inspectorFullMonograph: string;
  inspectorTierHigh: string;
  inspectorTierCore: string;
  inspectorTierExt: string;
  inspectorBaseline: string;
  inspectorEffectRef: string;
  inspectorEffectPrior: string;
  addToA4ReportCta: string;
  /** DeepSeek Harness Hero & Window Showcase */
  heroKicker: string;
  heroLine1: string;
  heroLine2: string;
  heroLead: string;
  windowTitlePrefix: string;
  sidebarNewQuery: string;
  sidebarSectionPanels: string;
  traceSummary: (cancers: number, loci: number, activeLabel: string) => string;
  traceStep1: string;
  traceStep2: string;
  traceStep3: string;
  /** v2.0 Pure Light-First Minimalism keys */
  heroTitleBefore: string;
  heroTitleAccent: string;
  heroTitleAfter: string;
  podPlaceholder: string;
  podDropRelease: string;
  podUploadExcelTitle: string;
  drawerClose: string;
  drawerTitleChr: string;
  drawerTitleRisk: string;
  drawerTitleClinical: string;
  showAllLociBtn: (n: number) => string;
  showCoreLociBtn: string;
  batchTraceSummary: (cancers: number, matched: number, highRisk: number, elapsed: string) => string;
  batchTraceOpenStudio: string;
  batchTraceSteps: [string, string, string, string];
  proofingZoomFit: string;
  proofingZoom100: string;
  proofingZoomSpread: string;
  proofingMarginsToggle: string;
  proofingSectionCover: string;
  proofingSectionGuide: string;
  proofingSectionSummary: string;
  proofingSectionChapters: string;
  proofingSectionMethods: string;
  proofingModulesTitle: string;
  proofingExportIdle: string;
  proofingExportValidating: string;
  proofingExportGenerating: string;
  proofingExportDone: string;
  proofingPageCount: (current: number, total: number) => string;
  /** v2.1 Polish keys */
  dockPulseAdded: string;
  effectOrLabel: string;
  /** v2.2 Polish keys */
  dockSearchLabel: string;
  dockSearchTooltip: string;
  englishFallbackNotice: string;
  /** v2.3 DelayedTooltip keys */
  tooltipUploadExcel: string;
  tooltipLoadSample: string;
  tooltipMargins: string;
  /** v2.6 Full 9-locale completion keys */
  sourceLocationMain: string;
  sourceLocationAppendix: string;
  sourceLocationMixed: string;
  sampleSheetFull: string;
  sampleSheetOnly: string;
  sampleSheetNotes: string;
  /** v1.0.3 Polish keys */
  proofingExportExcel: string;
  proofingExportCsv: string;
  proofingExportCsvTooltip: string;
  reportColGeneLocus: string;
  reportColSampleShort: string;
  reportColRefShort: string;
  reportColGrch38Band: string;
  reportColGwasEvidence: string;
  /** v1.0.4 Full 10-locale completion keys */
  pastePanelSheetName: string;
  pastePanelTitle: string;
  pastePanelCount: (count: number, genoCount: number) => string;
  pastePanelIdleHint: string;
  pastePanelPlaceholder: string;
  pastePanelForwardCount: (n: number) => string;
  pastePanelPalindromicCount: (n: number) => string;
  pastePanelReverseCount: (n: number) => string;
  pastePanelSeparators: string;
  pastePanelClear: string;
  pastePanelSubmit: string;
  specRefBuildLabel: string;
  specCoverageLabel: string;
  specCoverageValue: (cancers: number, rsids: number) => string;
  specStrandQcLabel: string;
  specStrandQcValue: string;
  specOfflineDisclaimer: string;
  drawerVariantLabel: string;
  drawerAncestryLabel: string;
  drawerCitationLabel: string;
  drawerPendingCancerTitle: string;
  drawerPendingGlobalTitle: string;
  drawerPendingCancerBody: string;
  drawerPendingGlobalBody: string;
  reportCoverRefBuildLabel: string;
  reportQcSpecTitle: string;
  reportQcSpecCoord: (build: string) => string;
  reportQcSpecPalindromicNote: (n: number) => string;
  reportQcSpecReverseNote: (n: number) => string;
  reportQcSpecRigor: string;
  reportReverseStrandBadge: string;
  strandQcReverse: string;
  strandQcPalindromic: string;
  strandQcForward: string;
  /** v1.0.5 Locus Console full 10-locale keys */
  consoleMetaLoci: string;
  consoleMetaAssocs: string;
  consoleMetaCancers: string;
  consoleMetaRef: string;
  consoleFileTitle: string;
  consoleDropPrefix: string;
  consoleDropBrowse: string;
  consoleDropRelease: string;
  consoleDropSub: string;
  consoleFileReading: string;
  consoleFileExcelLoaded: string;
  consoleFileExtracted: (fmt: string, count: number) => string;
  consoleOpenA4Studio: (count: number) => string;
  consoleImportedPrefix: string;
  consoleEditorTitle: string;
  consoleEditorHint: string;
  consoleEditorSample: string;
  consoleEditorClear: string;
  consoleEditorAria: string;
  consoleEditorValidUnit: string;
  consoleEditorKeywordHint: string;
  consoleEditorInvalidHint: string;
  consoleEditorLookupBtn: string;
  consoleLeadSignal: string;
  consoleNoHits: string;
  consoleDataUnavailable: string;
  consoleKpiHitQuery: string;
  consoleKpiGenomeWide: string;
  consoleKpiLociUnit: string;
  consoleKpiInReport: string;
  consoleManhattanAria: string;
  consoleResultsTitle: string;
  consoleResultsCount: (matched: number, unindexed: number) => string;
  consoleCopyTsv: string;
  consolePrint: string;
  consoleColRsidTrait: string;
  consoleColGeneBand: string;
  consoleColPos: string;
  consoleColAlleles: string;
  consoleColReport: string;
  consoleCopyRsidTitle: string;
  consoleReportAdded: string;
  consoleReportAdd: string;
  consoleDetailCohort: string;
  consoleDetailCitation: string;
  consoleDetailRefGeno: string;
  consoleDetailFallbackNote: (count: number) => string;
  consoleDetailMonograph: string;
  consoleDetailRemoveA4: string;
  consoleDetailAddA4: string;
  consoleDetailCopyRsid: string;
  consoleUnindexedTitle: string;
  consoleUnindexedBody: string;
  consoleExpandAllRows: (total: number) => string;
  consoleCollapseRows: string;
  consoleLegendRisk: string;
  consoleLegendProtective: string;
  consoleLegendGw: string;
  consoleStatusReady: string;
  consoleStatusDone: (count: number) => string;
  consoleStatusCopied: string;
  consoleStatusLines: string;
  consoleStatusQuery: string;
  /** v1.0.6 Researcher Workbench controls */
  consoleTabEditor: string;
  consoleTabFile: string;
  consoleFilterTitle: string;
  consoleFilterSigAll: string;
  consoleFilterSigGw: string;
  consoleFilterDirAll: string;
  consoleFilterDirRisk: string;
  consoleFilterDirProt: string;
  consoleQuickFilterPlaceholder: string;
  consoleBatchAddVisible: (count: number) => string;
  consoleToggleManhattan: string;
  consoleColRsidGene: string;
  consoleColTraitAllele: string;
  consoleDetailPosition: string;
  consoleFilteredEmpty: string;
  consoleResetFilters: string;
}

export type BaseLanguage = 'zh' | 'en';

export const UI_TEXT: Record<BaseLanguage, UIStrings> = {
  zh: {
    brandName: APP_BRAND.zh,
    brandSubtitle: '肿瘤易感基因位点知识库',
    modeSearch: '位点检索',
    modeBatch: 'Excel 批量报告',
    modeCatalog: '全库目录',
    langToggleLabel: '中 / EN',
    offlineBadge: '纯本地离线运行',
    privacyFooter: '100% 本地离线运行 · 零数据上传',
    homeTitle: '肿瘤易感基因位点检索平台',
    homeSubtitle: '基于本地高美基因肿瘤易感风险数据库，即时检索 rsID、基因名与癌种完整解读',
    searchPlaceholder: '搜索 rsID、基因、癌种，或粘贴多个 rsID',
    searchButton: '检索位点',
    clearSearch: '清空',
    quickExamplesLabel: '示例：',
    homeStatsCancers: '25 种肿瘤病种',
    homeStatsLoci: '327 个独立 rsID 位点',
    homeStatsOffline: '100% 离线隐私保护',
    disclaimerLine: '免责声明：本平台所有内容均来自本地基因检测报告知识库，仅供科研与健康科普参考，不构成临床诊断。',
    suggestionTypeRsid: '位点',
    suggestionTypeGene: '基因',
    suggestionTypeCancer: '癌种',
    backToHome: '返回首页',
    applicableSexLabel: '适用性别',
    sexBoth: '男女共有',
    sexMale: '仅男性',
    sexFemale: '仅女性',
    geneLabel: '检测基因',
    referenceGenotypeLabel: '参考基因型',
    sourceLocationLabel: '来源位置',
    reportPresenceLabel: '报告收录范围',
    associatedCancersCount: (n: number) => `关联 ${n} 种癌种`,
    multiCancerNotice: (n: number) => `该位点在知识库中同时关联 ${n} 个癌种，点击下方标签可切换查看各癌种详情`,
    recordedLociTitle: '收录检测位点明细',
    recordedLociSubtitle: '点击任意 rsID 可跳转查看该位点跨癌种映射及完整报告解读',
    associatedCancersTitle: '关联肿瘤病种解读',
    lociCountLabel: (n: number) => `收录 ${n} 个位点`,
    clickRsidTip: '查看详情',
    expandAllSections: '展开全部模块',
    collapseToTabs: '标签页浏览',
    sections: {
      overview: '疾病简介',
      etiology: '病因',
      symptoms: '临床症状',
      diagnosis: '诊断',
      prevention: '预防',
      scientific_basis: '科学依据',
      references: '参考文献',
      limitations: '局限性',
    },
    notFoundTitle: '未检索到匹配结果',
    notFoundDesc: (q: string) => `本地基因知识库中暂未收录与 “${q}” 匹配的 rsID、基因名或肿瘤病种。`,
    notFoundSuggestionsTitle: '您可以尝试以下检索示例：',
    batchTitle: 'Excel 批量导入 & 报告生成器',
    batchSubtitle: '所有文件均在您的浏览器本地解析，绝不上传至任何云端或外部服务器',
    downloadTemplate: '下载标准 Excel 模板',
    uploadPromptTitle: '拖拽 Excel / CSV 文件至此，或点击选择文件',
    uploadPromptDesc: '支持 .xlsx / .xls / .csv；兼容多工作表汇总文件与仅含 rsID 的简化表格',
    uploadButton: '选择本地文件',
    replaceFile: '重新上传文件',
    currentFileLabel: '当前文件',
    sheetSelectorTitle: '选择要导入的工作表（Sheet）',
    sheetSelectorDesc: '已自动勾选包含有效 rsID 位点的工作表，您可根据需要手动勾选或取消',
    sheetRowsBadge: (rows: number, rsids: number) => `${rows} 行 · ${rsids} 个位点`,
    subjectInfoTitle: '受检者信息（选填，实时同步至报告封面）',
    subjectInfoSubtitle: '若暂不需要个人信息，可保持留空',
    subjectFields: {
      reportTitle: '报告标题',
      reportTitlePlaceholder: '肿瘤易感风险基因检测报告',
      nameOrId: '姓名 / 编号',
      nameOrIdPlaceholder: '例如：张先生 / S-001',
      sex: '性别',
      sexPlaceholder: '男 / 女',
      age: '年龄',
      agePlaceholder: '例如：45',
      sampleId: '样本编号',
      sampleIdPlaceholder: '例如：16000011721',
      reportDate: '报告日期',
    },
    statsImportedRows: '导入位点条目',
    statsMatchedRsids: '成功匹配独立 rsID',
    statsMatchedCancers: '涉及癌种数',
    statsUnmatchedRsids: '未在库中匹配',
    viewUnmatchedList: '查看未匹配清单',
    hideUnmatchedList: '收起未匹配清单',
    unmatchedEmptyNote: '所有导入的 rsID 均已在本地知识库中成功匹配。',
    exportPdfButton: '导出 / 打印 PDF 报告',
    quickJumpTitle: '快速定位癌种章节：',
    noMatchedAlert: '所选工作表中未匹配到知识库中的位点，请检查工作表勾选状态或 rsID 格式。',
    parseErrorPrefix: '文件解析失败：',
    reportCoverKicker: '本地精准基因组报告 · 纯本地离线生成',
    reportDefaultTitle: '肿瘤易感风险基因检测解读报告',
    reportCoverSubtitle: '基于高美基因肿瘤易感风险本地知识库组装生成',
    reportSubjectSectionTitle: '受检者基本信息',
    reportSummaryMetricsTitle: '本次检测位点匹配概览',
    reportGuideTitle: '阅读须知与检测局限性',
    reportDetectionNotesTitle: '检测说明',
    reportLimitationsTitle: '检测局限性声明',
    reportRiskLegendTitle: '位点风险提示说明',
    reportSummaryTableTitle: '涉及癌种与位点匹配汇总总表',
    reportChapterPrefix: (idx: number) => `第 ${String(idx).padStart(2, '0')} 章`,
    reportMatchedLociTableTitle: '命中检测位点明细表',
    reportColCancer: '肿瘤名称',
    reportColSex: '适用性别',
    reportColMatchedCount: '命中位点数',
    reportColRiskBreakdown: '风险提示分布',
    reportColGene: '检测基因',
    reportColRsid: '检测位点 (rsID)',
    reportColSampleResult: '样本检测结果',
    reportColRefResult: '参考结果',
    reportColRiskHint: '风险提示',
    reportColSource: '收录来源',
    riskIncreased: '↑ 风险升高',
    riskDecreased: '↓ 风险降低',
    riskNormal: '— 风险正常',
    riskUnannotated: '未标注',
    reportFooterNote: '本报告由 GenoSearch 本地离线引擎生成，仅作科研参考与健康科普，不构成临床医学诊断。',
    catalogTitle: '全库目录',
    catalogSubtitle: '按适用性别浏览全部 25 种肿瘤及其检测位点数量，点击任意病种或位点直达详情',
    catalogOpen: '全库目录',
    catalogSearchPlaceholder: '筛选癌种、rsID 或基因…',
    catalogEmpty: '没有符合的病种',
    catalogClose: '关闭',
    historyTitle: '最近搜索',
    historyClear: '清空历史',
    loadSampleData: '一键加载示例数据',
    sampleFileName: '示例数据（内置）',
    previewTitle: '报告预览',
    tocTitle: '大纲',
    filterAll: '全部匹配癌种',
    filterIncreasedOnly: '仅显示风险升高 ↑',
    subjectInfoCollapse: '收起受检者信息',
    subjectInfoExpand: '编辑受检者信息',
    subjectSexMale: '男',
    subjectSexFemale: '女',
    printHint: '在打印对话框中选择“另存为 PDF”，已按 A4 排版。',
    multiRsidHint: '支持逗号、空格或换行粘贴多个 rsID 批量速查',
    multiRsidTitle: (matched, total) => `批量速查：命中 ${matched} / ${total} 个独立 rsID`,
    multiRsidSendToReport: '一键转入报告预览',
    multiRsidMatchedSummary: (cancers) => `共关联 ${cancers} 种肿瘤病种，点击任意 rsID 查看单点详情或直接生成完整 A4 报告`,
    multiRsidUnmatchedLabel: '未收录于本地库',
    multiRsidSheetName: '批量粘贴速查',
    multiRsidFileName: (n) => `批量粘贴位点 (${n} 个 rsID)`,
    exportMatchedExcel: '导出清洗后匹配明细 (.xlsx)',
    tocSelectAll: '全选',
    tocSelectedCount: (selected, total) => `已选 ${selected}/${total}`,
    tocNoneSelectedAlert: '请在左侧目录至少勾选一个癌种，以显示 A4 报告预览并导出。',
    catalogAllFilter: '全部',
    catalogCountSummary: (cancers, loci) => `共 ${cancers} 种肿瘤 · ${loci} 个独立位点`,
    headerOfflinePill: '本地离线',
    homeTelemetry: (cancers, loci) =>
      `离线基因图谱 · ${cancers} 种肿瘤病种 · ${loci} 个收录位点 · 中英双语`,
    homeHeroPrefix: '肿瘤易感',
    homeHeroAccent: '基因位点',
    homeHeroSuffix: '图谱',
    homeColophonSpec: '25 种肿瘤病种 · 327 个独立 rsID · 100% 本地离线零上传',
    homeUploadCta: '上传 Excel 生成报告',
    homeDropActive: '松开即可导入表格并生成报告',
    bentoPanelsKicker: '肿瘤病种面板',
    bentoPanelsTitle: '高频收录肿瘤图谱',
    bentoPanelsViewAll: (n) => `查看全部 ${n} 种癌种`,
    bentoLociShort: (n) => `${n} 位点`,
    bentoPleiotropicKicker: '多效性热点位点',
    bentoPleiotropicTitle: '多癌种交叉热点位点',
    bentoPleiotropicSub: '同时关联 ≥2 种肿瘤的高频位点',
    bentoBatchKicker: '临床批量报告工作台',
    bentoBatchTitle: 'Excel 批量报告生成',
    bentoBatchDesc: '浏览器本地解析多工作表位点数据，自动匹配知识库并排版为出版级 A4 PDF 报告。',
    bentoStepMatch: '本地匹配',
    bentoTrySample: '一键体验示例报告',
    bentoUploadTable: '上传表格',
    sectionEyebrow: (num) => `第 ${num} 节`,
    specimenAlleleLabel: '参考等位基因型',
    specimenTrackTitle: (n) => `本癌种位点图谱 (${n})`,
    specimenTrackHint: '点击圆点切换同癌种位点',
    panelLociSidebarTitle: '同癌种位点',
    abstractEyebrow: '疾病概览 · CLINICAL ABSTRACT',
    referencesCountLabel: (n) => `${n} 篇文献`,
    itemsCountLabel: (n) => `${n} 项要点`,
    panelCoverageLabel: (m, f) => `男 ${m} / 女 ${f} 位点`,
    pleiotropicCountLabel: (n) => `${n} 个跨癌种位点`,
    ariaPrimaryNav: '主导航',
    ariaToggleLang: '切换语言',
    ariaCatalog: '打开病种总览',
    ariaClose: '关闭',
    copyLabel: '复制',
    copyFailedToast: '复制失败，请手动选择文本',
    copiedToast: (text) => `已复制 ${text}`,
    catalogLociUnit: (n) => `${n} 个位点`,
    shortcutHint: (key) => `按 ${key} 快速搜索`,
    exportCardPdf: '导出当前卡片为 PDF',
    relatedCancersSummary: (n) => `该位点关联 ${n} 个癌种，参考基因型可能因癌种而异：`,
    refGenotypeByCancer: '参考基因型（按癌种）',
    navLocusSearch: '位点检索',
    navCancers25: '25 癌种',
    navA4Report: 'A4 报告',
    navMethods: '质控与方法学',
    atlasPlateCaption: 'GRCh38 · 25 癌种肿瘤面板目录',
    proofingPlateCaption: 'GRCh38 · A4 210×297 mm · 临床校样台',
    offlineReadyTooltip: '纯本地离线引擎已就绪 · 零外网请求',
    openCommandPalette: '打开命令面板',
    heroMainTitle: '肿瘤易感基因位点检索',
    heroMonoSubtitle: '25 Cancer Panels · Local Offline Genomics Engine',
    commandInputPlaceholder: '输入 rsID（支持逗号/换行多条）、基因名或癌种…',
    searchCtaLabel: '检索',
    auxExcelDropTrigger: '拖入或选择 Excel 批量匹配',
    auxExcelDropActive: '松开以导入 Excel 批量匹配',
    auxLocalKbLoaded: (loci: number) => `已加载本地库 · ${loci} 位点`,
    backToHeroStage: '返回极简首屏',
    cmdPlaceholder: '输入 rsID、基因、25 癌种或执行操作…',
    cmdGroupActions: '快捷指令',
    cmdGroupLoci: '匹配位点与基因',
    cmdGroupCancers: '25 肿瘤易感面板',
    cmdActionToggleLang: '切换界面语言',
    cmdActionExportPdf: '导出 A4 临床报告 PDF',
    cmdActionLoadSample: '载入内置示例位点数据',
    cmdActionUploadExcel: '选择 Excel / CSV 批量匹配',
    cmdActionGoHero: '回到首屏极简检索态',
    cmdActionGoCatalog: '浏览全部 25 癌种目录',
    cmdActionGoReport: '打开 A4 临床报告校样视图',
    cmdActionGoMethods: '打开质控与方法学工作台',
    cmdEmpty: '未找到匹配的位点、基因、癌种或指令',
    cmdFooterNav: '↑↓ 导航 · ↵ 执行 · Esc 关闭',
    cmdOfflineTag: '本地离线',
    addToReport: '加入 A4 报告',
    addedToReport: '已加入报告',
    addedLocusToast: (rsid: string) => `已收录 ${rsid} 至 A4 报告`,
    removedLocusToast: (rsid: string) => `已从 A4 报告移除 ${rsid}`,
    workbenchTitle: '肿瘤易感位点实时工作台',
    workbenchAllFilter: '全部癌种',
    workbenchCoreToggle: '核心 10 位点',
    workbenchAllLociToggle: (n: number) => `全部 ${n} 位点`,
    workbenchColGeneRsid: '基因 / rsID',
    workbenchColGenotype: '参考基因型',
    workbenchColBand: '染色体区段',
    workbenchColOr: '效应 OR',
    workbenchColTier: '关联癌种',
    workbenchKeyHint: '↑↓ 切换位点 · Enter 加入报告',
    workbenchEmptyFilter: '当前筛选条件下暂无匹配位点',
    inspectorChrRuler: '染色体区段定位标尺',
    inspectorRiskCurve: '群体相对风险分布图谱',
    inspectorClinicalSummary: '结构化临床摘要',
    inspectorFullMonograph: '查看完整临床专著',
    inspectorTierHigh: '多效高关注',
    inspectorTierCore: '核心主表',
    inspectorTierExt: '扩展收录',
    inspectorBaseline: '人群基线 1.0×',
    inspectorEffectRef: 'GWAS 文献效应',
    inspectorEffectPrior: '面板先验分布',
    addToA4ReportCta: '加入 A4 临床报告',
    heroKicker: '纯本地离线 · 25 癌种面板',
    heroLine1: '肿瘤易感基因位点检索',
    heroLine2: '精准定位，本地即刻解读。',
    heroLead: '支持 rsID、基因名、25 癌种面板实时检索与 Excel 批量比对，数据全程留存本地，一键生成 A4 临床报告。',
    windowTitlePrefix: `${APP_BRAND.zh} 工作台`,
    sidebarNewQuery: '导入 Excel 批量比对',
    sidebarSectionPanels: '25 肿瘤面板',
    traceSummary: (cancers: number, loci: number, activeLabel: string) =>
      `已本地检索 ${activeLabel} · 覆盖 ${cancers} 癌种 · ${loci} 位点 · 0.02s`,
    traceStep1: '加载本地离线肿瘤易感基因知识库 (knowledge_zh / en.json)',
    traceStep2: '完成 rsID 标准化与 25 癌种多效性位点交叉映射',
    traceStep3: '同步 GRCh38 染色体区段标尺与群体相对风险分布曲线',
    heroTitleBefore: '肿瘤易感',
    heroTitleAccent: '基因位点',
    heroTitleAfter: '检索',
    podPlaceholder: '检索 rsID、基因名、癌种，或拖入 Excel…',
    podDropRelease: '松手立即解析 Excel 并比对 25 癌种库',
    podUploadExcelTitle: '导入 Excel / CSV 批量匹配',
    drawerClose: '关闭检查器',
    drawerTitleChr: '染色体区段定位',
    drawerTitleRisk: '群体相对风险分布',
    drawerTitleClinical: '临床解读摘要',
    showAllLociBtn: (n: number) => `展开全部 ${n} 位点`,
    showCoreLociBtn: '仅看核心 10 位点',
    batchTraceSummary: (cancers: number, matched: number, highRisk: number, elapsed: string) =>
      `已比对 ${cancers} 癌种库 · 匹配 ${matched} 位点 · ${highRisk} 项高风险 · ${elapsed}`,
    batchTraceOpenStudio: '前往 A4 校样台',
    batchTraceSteps: [
      '解析工作表表头与样本基因型列',
      '执行 rsID 标准化与去重清洗',
      '交叉映射 25 肿瘤易感基因本地库',
      '汇总风险分层并同步 A4 临床报告',
    ],
    proofingZoomFit: '适应宽度',
    proofingZoom100: '100%',
    proofingZoomSpread: '75%',
    proofingMarginsToggle: '页边距',
    proofingSectionCover: '封面与受检者信息',
    proofingSectionGuide: '阅读须知与局限性',
    proofingSectionSummary: '癌种与位点汇总表',
    proofingSectionChapters: '逐癌种解读章节',
    proofingSectionMethods: '方法学与质控附录',
    proofingModulesTitle: '报告版块显隐',
    proofingExportIdle: '导出 A4 PDF',
    proofingExportValidating: '排版校验…',
    proofingExportGenerating: '生成 PDF…',
    proofingExportDone: '已导出',
    proofingPageCount: (current: number, total: number) =>
      `${String(current).padStart(2, '0')} / ${String(total).padStart(2, '0')}`,
    dockPulseAdded: '+1 已收录',
    effectOrLabel: '效应量 OR',
    dockSearchLabel: '搜索',
    dockSearchTooltip: '快捷搜索 (⌘K)',
    englishFallbackNotice: '',
    tooltipUploadExcel: '上传本地 Excel (.xlsx/.csv) 样本文件进行批量位点匹配',
    tooltipLoadSample: '一键加载内置演示样本，快速预览 A4 临床报告排版效果',
    tooltipMargins: '切换 A4 纸张安全页边距参考线',
    sourceLocationMain: '正文主表',
    sourceLocationAppendix: '附录位点表',
    sourceLocationMixed: '男性：正文主表 / 女性：附录位点表',
    sampleSheetFull: '示例 · 完整位点表',
    sampleSheetOnly: '示例 · 仅 rsID',
    sampleSheetNotes: '说明',
    proofingExportExcel: '导出 Excel',
    proofingExportCsv: '导出 CSV',
    proofingExportCsvTooltip: '导出明细 CSV（适用于 R / Python 下游分析）',
    reportColGeneLocus: '基因 / 位点',
    reportColSampleShort: '样本基因型',
    reportColRefShort: '参考型',
    reportColGrch38Band: 'GRCh38 定位',
    reportColGwasEvidence: 'GWAS 证据与溯源',
    pastePanelSheetName: '粘贴位点',
    pastePanelTitle: '直接粘贴位点 / 基因型',
    pastePanelCount: (count, genoCount) =>
      `已识别 ${count} 个位点${genoCount > 0 ? ` · ${genoCount} 个基因型` : ''}`,
    pastePanelIdleHint: '支持单列 rsID 或带基因型',
    pastePanelPlaceholder:
      'rs4488809  CC  ↑\nrs2274223  AG\nrs10936599\n（支持直接从 Excel、终端或文献复制粘贴）',
    pastePanelForwardCount: (n) => `✓ ${n} 个符合正链 (+)`,
    pastePanelPalindromicCount: (n) => `⚠ ${n} 个回文 A/T·C/G 需复核链向`,
    pastePanelReverseCount: (n) => `✕ ${n} 个疑似反义链 (-) 互补碱基`,
    pastePanelSeparators: '空格 / Tab / 逗号 / 换行分隔',
    pastePanelClear: '清空',
    pastePanelSubmit: '解析并生成报告',
    specRefBuildLabel: '参考基因组坐标系',
    specCoverageLabel: '本地面板覆盖',
    specCoverageValue: (cancers, rsids) => `${cancers} 个癌种面板 · ${rsids} 个位点`,
    specStrandQcLabel: '链向与回文质控',
    specStrandQcValue: 'A/T · C/G 自动标记',
    specOfflineDisclaimer:
      '批量匹配按基因型字符与正链（+）参考库直接比对，不自动执行正负链翻转；导入与粘贴数据全程留存本地内存，零外网请求。',
    drawerVariantLabel: '变异等位基因（正链 +）',
    drawerAncestryLabel: '研究人群',
    drawerCitationLabel: '原始文献',
    drawerPendingCancerTitle: '当前癌种特异性 GWAS 效应量待补充',
    drawerPendingGlobalTitle: 'GWAS 细胞遗传学定位与效应量待注释',
    drawerPendingCancerBody:
      '已核验 GRCh38 染色体定位，但当前所选癌种的经同行评议效应等位基因、OR、95% CI 与 PMID 尚未接入本地；为保证科研严谨性，系统不跨癌种复用或估算 OR。',
    drawerPendingGlobalBody:
      '该位点已收录于检测面板知识库，但本地尚未接入其 GRCh38 精确染色体区段与经同行评议的 GWAS OR 效应量；为保证科研严谨性，系统不展示估算值。',
    reportCoverRefBuildLabel: '参考基因组与链向',
    reportQcSpecTitle: '生信坐标系、链向质控与 GWAS 证据标注规范',
    reportQcSpecCoord: (build) =>
      `参考坐标系：${build}（正链 +）。批量导入比对按基因型字符精确匹配，不执行自动正负链翻转；若样本包含回文位点（A/T、C/G），需由研究者复核测序链向。`,
    reportQcSpecPalindromicNote: (n) => `（本次检出 ${n} 个回文位点，已在明细表标注）`,
    reportQcSpecReverseNote: (n) => `（另检出 ${n} 个疑似反义链 (-) 基因型，请核对测序链向）`,
    reportQcSpecRigor:
      '科研严谨性原则：明细表仅展示经核验的 GRCh38 染色体区段与对应癌种经同行评议的 GWAS 统计量（REF>ALT、OR、95% CI、P 值、研究人群与 PMID/DOI）；未核验项统一以 “—” 留空，不展示算法估算值，也不跨癌种复用 OR。',
    reportReverseStrandBadge: '反链?',
    strandQcReverse: '疑似反义链 (-) — 请核对链向',
    strandQcPalindromic: '回文 A/T·C/G — 请复核链向',
    strandQcForward: '正链 (+) 匹配',
    consoleMetaLoci: '索引条目',
    consoleMetaAssocs: '关联记录',
    consoleMetaCancers: '覆盖癌种',
    consoleMetaRef: '参考基因组',
    consoleFileTitle: '从文件导入',
    consoleDropPrefix: '将文件拖到这里，或',
    consoleDropBrowse: '浏览本地文件',
    consoleDropRelease: '松开以导入',
    consoleDropSub: '自动识别格式并抽取 rsID 至右侧，或生成 A4 临床报告',
    consoleFileReading: '正在读取…',
    consoleFileExcelLoaded: '识别为 Excel 工作簿 · 已载入 A4 校样队列',
    consoleFileExtracted: (fmt, count) => `识别为 ${fmt} · 抽取 ${count.toLocaleString()} 个 rsID`,
    consoleOpenA4Studio: (count) => `打开 A4 校样 (${count})`,
    consoleImportedPrefix: '已导入',
    consoleEditorTitle: '粘贴 rsID 或检索基因 / 癌种',
    consoleEditorHint: '每行一个，或逗号 / 空格分隔',
    consoleEditorSample: '示例',
    consoleEditorClear: '清空',
    consoleEditorAria: 'rsID 列表或检索词',
    consoleEditorValidUnit: '个有效 rsID',
    consoleEditorKeywordHint: '行按关键词检索',
    consoleEditorInvalidHint: '行非 rsID 格式',
    consoleEditorLookupBtn: '检索',
    consoleLeadSignal: '最强关联信号',
    consoleNoHits: '没有命中的位点',
    consoleDataUnavailable: '数据缺失',
    consoleKpiHitQuery: '命中 / 查询',
    consoleKpiGenomeWide: '全基因组显著',
    consoleKpiLociUnit: '个位点',
    consoleKpiInReport: '已加入报告',
    consoleManhattanAria: '查询位点在基因组上的分布',
    consoleResultsTitle: '关联结果',
    consoleResultsCount: (matched, unindexed) => `${matched} 条关联 · ${unindexed} 未收录`,
    consoleCopyTsv: '复制为 TSV',
    consolePrint: '打印',
    consoleColRsidTrait: 'rsID · 表型',
    consoleColGeneBand: '基因 · 区带',
    consoleColPos: '位置 GRCh38',
    consoleColAlleles: '参考 › 效应',
    consoleColReport: '报告',
    consoleCopyRsidTitle: '点击复制 rsID',
    consoleReportAdded: '已选',
    consoleReportAdd: '+ 报告',
    consoleDetailCohort: '研究队列',
    consoleDetailCitation: '文献来源',
    consoleDetailRefGeno: '参考基因型',
    consoleDetailFallbackNote: (count) =>
      `收录于 ${count} 项肿瘤易感关联记录，点击下方按钮可查看完整专著解读。`,
    consoleDetailMonograph: '完整专著详情',
    consoleDetailRemoveA4: '移出 A4 报告',
    consoleDetailAddA4: '加入 A4 报告',
    consoleDetailCopyRsid: '复制 rsID',
    consoleUnindexedTitle: '未在本地索引中找到',
    consoleUnindexedBody: '该位点暂无已收录的肿瘤易感关联。可检查是否为合并后的旧 rsID。',
    consoleExpandAllRows: (total) => `展开全部 ${total} 条关联`,
    consoleCollapseRows: '收起至前 25 条',
    consoleLegendRisk: '效应等位提高风险（OR > 1）',
    consoleLegendProtective: '效应等位为保护性（OR < 1）',
    consoleLegendGw: '全基因组显著线 −log₁₀P = 7.3',
    consoleStatusReady: '就绪',
    consoleStatusDone: (count) => `完成 · ${count} 个位点`,
    consoleStatusCopied: '已复制',
    consoleStatusLines: '行',
    consoleStatusQuery: '检索',
    consoleTabEditor: '粘贴 / 检索',
    consoleTabFile: '导入文件',
    consoleFilterTitle: '信号筛选',
    consoleFilterSigAll: '全部 P 值',
    consoleFilterSigGw: 'P < 5×10⁻⁸',
    consoleFilterDirAll: '全部效应',
    consoleFilterDirRisk: '风险 OR>1',
    consoleFilterDirProt: '保护 OR<1',
    consoleQuickFilterPlaceholder: '筛选 rsID / 基因…',
    consoleBatchAddVisible: (count) => `全部加入报告 (${count})`,
    consoleToggleManhattan: '基因组分布图',
    consoleColRsidGene: 'rsID · 基因 / 区带',
    consoleColTraitAllele: '癌种表型 · 等位基因',
    consoleDetailPosition: '染色体定位 (GRCh38)',
    consoleFilteredEmpty: '当前筛选条件下无匹配位点',
    consoleResetFilters: '重置筛选',
  },
  en: {
    brandName: APP_BRAND.en,
    brandSubtitle: 'Local Cancer Genomics Knowledge Base',
    modeSearch: 'Locus Search',
    modeBatch: 'Excel Batch Report',
    modeCatalog: 'Catalog',
    langToggleLabel: '中 / EN',
    offlineBadge: '100% Local & Offline',
    privacyFooter: '100% Local Offline · Zero Data Upload',
    homeTitle: 'Cancer Susceptibility Locus Search',
    homeSubtitle: 'Query local cancer genomics knowledge base instantly by rsID, gene symbol, or cancer type — with zero network or cloud dependency',
    searchPlaceholder: 'Search rsID, gene, cancer, or paste multiple rsIDs',
    searchButton: 'Search',
    clearSearch: 'Clear',
    quickExamplesLabel: 'Try:',
    homeStatsCancers: '25 Cancer Types',
    homeStatsLoci: '327 Unique rsIDs',
    homeStatsOffline: '100% Offline Privacy',
    disclaimerLine: 'Disclaimer: All results originate strictly from the local genetic report knowledge base for research reference only and do not constitute clinical diagnosis.',
    suggestionTypeRsid: 'rsID',
    suggestionTypeGene: 'Gene',
    suggestionTypeCancer: 'Cancer',
    backToHome: 'Back to Home',
    applicableSexLabel: 'Applicable Sex',
    sexBoth: 'Both Sexes',
    sexMale: 'Male Only',
    sexFemale: 'Female Only',
    geneLabel: 'Gene',
    referenceGenotypeLabel: 'Reference Genotype',
    sourceLocationLabel: 'Report Source',
    reportPresenceLabel: 'Report Coverage',
    associatedCancersCount: (n: number) => `${n} Associated ${n === 1 ? 'Cancer' : 'Cancers'}`,
    multiCancerNotice: (n: number) => `This locus maps to ${n} cancer types in the local knowledge base. Switch tabs below to inspect each cancer.`,
    recordedLociTitle: 'Curated Detection Loci',
    recordedLociSubtitle: 'Click any rsID to view cross-cancer mappings and full clinical interpretation',
    associatedCancersTitle: 'Associated Cancer Interpretations',
    lociCountLabel: (n: number) => `${n} ${n === 1 ? 'locus' : 'loci'}`,
    clickRsidTip: 'View details',
    expandAllSections: 'Expand All',
    collapseToTabs: 'Tab View',
    sections: {
      overview: 'Overview',
      etiology: 'Etiology',
      symptoms: 'Clinical Symptoms',
      diagnosis: 'Diagnosis',
      prevention: 'Prevention',
      scientific_basis: 'Scientific Basis',
      references: 'References',
      limitations: 'Limitations',
    },
    notFoundTitle: 'No Matching Entry Found',
    notFoundDesc: (q: string) => `No rsID, gene symbol, or cancer type matching "${q}" was found in the local knowledge base.`,
    notFoundSuggestionsTitle: 'Try one of these examples:',
    batchTitle: 'Excel Batch Import & Report Generator',
    batchSubtitle: 'All spreadsheets are parsed locally in your browser — zero data leaves your device',
    downloadTemplate: 'Download Standard Excel Template',
    uploadPromptTitle: 'Drag & drop an Excel / CSV file here, or click to browse',
    uploadPromptDesc: 'Supports .xlsx / .xls / .csv; compatible with multi-sheet summary workbooks and minimal rsID-only tables',
    uploadButton: 'Choose Local File',
    replaceFile: 'Upload Another File',
    currentFileLabel: 'Active File',
    sheetSelectorTitle: 'Select Worksheets (Sheets) to Import',
    sheetSelectorDesc: 'Sheets containing valid rsID loci are auto-selected; toggle checkboxes to customize',
    sheetRowsBadge: (rows: number, rsids: number) => `${rows} rows · ${rsids} loci`,
    subjectInfoTitle: 'Subject Information (Optional, synced live to report cover)',
    subjectInfoSubtitle: 'Leave blank if anonymized output is preferred',
    subjectFields: {
      reportTitle: 'Report Title',
      reportTitlePlaceholder: 'Cancer Susceptibility Genetic Report',
      nameOrId: 'Name / ID',
      nameOrIdPlaceholder: 'e.g. Subject S-001',
      sex: 'Sex',
      sexPlaceholder: 'Male / Female',
      age: 'Age',
      agePlaceholder: 'e.g. 45',
      sampleId: 'Sample ID',
      sampleIdPlaceholder: 'e.g. 16000011721',
      reportDate: 'Report Date',
    },
    statsImportedRows: 'Imported Locus Rows',
    statsMatchedRsids: 'Matched Unique rsIDs',
    statsMatchedCancers: 'Cancers Covered',
    statsUnmatchedRsids: 'Unmatched rsIDs',
    viewUnmatchedList: 'Show unmatched list',
    hideUnmatchedList: 'Hide unmatched list',
    unmatchedEmptyNote: 'All imported rsIDs matched entries in the local knowledge base.',
    exportPdfButton: 'Export / Print PDF Report',
    quickJumpTitle: 'Jump to cancer section:',
    noMatchedAlert: 'No matching loci were found in the selected sheets. Please check your sheet selection or rsID formatting.',
    parseErrorPrefix: 'Failed to parse file: ',
    reportCoverKicker: 'LOCAL PRECISION GENOMICS REPORT · 100% OFFLINE',
    reportDefaultTitle: 'Cancer Susceptibility Genetic Risk Report',
    reportCoverSubtitle: 'Assembled locally from the verified cancer susceptibility knowledge base',
    reportSubjectSectionTitle: 'Subject Information',
    reportSummaryMetricsTitle: 'Locus Matching Summary',
    reportGuideTitle: 'Reading Guide & Detection Limitations',
    reportDetectionNotesTitle: 'Testing Notes',
    reportLimitationsTitle: 'Detection Limitations',
    reportRiskLegendTitle: 'Risk Indicator Legend',
    reportSummaryTableTitle: 'Summary of Matched Cancers & Loci',
    reportChapterPrefix: (idx: number) => `Chapter ${String(idx).padStart(2, '0')}`,
    reportMatchedLociTableTitle: 'Matched Loci Detail Table',
    reportColCancer: 'Cancer Type',
    reportColSex: 'Applicable Sex',
    reportColMatchedCount: 'Matched Loci',
    reportColRiskBreakdown: 'Risk Distribution',
    reportColGene: 'Gene',
    reportColRsid: 'Locus (rsID)',
    reportColSampleResult: 'Sample Genotype',
    reportColRefResult: 'Reference',
    reportColRiskHint: 'Risk Indicator',
    reportColSource: 'Source',
    riskIncreased: '↑ Elevated',
    riskDecreased: '↓ Reduced',
    riskNormal: '— Normal',
    riskUnannotated: 'Unannotated',
    reportFooterNote: 'Generated locally by GenoSearch offline engine for research reference only; not a clinical medical diagnosis.',
    catalogTitle: 'Catalog',
    catalogSubtitle: 'Browse all 25 cancer types by applicable sex with their locus counts; click any cancer or locus to open its details',
    catalogOpen: 'Catalog',
    catalogSearchPlaceholder: 'Filter by cancer, rsID, or gene…',
    catalogEmpty: 'No matching cancer types',
    catalogClose: 'Close',
    historyTitle: 'Recent searches',
    historyClear: 'Clear history',
    loadSampleData: 'Load sample data',
    sampleFileName: 'Sample data (built-in)',
    previewTitle: 'Report Preview',
    tocTitle: 'Contents',
    filterAll: 'All cancers',
    filterIncreasedOnly: 'Elevated ↑ only',
    subjectInfoCollapse: 'Hide subject info',
    subjectInfoExpand: 'Edit subject info',
    subjectSexMale: 'Male',
    subjectSexFemale: 'Female',
    printHint: 'In the print dialog choose \'Save as PDF\' — the layout is already A4.',
    multiRsidHint: 'Paste multiple rsIDs separated by commas, spaces, or newlines for batch lookup',
    multiRsidTitle: (matched, total) => `Batch Lookup: Matched ${matched} / ${total} unique rsIDs`,
    multiRsidSendToReport: 'Send to Report Preview',
    multiRsidMatchedSummary: (cancers) => `Mapped to ${cancers} cancer ${cancers === 1 ? 'type' : 'types'}. Click any rsID for details or generate a full A4 report.`,
    multiRsidUnmatchedLabel: 'Not in local KB',
    multiRsidSheetName: 'Pasted rsIDs',
    multiRsidFileName: (n) => `Pasted Loci (${n} rsIDs)`,
    exportMatchedExcel: 'Export Matched Details (.xlsx)',
    tocSelectAll: 'All',
    tocSelectedCount: (selected, total) => `${selected}/${total} selected`,
    tocNoneSelectedAlert: 'Check at least one cancer in the sidebar outline to preview and export the report.',
    catalogAllFilter: 'All',
    catalogCountSummary: (cancers, loci) => `${cancers} cancers · ${loci} unique loci`,
    headerOfflinePill: 'Local · Offline',
    homeTelemetry: (cancers, loci) =>
      `OFFLINE GENOMIC ATLAS · ${cancers} CANCER PANELS · ${loci} CURATED LOCI · ZH/EN`,
    homeHeroPrefix: 'Cancer ',
    homeHeroAccent: 'Susceptibility',
    homeHeroSuffix: ' Locus Atlas',
    homeUploadCta: 'Upload Excel for PDF Report',
    homeDropActive: 'Drop spreadsheet to generate report',
    bentoPanelsKicker: 'CURATED ONCOLOGY PANELS',
    bentoPanelsTitle: 'Curated Oncology Panels',
    bentoPanelsViewAll: (n) => `View all ${n} panels`,
    bentoLociShort: (n) => `${n} loci`,
    bentoPleiotropicKicker: 'PLEIOTROPIC HOTSPOTS',
    bentoPleiotropicTitle: 'Pleiotropic Loci',
    bentoPleiotropicSub: 'Shared loci mapped across ≥2 cancer panels',
    bentoBatchKicker: 'CLINICAL REPORT WORKBENCH',
    bentoBatchTitle: 'Batch Clinical Report',
    bentoBatchDesc: 'Parse multi-sheet spreadsheets locally and compile a publication-grade A4 PDF report.',
    bentoStepMatch: 'Local Match',
    bentoTrySample: 'Try Sample Report',
    bentoUploadTable: 'Upload Excel',
    sectionEyebrow: (num) => `SECTION ${num}`,
    homeColophonSpec: '25 Oncology Panels · 327 Unique rsIDs · 100% Local & Offline',
    specimenAlleleLabel: 'Reference Allele Pair',
    specimenTrackTitle: (n) => `Panel Locus Track (${n})`,
    specimenTrackHint: 'Click any locus to inspect',
    panelLociSidebarTitle: 'Panel Loci',
    abstractEyebrow: 'CLINICAL ABSTRACT',
    referencesCountLabel: (n) => `${n} refs`,
    itemsCountLabel: (n) => `${n} items`,
    panelCoverageLabel: (m, f) => `M ${m} / F ${f} loci`,
    pleiotropicCountLabel: (n) => `${n} multi-cancer`,
    ariaPrimaryNav: 'Primary navigation',
    ariaToggleLang: 'Toggle language',
    ariaCatalog: 'Open catalog',
    ariaClose: 'Close',
    copyLabel: 'Copy',
    copyFailedToast: 'Copy failed — please select the text manually',
    copiedToast: (text) => `Copied ${text}`,
    catalogLociUnit: (n) => `${n} ${n === 1 ? 'locus' : 'loci'}`,
    shortcutHint: (key) => `Press ${key} to search`,
    exportCardPdf: 'Export this card as PDF',
    relatedCancersSummary: (n) => `This locus maps to ${n} cancers; the reference genotype can differ by cancer:`,
    refGenotypeByCancer: 'Reference genotype (by cancer)',
    navLocusSearch: 'Locus Search',
    navCancers25: '25 Cancers',
    navA4Report: 'A4 Report',
    navMethods: 'QC & Methods',
    atlasPlateCaption: 'GRCh38 · Oncology Panel Directory',
    proofingPlateCaption: 'GRCh38 · A4 210×297 mm · Clinical Proofing Desk',
    offlineReadyTooltip: '100% Local Offline Engine Ready · Zero Network Calls',
    openCommandPalette: 'Open Command Palette',
    heroMainTitle: 'Cancer Susceptibility Locus Search',
    heroMonoSubtitle: '25 Cancer Panels · Local Offline Genomics Engine',
    commandInputPlaceholder: 'Search rsID (comma/newline batch), gene symbol, or cancer…',
    searchCtaLabel: 'Search',
    auxExcelDropTrigger: 'Drop or select Excel for batch match',
    auxExcelDropActive: 'Release to match Excel workbook',
    auxLocalKbLoaded: (loci: number) => `Local KB Ready · ${loci} Loci`,
    backToHeroStage: 'Back to minimal search',
    cmdPlaceholder: 'Type an rsID, gene, cancer panel, or command…',
    cmdGroupActions: 'Quick Actions',
    cmdGroupLoci: 'Matched Loci & Genes',
    cmdGroupCancers: '25 Cancer Panels',
    cmdActionToggleLang: 'Switch Language',
    cmdActionExportPdf: 'Export A4 Clinical Report PDF',
    cmdActionLoadSample: 'Load Built-in Sample Dataset',
    cmdActionUploadExcel: 'Upload Excel / CSV for Batch Match',
    cmdActionGoHero: 'Reset to Hero Minimalist Search',
    cmdActionGoCatalog: 'Browse All 25 Cancer Panels',
    cmdActionGoReport: 'Open A4 Clinical Report View',
    cmdActionGoMethods: 'Open QC & Methods Workbench',
    cmdEmpty: 'No matching locus, gene, cancer panel, or command',
    cmdFooterNav: '↑↓ Navigate · ↵ Select · Esc Close',
    cmdOfflineTag: 'LOCAL OFFLINE',
    addToReport: 'Add to A4 Report',
    addedToReport: 'In A4 Report',
    addedLocusToast: (rsid: string) => `Added ${rsid} to A4 Report`,
    removedLocusToast: (rsid: string) => `Removed ${rsid} from A4 Report`,
    workbenchTitle: 'Live Susceptibility Locus Workbench',
    workbenchAllFilter: 'All Panels',
    workbenchCoreToggle: 'Core 10',
    workbenchAllLociToggle: (n: number) => `All ${n} Loci`,
    workbenchColGeneRsid: 'Gene / rsID',
    workbenchColGenotype: 'Ref Genotype',
    workbenchColBand: 'Cytogenetic Band',
    workbenchColOr: 'Effect OR',
    workbenchColTier: 'Cancer / Tier',
    workbenchKeyHint: '↑↓ Navigate · Enter Add to Report',
    workbenchEmptyFilter: 'No loci match the current filter',
    inspectorChrRuler: 'Chromosome Ideogram Locator',
    inspectorRiskCurve: 'Population Relative Risk Curve',
    inspectorClinicalSummary: 'Clinical Interpretation Summary',
    inspectorFullMonograph: 'Open Full Clinical Monograph',
    inspectorTierHigh: 'High · Pleiotropic',
    inspectorTierCore: 'Core Panel',
    inspectorTierExt: 'Extended',
    inspectorBaseline: 'Population Baseline 1.0×',
    inspectorEffectRef: 'GWAS Reference',
    inspectorEffectPrior: 'Panel Prior Curve',
    addToA4ReportCta: 'Add to A4 Clinical Report',
    heroKicker: 'LOCAL OFFLINE · 25 PANELS',
    heroLine1: `${APP_BRAND.en} Genomics`,
    heroLine2: 'Ready to search. 100% offline.',
    heroLead: 'Instant local lookup across 25 cancer panels and 327 curated rsID loci, with offline Excel batch matching and A4 clinical PDF reports.',
    windowTitlePrefix: `${APP_BRAND.en} Workbench`,
    sidebarNewQuery: 'Import Excel Batch',
    sidebarSectionPanels: '25 Cancer Panels',
    traceSummary: (cancers: number, loci: number, activeLabel: string) =>
      `Indexed ${activeLabel} · ${cancers} panels · ${loci} loci locally · 0.02s`,
    traceStep1: 'Loaded local offline genomics knowledge base (knowledge_zh / en.json)',
    traceStep2: 'Normalized rsID tokens and cross-mapped pleiotropic loci across 25 panels',
    traceStep3: 'Synchronized GRCh38 chromosome ideogram and population relative risk curve',
    heroTitleBefore: 'Cancer Susceptibility ',
    heroTitleAccent: 'Locus',
    heroTitleAfter: ' Search',
    podPlaceholder: 'Search rsID, gene, cancer, or drop Excel…',
    podDropRelease: 'Release to parse Excel against 25 panels',
    podUploadExcelTitle: 'Import Excel / CSV for batch match',
    drawerClose: 'Close inspector',
    drawerTitleChr: 'Chromosome Ideogram Locator',
    drawerTitleRisk: 'Population Risk Distribution',
    drawerTitleClinical: 'Clinical Interpretation',
    showAllLociBtn: (n: number) => `Show all ${n} loci`,
    showCoreLociBtn: 'Core 10 loci',
    batchTraceSummary: (cancers: number, matched: number, highRisk: number, elapsed: string) =>
      `Matched ${cancers} panels · ${matched} loci · ${highRisk} elevated · ${elapsed}`,
    batchTraceOpenStudio: 'Open A4 Studio',
    dockPulseAdded: '+1 Added',
    effectOrLabel: 'Effect OR',
    dockSearchLabel: 'Search',
    dockSearchTooltip: 'Quick Search (⌘K)',
    englishFallbackNotice: '',
    tooltipUploadExcel: 'Upload local Excel (.xlsx/.csv) file for batch locus matching',
    tooltipLoadSample: 'Load built-in demo sample to preview A4 report layout',
    tooltipMargins: 'Toggle A4 print margin guides',
    sourceLocationMain: 'Main Report Table',
    sourceLocationAppendix: 'Appendix Locus List',
    sourceLocationMixed: 'Male: Main Report Table / Female: Appendix Locus List',
    sampleSheetFull: 'Sample · Full',
    sampleSheetOnly: 'Sample · rsID only',
    sampleSheetNotes: 'Notes',
    batchTraceSteps: [
      'Parsed workbook headers and sample genotype columns',
      'Normalized and deduplicated rsID tokens',
      'Cross-mapped against 25 local cancer susceptibility panels',
      'Stratified risk levels and synced A4 clinical report',
    ],
    proofingZoomFit: 'Fit',
    proofingZoom100: '100%',
    proofingZoomSpread: '75%',
    proofingMarginsToggle: 'Margins',
    proofingSectionCover: 'Cover & Subject Info',
    proofingSectionGuide: 'Reading Guide & Limitations',
    proofingSectionSummary: 'Cancer Summary Table',
    proofingSectionChapters: 'Per-Cancer Chapters',
    proofingSectionMethods: 'Methods & QC Appendix',
    proofingModulesTitle: 'Report Modules',
    proofingExportIdle: 'Export A4 PDF',
    proofingExportValidating: 'Validating…',
    proofingExportGenerating: 'Generating PDF…',
    proofingExportDone: 'Exported',
    proofingPageCount: (current: number, total: number) =>
      `${String(current).padStart(2, '0')} / ${String(total).padStart(2, '0')}`,
    proofingExportExcel: 'Export Excel',
    proofingExportCsv: 'Export CSV',
    proofingExportCsvTooltip: 'Export matched CSV (for R / Python downstream analysis)',
    reportColGeneLocus: 'Gene / Locus',
    reportColSampleShort: 'Sample',
    reportColRefShort: 'Ref',
    reportColGrch38Band: 'GRCh38 Band',
    reportColGwasEvidence: 'GWAS Evidence & Citation',
    pastePanelSheetName: 'Pasted Loci',
    pastePanelTitle: 'Paste rsIDs & Genotypes',
    pastePanelCount: (count, genoCount) =>
      `${count} rsIDs${genoCount > 0 ? ` · ${genoCount} genotypes` : ''}`,
    pastePanelIdleHint: 'rsID list or rsID + genotype',
    pastePanelPlaceholder:
      'rs4488809  CC  ↑\nrs2274223  AG\nrs10936599\n(Paste directly from Excel, terminal, or publications)',
    pastePanelForwardCount: (n) => `✓ ${n} forward (+) matched`,
    pastePanelPalindromicCount: (n) => `⚠ ${n} palindromic A/T·C/G`,
    pastePanelReverseCount: (n) => `✕ ${n} suspected reverse (-) strand`,
    pastePanelSeparators: 'Space, Tab, comma, or newline',
    pastePanelClear: 'Clear',
    pastePanelSubmit: 'Generate Report',
    specRefBuildLabel: 'Reference Build',
    specCoverageLabel: 'Local Coverage',
    specCoverageValue: (cancers, rsids) => `${cancers} Panels · ${rsids} rsIDs`,
    specStrandQcLabel: 'Strand & Palindrome QC',
    specStrandQcValue: 'A/T · C/G Auto-Flagged',
    specOfflineDisclaimer:
      'Batch matching compares genotype strings directly against the forward (+) strand without automatic strand flipping. All imported and pasted data stay strictly in local memory.',
    drawerVariantLabel: 'Variant (REF > ALT · +)',
    drawerAncestryLabel: 'Study Ancestry',
    drawerCitationLabel: 'Primary Citation',
    drawerPendingCancerTitle: 'Cancer-Specific GWAS Effect Size Pending',
    drawerPendingGlobalTitle: 'GWAS Cytogenetic & Effect Size Annotation Pending',
    drawerPendingCancerBody:
      'GRCh38 cytogenetic position is verified, while cancer-specific peer-reviewed EA/NEA, OR, 95% CI, and PMID are not yet bundled locally. Cross-cancer reuse or estimated ORs are omitted for scientific rigor.',
    drawerPendingGlobalBody:
      'This locus is curated in the panel knowledge base, but verified GRCh38 cytogenetic band and peer-reviewed GWAS OR are not yet bundled locally. Unverified estimates are omitted for scientific rigor.',
    reportCoverRefBuildLabel: 'Reference Build & Strand',
    reportQcSpecTitle: 'Genomic Build, Strand-Alignment QC & GWAS Evidence Policy',
    reportQcSpecCoord: (build) =>
      `Coordinate system: ${build} (forward + strand). Batch matching compares genotype strings directly without automatic +/- strand flipping; palindromic SNPs (A/T, C/G) require manual strand verification.`,
    reportQcSpecPalindromicNote: (n) => ` (${n} palindromic SNP(s) flagged below)`,
    reportQcSpecReverseNote: (n) => ` (${n} suspected reverse-strand (-) genotype(s) flagged)`,
    reportQcSpecRigor:
      'Scientific rigor policy: Detail tables display only verified GRCh38 cytogenetic bands and cancer-specific peer-reviewed GWAS statistics (REF>ALT, OR, 95% CI, P-value, ancestry, and PMID/DOI); unverified fields remain “—” with zero estimation or cross-cancer OR reuse.',
    reportReverseStrandBadge: '(-)?',
    strandQcReverse: 'Suspected Reverse Strand (-) — Verify Orientation',
    strandQcPalindromic: 'Palindromic A/T·C/G — Verify Strand',
    strandQcForward: 'Forward (+) Matched',
    consoleMetaLoci: 'Indexed loci',
    consoleMetaAssocs: 'Associations',
    consoleMetaCancers: 'Cancers',
    consoleMetaRef: 'Reference',
    consoleFileTitle: 'Import from file',
    consoleDropPrefix: 'Drop genotype file here, or',
    consoleDropBrowse: 'browse local',
    consoleDropRelease: 'Release to import',
    consoleDropSub: 'Auto-detects format & extracts rsIDs, or opens A4 clinical proofing',
    consoleFileReading: 'Reading…',
    consoleFileExcelLoaded: 'Excel workbook · loaded into A4 proofing',
    consoleFileExtracted: (fmt, count) => `${fmt} · extracted ${count.toLocaleString()} rsIDs`,
    consoleOpenA4Studio: (count) => `Open A4 Studio (${count})`,
    consoleImportedPrefix: 'Imported',
    consoleEditorTitle: 'Paste rsIDs or query gene / cancer',
    consoleEditorHint: 'One per line, or comma / space',
    consoleEditorSample: 'sample',
    consoleEditorClear: 'clear',
    consoleEditorAria: 'rsID list or query',
    consoleEditorValidUnit: 'valid rsIDs',
    consoleEditorKeywordHint: 'keyword query',
    consoleEditorInvalidHint: 'non-rsID lines',
    consoleEditorLookupBtn: 'Lookup',
    consoleLeadSignal: 'Lead signal',
    consoleNoHits: 'No matching loci',
    consoleDataUnavailable: 'Data unavailable',
    consoleKpiHitQuery: 'Hit / Query',
    consoleKpiGenomeWide: 'Genome-wide sig.',
    consoleKpiLociUnit: 'loci',
    consoleKpiInReport: 'In A4 report',
    consoleManhattanAria: 'Genomic distribution of queried loci',
    consoleResultsTitle: 'Association results',
    consoleResultsCount: (matched, unindexed) => `${matched} matched · ${unindexed} unindexed`,
    consoleCopyTsv: 'Copy TSV',
    consolePrint: 'Print',
    consoleColRsidTrait: 'rsID · Trait',
    consoleColGeneBand: 'Gene · Band',
    consoleColPos: 'Position GRCh38',
    consoleColAlleles: 'Ref › Effect',
    consoleColReport: 'Report',
    consoleCopyRsidTitle: 'Copy rsID',
    consoleReportAdded: 'Added',
    consoleReportAdd: '+ Report',
    consoleDetailCohort: 'Cohort',
    consoleDetailCitation: 'Citation',
    consoleDetailRefGeno: 'Reference',
    consoleDetailFallbackNote: (count) =>
      `Indexed across ${count} cancer susceptibility association(s). Open full monograph for details.`,
    consoleDetailMonograph: 'Full monograph',
    consoleDetailRemoveA4: 'Remove from A4',
    consoleDetailAddA4: 'Add to A4 report',
    consoleDetailCopyRsid: 'Copy rsID',
    consoleUnindexedTitle: 'Not in local index',
    consoleUnindexedBody: 'No indexed cancer susceptibility association found for this rsID.',
    consoleExpandAllRows: (total) => `Show all ${total} associations`,
    consoleCollapseRows: 'Show top 25',
    consoleLegendRisk: 'Risk-increasing allele (OR > 1)',
    consoleLegendProtective: 'Protective allele (OR < 1)',
    consoleLegendGw: 'Genome-wide significance −log₁₀P = 7.3',
    consoleStatusReady: 'Ready',
    consoleStatusDone: (count) => `Done · ${count} loci`,
    consoleStatusCopied: 'Copied',
    consoleStatusLines: 'Ln',
    consoleStatusQuery: 'Query',
    consoleTabEditor: 'Paste / Query',
    consoleTabFile: 'Import file',
    consoleFilterTitle: 'Signal filters',
    consoleFilterSigAll: 'All P-values',
    consoleFilterSigGw: 'P < 5×10⁻⁸',
    consoleFilterDirAll: 'All effects',
    consoleFilterDirRisk: 'Risk OR>1',
    consoleFilterDirProt: 'Prot. OR<1',
    consoleQuickFilterPlaceholder: 'Filter rsID / gene…',
    consoleBatchAddVisible: (count) => `Add all to report (${count})`,
    consoleToggleManhattan: 'Genome strip',
    consoleColRsidGene: 'rsID · Gene / Band',
    consoleColTraitAllele: 'Trait · Alleles',
    consoleDetailPosition: 'Position (GRCh38)',
    consoleFilteredEmpty: 'No loci match the current filters',
    consoleResetFilters: 'Reset filters',
  },
};

export function formatSexLabel(sex: ApplicableSex, ui: UIStrings): string {
  if (sex === 'male') return ui.sexMale;
  if (sex === 'female') return ui.sexFemale;
  return ui.sexBoth;
}

export function formatRiskLabel(level: RiskLevel, ui: UIStrings): string {
  switch (level) {
    case 'increased':
      return ui.riskIncreased;
    case 'decreased':
      return ui.riskDecreased;
    case 'normal':
      return ui.riskNormal;
    default:
      return ui.riskUnannotated;
  }
}

export function formatSourceLocation(raw: string, ui: UIStrings): string {
  const s = raw.trim();
  if (s === '正文主表' || s === 'Main Report Table') return ui.sourceLocationMain;
  if (s === '附录列表' || s === 'Appendix Locus List') return ui.sourceLocationAppendix;
  if (
    s === '男性:正文主表 / 女性:附录列表' ||
    s === 'Male: Main Report Table / Female: Appendix Locus List'
  ) {
    return ui.sourceLocationMixed;
  }
  return raw;
}
