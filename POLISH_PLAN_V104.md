# OncoLocus（位点图谱）v1.0.4 全站质检修复与科研数据补全计划

> **执行目标**：彻底修复全站排查发现的 4 大类问题——（1）A4 明细表表头碰撞与移动端列错位；（2）9 种语言（含日/韩/法/德/西/葡/俄）缺失 84 个字典键及 43 处硬编码中英文判断；（3）补全内置肺癌示例 3 个核心位点（`rs753955`、`rs17728461`、`rs36600`）的同行评议 GWAS 证据，并修复封面“年龄”输入框缺失、页码写死与 `12q12.2` 笔误；（4）整理未提交代码、升级至 `v1.0.4` 并同步到 GitHub 仓库。
>
> **严守红线**：
> - 保持 100% 纯本地离线运行，零外部网络请求。
> - 严禁编造任何未经 PubMed/PMC 核验的 OR、95% CI、P 值或染色体区段。
> - 保留 `package.json`、`electron-builder.yml`、`.github/workflows/release.yml` 中的 `--publish never` / `publish: null` 配置，不要修改 `siri-ai-v4.conf`、`siri-ai-v5.conf`、`女性.txt`、`男性.txt`、`raw_data/`。

---

## 一、修复 A4 明细表表头挤压碰撞 & 主位点列表移动端列错位

### 1.1 A4 报告《命中检测位点明细表》列宽重平衡（`src/components/ReportDocument.tsx`）
- **现状问题**：当前 `<colgroup>` 为 `22% / 17% / 16% / 12% / 33%`，第 4 列 `GRCH38 BAND` 仅 `12%` 且表头加了 `whitespace-nowrap`，在英文或较长外语表头下直接向右溢出，与第 5 列 `GWAS EVIDENCE & CITATION` 紧贴粘连。
- **修复方案**：
  1. 将 5 列 `<colgroup>` 比例调整为：`21% / 17% / 14% / 15% / 33%`（总计 `100%`），并统一各列水平内边距为 `px-3 py-2.5`（首列 `pl-4 pr-2.5`，末列 `pl-3 pr-4`）。
  2. 移除 `<thead>` 中 `<th>` 的强制 `whitespace-nowrap`（或改为 `leading-snug` 允许极长外语表头优雅折行），彻底杜绝任何语言下的表头重叠。
  3. 确认第 4 列区段和 `REF>ALT (+)` 保持 `font-mono` 单行不截断，第 5 列 `OR`、`95% CI`、`P`、人群与文献编号层次清晰、行距舒展。

### 1.2 主位点列表窄屏/移动端网格对齐（`src/components/LocusDataTable.tsx`）
- **现状问题**：表头和每一行均写死了 4 列网格 `grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)_minmax(0,0.5fr)_minmax(0,1.65fr)]`，但第 2 列（GRCh38 染色体区段）使用了 `hidden sm:block`，导致 `< 640px` 视口下只有 3 个子元素填入 4 列网格，OR 值与癌种整体左移错位。
- **修复方案**：
  - 将表头与数据行的网格类改为响应式：
    `grid-cols-[minmax(0,1.35fr)_minmax(0,0.55fr)_minmax(0,1.35fr)] sm:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)_minmax(0,0.5fr)_minmax(0,1.65fr)]`
  - 验证在 `375px` 移动端和 `1280px` 桌面端表头与单元格均严格垂直对齐。

---

## 二、全面补齐 9 种语言国际化（i18n），彻底消除中英/日英混杂

### 2.1 补全 `src/i18n/localeDicts.ts` 中 7 种外语缺失的字典键
- **现状问题**：`ja`、`ko`、`fr`、`de`、`es`、`pt`、`ru` 各自缺失 84 个 `UIStrings` 键，导致日文等模式下出现 `GENE / LOCUS`、`SAMPLE / REF`、`GRCH38 BAND`、`GWAS EVIDENCE & CITATION`、`导出` 按钮等直接回退英文。
- **修复方案**：
  1. 优先为 7 种语言完整补齐所有**当前页面实际渲染到的 UI 键**，包括但不限于：
     - A4 明细表表头：`reportColGeneLocus`、`reportColSampleShort`、`reportColRefShort`、`reportColGrch38Band`、`reportColGwasEvidence`
     - A4 导出与校样台：`proofingExportExcel`、`proofingExportCsv`、`proofingExportCsvTooltip`、`proofingZoom100`、`proofingPageCount`、`brandName`、`brandSubtitle`
     - 详情抽屉与主列表：`effectOrLabel`、`inspectorChrRuler`、`inspectorRiskCurve`、`inspectorClinicalSummary`
  2. 为此前硬编码在组件内的字符串新增统一的 `UIStrings` 键（在 `src/i18n/ui.ts`、`src/i18n/uiZhTw.ts`、`src/i18n/localeDicts.ts` 同步补全全部 9 种语言）：
     - **A4 空状态直贴面板（`A4ProofingStudio.tsx` 17 处）**：面板标题、识别计数、占位提示、正链/回文/反链质控反馈、分隔符提示、清空按钮、解析并生成报告按钮、底部 3 项技术规格条（参考基因组坐标系、本地面板覆盖、链向与回文质控）及免责说明。
     - **详情抽屉 GWAS 字段（`LocusInspectorDrawer.tsx` 7 处）**：`变异等位基因（正链 +）`、`研究人群`、`原始文献`、以及无 GWAS 数据时的“待补充/待注释”说明文案。
     - **A4 报告生信质控说明与封面字段（`ReportDocument.tsx` 7 处）**：封面“参考基因组与链向”标签、导读页“生信坐标系、链向质控与 GWAS 证据标注规范”整块文案、以及明细表“反链?”提示。

