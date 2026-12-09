# OncoLocus v1.0.3 视觉排版、多语言一致性与学术表格精修计划

> 执行目标：解决截图反馈的三大问题——(1) 界面与报告中英文混杂；(2) A4 PDF「命中检测位点明细表」列宽失衡与文字竖排折行；(3) 首页位点列表 `OR` 列两行挤压导致基线错乱；并在验收通过后升级 `v1.0.3` 同步到 GitHub 仓库。
> 约束：保持 100% 纯离线运行、不修改 `src/data/knowledge_zh.json` / `knowledge_en.json`、保留 `--publish never` / `publish: null`、所有修改须通过 `npm run build` 验证。

---

## 一、全局国际化与中英文混杂清理（对应图一 & 图二）

### 问题定位
1. **A4 校样台底部导出按钮**（`src/components/A4ProofingStudio.tsx`）：当前硬编码为 `.xlsx` 与 `.csv (R/Py)`，在中文界面中显得生硬且与「导出 A4 PDF」语言不统一。
2. **A4 校样台空状态技术规格条**（`src/components/A4ProofingStudio.tsx`）：中文模式下仍输出 `{kb.meta.totalCancers} Panels · {kb.meta.totalUniqueRsids} rsIDs`（混入英文 `Panels`）。
3. **GWAS 研究人群与文献标签**（`src/utils/locusMetrics.ts`、`src/components/ReportDocument.tsx`、`src/components/LocusInspectorDrawer.tsx`）：
   - `GwasEvidence.ancestry` 当前为纯英文（如 `East Asian (Meta-analysis)`、`European`、`Multi-ethnic (Meta-analysis)`），直接渲染在中文 A4 PDF 报告和中文详情抽屉中，导致中英混杂。
   - `LocusInspectorDrawer.tsx` 标签存在冗余英文括号（如 `研究人群 (Population)`、`原始文献 (PMID / DOI)`、`变异等位基因 (REF > ALT · 正链)`）。
4. **P 值格式化缺陷**（`ReportDocument.tsx`、`LocusInspectorDrawer.tsx`、`LocusDataTable.tsx`）：当 `pValue` 本身包含 `<` 时（如 `< 1 × 10⁻⁵`），字符串拼接出 `P=< 1 × 10⁻⁵`（出现 `=<` 语法错误）。

### 具体改造方案
1. **在 `src/utils/locusMetrics.ts` 新增两个纯函数**：
   - `formatPValue(pValue: string, lang?: LocaleCode): string`：
     - 若 `pValue` 以 `<`、`>`、`≤`、`≥` 开头，返回 `` `P ${pValue}` ``（如 `P < 1 × 10⁻⁵`）；
     - 若为非数值标签（如 `GWAS-sig`），中文返回 `达全基因组显著性`、繁中返回 `達全基因組顯著性`、英文保持 `GWAS-sig`；
     - 其余精确数值返回 `` `P = ${pValue}` ``（如 `P = 0.002`、`P = 4.3 × 10⁻¹⁷`）。
   - `formatAncestryLabel(ancestry: string, lang: LocaleCode): string`：
     - 在 `zh` / `zh-TW` 下将常见人群标签映射为规范中文（例如：
       - `European` → `欧洲人群` / `歐洲族群`
       - `East Asian (Chinese)` → `东亚人群（中国队列）` / `東亞族群（華人佇列）`
       - `East Asian (Japanese)` → `东亚人群（日本队列）` / `東亞族群（日本佇列）`
       - `East Asian (Meta-analysis)` → `东亚人群（Meta 分析）` / `東亞族群（統合分析）`
       - `Multi-ethnic (Meta-analysis)` → `多人群（Meta 分析）` / `多族群（統合分析）`
       - `Multi-ethnic (East Asian & European)` → `多人群（东亚与欧洲）` / `多族群（東亞與歐洲）`
       - `Multi-ethnic (Asian OR 1.33)` → `多人群（亚洲人群 OR 1.33）` / `多族群（亞洲族群 OR 1.33）`
       - `Multi-ethnic (VA MVP Cohort)` → `多人群（VA MVP 队列）` / `多族群（VA MVP 佇列）`）；
     - 其他语言回退显示标准英文 `ancestry`。