### 2.2 补全人群标签与 P 值、导出列的多语言映射
- **`src/utils/locusMetrics.ts`**：
  - 将 `ANCESTRY_LOCALE_MAP` 从仅支持 `zh` / `zh-TW` 扩展为支持 `ja`、`ko`、`fr`、`de`、`es`、`pt`、`ru`（例如日文：`East Asian (Chinese)` → `東アジア人（中国コホート）`，`East Asian (Meta-analysis)` → `東アジア人（メタ解析）`），并在 `formatPValue` 中为 `GWAS-sig` 补充多语言翻译。
- **`src/utils/excel.ts`**：
  - `buildSampleSheets()` 的示例工作表名统一使用 `ui.sampleSheetFull` / `ui.sampleSheetOnly` / `ui.sampleSheetNotes`，不再仅判断 `kb?.lang === 'zh'`。
  - `formatStrandQcLabel()` 改为接收 `ui` 或 `lang`，使导出的 Excel/CSV 中 `Strand_QC` 列值跟随当前界面语言（或在英文/科研模式下保持规范英文，中文模式下清晰可读）。

---

## 三、补全肺癌核心位点 GWAS 文献证据 & 修复表单与数据细节

### 3.1 补全 3 个内置肺癌示例位点的同行评议 GWAS 证据（`src/utils/locusMetrics.ts`）
以下 3 条数据均严格核验自 2011 年 *Nature Genetics* 中国汉族人群肺癌 GWAS 原文（Hu Z. et al., *Nat Genet* 2011;43:792–796, **PMID: 21725308**，联合样本量 8,644 例肺癌 / 9,486 例对照；交叉核验自 *npj Precision Oncology* 2019, PMC6499836 Table 1）：

1. **`rs753955`**（`13q12.12`，`MIPEP-TNFRSF19`，`lung_cancer`）：
   - `nonEffectAllele: 'A'`，`effectAllele: 'G'`
   - `effectOr: 1.18`
   - `ci95: '1.13–1.24'`
   - `pValue: '1.50 × 10⁻¹²'`
   - `ancestry: 'East Asian (Chinese)'`
   - `citation: 'PMID: 21725308'`
   - `scopeNote: 'Han Chinese GWAS (8,644 cases / 9,486 controls; MIPEP-TNFRSF19)'`

2. **`rs17728461`**（`22q12.2`，`MTMR3-HORMAD2-LIF`，`lung_cancer`）：
   - `nonEffectAllele: 'C'`，`effectAllele: 'G'`（回文 C/G 位点）
   - `effectOr: 1.20`
   - `ci95: '1.14–1.27'`
   - `pValue: '1.10 × 10⁻¹¹'`
   - `ancestry: 'East Asian (Chinese)'`
   - `citation: 'PMID: 21725308'`
   - `scopeNote: 'Han Chinese GWAS (8,644 cases / 9,486 controls; HORMAD2-LIF, palindromic C>G)'`

3. **`rs36600`**（`22q12.2`，`MTMR3-HORMAD2-LIF`，`lung_cancer`）：
   - `nonEffectAllele: 'C'`，`effectAllele: 'T'`（GRCh38 正链 `C>T`，部分综述按反义链记作 `A`）
   - `effectOr: 1.29`
   - `ci95: '1.20–1.38'`
   - `pValue: '6.20 × 10⁻¹³'`
   - `ancestry: 'East Asian (Chinese)'`
   - `citation: 'PMID: 21725308'`
   - `scopeNote: 'Han Chinese GWAS (8,644 cases / 9,486 controls; GRCh38 + strand C>T)'`

> 补全后，打开示例数据中的肺癌章节，`TP63 (rs4488809)`、`MIPEP (rs753955)`、`Intergenic (rs17728461)`、`MTMR3 (rs36600)` 4 行将全部拥有完整的 GRCh38 区段、`REF>ALT`、OR、95% CI、P 值、人群与可点击 PubMed 文献溯源。

### 3.2 修复肺癌专论中的染色体区段笔误（`12q12.2` → `22q12.2`）
- **现状问题**：`src/i18n/monographs/` 下的 8 个多语言专论文件（`zhTw.ts`、`ja.ts`、`ko.ts`、`fr.ts`、`de.ts`、`es.ts`、`pt.ts`、`ru.ts`）中，肺癌 `scientific_basis` 把 `rs17728461`、`rs36600` 所在的 `22q12.2` 误写成了 `12q12.2`。
- **修复方案**：
  - 将 `src/i18n/monographs/*.ts` 中的 `12q12.2` 更正为 `22q12.2`。
  - 如不改动原始 `knowledge_zh.json` / `knowledge_en.json`，可在 `ReportDocument.tsx` 和 `CancerKnowledgeCard.tsx` 读取 `scientific_basis` 时对 `12q12.2` 做一次安全的渲染层修正（或仅替换 `lung_cancer.scientific_basis` 中的该单处笔误）。

### 3.3 修复 A4 校样台表单与阅读指示器缺陷（`src/components/A4ProofingStudio.tsx`）
1. **补齐“年龄”输入框**：在左侧受检者信息表单的性别/日期区域旁新增 `subjectInfo.age` 输入框（使用 `ui.subjectFields.agePlaceholder`），确保 A4 封面的“年龄”字段可正常填写与导出。
2. **动态更新当前页码**：使用 `IntersectionObserver` 监听右侧预览容器内的章节节点（`#proofing-sec-cover`、`#proofing-sec-guide`、`#proofing-sec-summary`、`#report-cancer-*`），滚动预览时实时更新右上角 `ui.proofingPageCount(currentPage, totalPagesEstimate)`，不再写死为 `01 / 15`。
3. **优化“双页”按钮语义**：若暂不做真正 CSS 双列分页，将第 3 个缩放档位调整为清晰准确的 `75%` 概览缩放（或真正实现大屏下的双列预览），避免“双页”与实际视觉不符。

---

## 四、工程卫生与构建清理

1. **检查并清理未使用的 v1 旧组件**：确认 `src/components/Header.tsx`、`SearchBar.tsx`、`SearchHome.tsx`、`CatalogModal.tsx` 确实无任何引用后移除，保持代码库精简。
2. **检查未提交文件**：确认当前工作区已有的 `src/utils/references.ts`、`src/components/CancerKnowledgeCard.tsx`、`src/components/ReportDocument.tsx` 与本次 v1.0.4 改动兼容且无冲突。
3. **验证构建与类型检查**：
   - 运行 `npx tsc --noEmit` 必须零报错。
   - 运行 `npm run build` 必须成功完成。
   - 启动预览服务器，依次切换 **简体中文 (`zh`)**、**繁體中文 (`zh-TW`)**、**日本語 (`ja`)**、**English (`en`)** 检查：
     - 主位点列表桌面端与 375px 移动端列对齐
     - 详情抽屉点击 `rs753955` / `rs17728461` / `rs36600` 的 GWAS 数据与 PubMed 链接
     - A4 校样台空状态（无英文混杂）、年龄输入、滚动页码更新、肺癌明细表表头无碰撞且 4 行 GWAS 证据完整

---

## 五、升级版本至 `v1.0.4` 并同步到 GitHub 仓库

完成上述修改并通过类型检查、生产构建与界面验收后，请顺带完成以下版本发布与仓库同步操作：

1. 将 `package.json` 和 `package-lock.json` 中的版本号更新为 `1.0.4`，并重新运行一次 `npm run build` 确保产物一致。
2. 检查工作区状态，仅暂存 `package.json`、`package-lock.json` 和 `src/` 目录下的正式代码变更（包含已新增的 `src/utils/references.ts`）；**不要提交**临时计划文件（如 `POLISH_PLAN_V103.md`、`POLISH_PLAN_V104.md`、`PRISTINE_POLISH_PLAN.md`），也不要提交本地 `vite.config.ts` 中用于临时公网穿透的修改。
3. 创建清晰的提交记录（例如 `chore(release): v1.0.4 full i18n, lung GWAS citations, A4 table & form fixes`），并基于该提交打上 `v1.0.4` 版本标签。
4. 将本地 `main` 分支和 `v1.0.4` 标签同步推送至 GitHub 远端仓库 `origin`（`zhangchengxiang0571-hue/oncolocus-desktop`），以更新线上仓库代码并自动触发 GitHub Actions 跨平台打包发布。
5. 完成后向用户汇报：新提交哈希、已同步的标签名，以及本次修复项的逐条验收结果。