2. **统一导出按钮文案（`src/components/A4ProofingStudio.tsx` + `src/i18n/ui.ts` / `uiZhTw.ts` / `localeDicts.ts`）**：
   - 将底部两个导出按钮改为完整本地化文案：
     - `zh`：`导出 Excel` / `导出 CSV`
     - `zh-TW`：`匯出 Excel` / `匯出 CSV`
     - `en`：`Export Excel` / `Export CSV`
     - 其他 7 种语言同步使用对应语言的「导出 Excel / CSV」短语（去掉 `(R/Py)` 尾缀，可在 `DelayedTooltip` 悬浮提示中说明「适用于 R / Python 下游分析」）。
   - 修复空状态规格条：`zh` 改为 `{kb.meta.totalCancers} 个癌种面板 · {kb.meta.totalUniqueRsids} 个位点`；`zh-TW` 改为 `{kb.meta.totalCancers} 個癌種面板 · {kb.meta.totalUniqueRsids} 個位點`。
3. **精简详情抽屉标签（`src/components/LocusInspectorDrawer.tsx`）**：
   - 中文模式下去掉冗余英文括号：`变异等位基因（正链 +）`、`研究人群`、`原始文献`；使用 `formatAncestryLabel(evidence.ancestry, lang)` 与 `formatPValue(evidence.pValue, lang)`。

---

## 二、A4 PDF「命中检测位点明细表」重排版（对应图二）

### 问题定位（基于图二逐项诊断）
1. **第 7 列「收录来源」被挤成单字竖排**（`正/文/主/表` 占 4 行）：表格缺少 `table-fixed` 与列宽约束，第 6 列 `GRCh38 / GWAS` 内容过长将右侧列压扁。
2. **表头孤字折行**：`样本检测结 / 果`、`参考 / 结果`、`收录 / 来源` 破坏学术三线表的整洁度。
3. **`GRCh38 / GWAS` 单格信息过载且出现 `P=<`**：4 行文字堆在一个窄格子里，且 `DOI: 10.1371/journal.pone.0087004` 强制换行，导致行高极不均匀。
4. **「反链?」误报逻辑需校准**：例如 `rs4488809` 在高美原面板中的 `referenceGenotype` 为 `TT`（反义链记法），样本 `CC` 实际与面板同链，但因为 `GwasEvidence` 记为正链 `A>G`，`assessStrandAlignment` 把 `CC` 标成了 `反链?`，造成研究者困惑。

### 具体改造方案
1. **重构表格列结构与固定列宽（`src/components/ReportDocument.tsx`）**：
   - 保持经典 **期刊三线表（`.academic-table`）**，给表格加上 `table-fixed w-full`，并使用 `<colgroup>` 显式分配 6 列宽度（总宽 100%，适配 794px A4 纸张与打印边距）：
     - **列 1 · `基因 / 位点`（`w-[21%]`）**：第一行加粗基因名（如 `TP63`），第二行 `rsID`（如 `rs4488809`，蓝色等宽）+ 极轻浅灰来源标签（如 `正文主表` / `附录`，不再单开第 7 列导致单字竖排！）。
     - **列 2 · `样本基因型`（`w-[12%]`）**：`whitespace-nowrap`，等宽左对齐；仅在确实存在链向风险时用紧凑微标展示。
     - **列 3 · `参考型`（`w-[9%]`）**：`whitespace-nowrap`，单行简短表头「参考型」（英文 `Ref`），杜绝折行。
     - **列 4 · `风险提示`（`w-[15%]`）**：`whitespace-nowrap`，放置 `RiskBadge`。
     - **列 5 · `GRCh38 定位`（`w-[13%]`）**：独立呈现细胞遗传学区段（如 `3q28`）与正链等位基因（如 `A>G (+)`），保持视觉对齐。
     - **列 6 · `GWAS 证据与溯源`（`w-[30%]`）**：充裕宽度（约 210px），分两行清爽呈现：
       - 第 1 行：`OR 1.22 (1.17–1.27) · P < 1 × 10⁻⁵`（使用 `formatPValue`，加粗 OR 值，CI 与 P 用浅灰）。
       - 第 2 行：`东亚人群（Meta 分析）· DOI: 10.1371/journal.pone.0087004`（使用 `formatAncestryLabel`，字体 `10.5px`，自然换行不挤压其他列）。
   - 所有表头统一 `whitespace-nowrap py-2.5`，确保**零单字折行、零竖排挤压**；单元格统一 `align-top py-2.5`，行距均衡舒展。
2. **修正链向校验逻辑（`src/utils/locusMetrics.ts`）**：
   - 在 `assessStrandAlignment` 中区分「相对面板参考型（`referenceGenotype`）」与「相对 GWAS 正链（`EA/NEA`）」：
     - 若样本碱基与 `referenceGenotype` 属同一链向集合（例如 `ref=TT`、`sample=CC` 对应 `T/C` 面板记法），不再误判为错误「反链?」，而是识别为按面板链向匹配（或仅在样本既不匹配正链也不匹配面板参考链时才标红 `反链?`）；
     - 避免对内置示例数据本身报红。

---

## 三、首页位点主列表排版优化（对应图三）

### 问题定位（基于图三逐项诊断）
1. **行高不齐、视觉基线破碎**：在 `LocusDataTable.tsx` 中，有 GWAS 数据的行在 `OR` 下方强行折出第二行（`1.45–1.66 · P=4.3 × 10⁻¹⁷`），而无数据的行只有单行 `—`，破坏了整张列表的高级极简节奏。
2. **`OR` 列宽度不足导致向左溢出**：`grid-cols-[1.45fr_0.75fr_0.55fr_1.45fr]` 中第 3 列仅 `0.55fr`，塞入 `1.45–1.66 · P=4.3 × 10⁻¹⁷` 后紧贴甚至逼近第 2 列 `16q24.3`。
3. **第 4 列长癌种名被截断**：如 `慢性淋巴细胞白血病 Chronic Lymphocytic Leuk...` 出现省略号截断，且与 `OR` 列的 `—` 间距略紧。
4. **`P=< 1 × 10⁻⁵` 双符号问题**同样出现在第 5 行 `TP63 rs4488809`。

### 具体改造方案（`src/components/LocusDataTable.tsx`）
1. **恢复严格单行基线（`h-[54px]` 统一行高）**：
   - 将第 3 列 `效应 OR` 恢复为**清爽单行展示**（仅展示 `3.14×`、`1.55×`、`1.22×` 或 `—`，带高效应红点提示），彻底移除挤在下方破坏基线的第二行小字。
   - 为已核验的 `OR` 数值包裹项目现有的 `<DelayedTooltip>`，鼠标悬停时优雅浮现完整统计摘要：`OR 1.55 (95% CI: 1.45–1.66) · P = 4.3 × 10⁻¹⁷ · 欧洲人群 · PMID: 21700618`；点击整行滑出右侧 `LocusInspectorDrawer` 查看全部细节与可点击文献外链。
2. **微调列宽比例与间距**：
   - 将表头与行网格由 `grid-cols-[minmax(0,1.45fr)_minmax(0,0.75fr)_minmax(0,0.55fr)_minmax(0,1.45fr)] gap-3` 调整为 `grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)_minmax(0,0.5fr)_minmax(0,1.65fr)] gap-4`，给第 4 列「关联癌种」更宽裕的展示空间，减少中英双语癌种名被截断的概率，同时拉大 `OR` 与癌种列之间的呼吸感。

---

## 四、验收与构建清单

执行完成后请逐项核对：
1. `export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH" && npm run build` 返回 `exit 0`（零 TypeScript 报错）。
2. 中文模式下检查以下 3 个页面，确认**零中英文混杂、零 `P=<`、零单字竖排**：
   - 首页位点列表（`位点检索`）：所有行单行对齐，`OR` 悬停展示完整 `95% CI · P · 人群 · PMID`。
   - 右侧详情抽屉：`REF > ALT`、中文人群名、规范 `P` 值、可点击 `PMID / DOI` 链接。
   - A4 校样台：底部按钮为「导出 Excel」「导出 CSV」；右侧 A4 报告「命中检测位点明细表」6 列对齐，无单字折行，无内置示例数据误报「反链?」。
3. 切换 `zh-TW`（繁體中文）与 `en`（English）抽查一遍，确认文案与人群名均随语言正确切换。

---

## 五、更新版本并同步到 GitHub 仓库

全部修改与构建验证通过后，请按顺序完成版本更新与 GitHub 仓库同步（远程仓库 `origin`：`zhangchengxiang0571-hue/oncolocus-desktop`）：

1. **升级版本号至 `1.0.3` 并重新打包**：将 `package.json` 与 `package-lock.json` 版本号更新为 `1.0.3`，再次运行 `npm run build` 确认最新 `dist/` 产物无报错。
2. **提交本次改动并打 `v1.0.3` 标签**：
   - 仅暂存 `package.json`、`package-lock.json` 与 `src/` 下的代码变更（不要把临时计划文档 `POLISH_PLAN_V103.md` / `PRISTINE_POLISH_PLAN.md` 提交进仓库，也不要改动受保护的原始数据与 `--publish never` 配置）。
   - 创建提交（建议提交说明：`chore(release): v1.0.3 polish i18n, A4 table layout and locus list typography`）并打上 `v1.0.3` 版本标签。
3. **同步至 GitHub 远程仓库**：将 `main` 分支与 `v1.0.3` 标签一起推送到远程 `origin`，以更新源码并触发 GitHub Actions 的 `v1.0.3` 跨平台构建工作流。
4. **验证同步结果**：检查本地分支状态与最近提交日志，确认 `main` 和 `v1.0.3` 均已成功更新到 GitHub 仓库。
