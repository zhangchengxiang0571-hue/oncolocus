# OncoLocus（位点图谱）全库 327 位点 GRCh38 坐标与 GWAS Catalog 离线核验补全计划

> **执行目标**：在保留 `src/utils/locusMetrics.ts` 中已人工逐条核验的 15 条金标准 `CURATED_LOCUS_META` 的前提下，通过官方 **Ensembl GRCh38 Variation REST API** 与 **NHGRI-EBI GWAS Catalog REST API**，一次性为 `src/data/knowledge_zh.json` 中的全部 **327 个独立 rsID（334 条癌种关联）** 离线批量拉取、严格核验并生成静态数据文件 `src/data/gwas_catalog_verified.json`，随后接入 `src/utils/locusMetrics.ts` 并同步更新到 GitHub 仓库（`v1.0.5`）。
>
> **严守科研红线**：
> - **零编造 / 零估算**：只写入权威官方数据库返回的真实记录；缺失项统一留空，前端按既定样式显示 `—` / `数据缺失`。
> - **严禁跨癌种复用 OR**：仅当 GWAS Catalog 条目的 `diseaseTrait` 或 `efoTraits` 严格命中该位点对应的 `cancerId` 癌种白名单时才录入；泛癌合并值或不相关表型一律丢弃。
> - **保留人工金标准优先级**：`getLocusVisualMeta()` 优先读取 `CURATED_LOCUS_META`，仅在其未覆盖的位点/癌种上回退读取 `gwas_catalog_verified.json`。
> - **保持应用 100% 纯离线**：API 拉取仅在开发构建阶段运行一次并落盘为静态 JSON，前端运行时零网络请求。

---

## 一、编写离线核验脚本（`scripts/sync_gwas_catalog.mjs`）

从 `src/data/knowledge_zh.json` 读取全部 327 个 `kb.loci` 及其 `associations`，按以下 4 步执行核验并输出 `src/data/gwas_catalog_verified.json`：

### 步骤 1：Ensembl GRCh38 批量拉取染色体、坐标、区带与正链等位基因
- 调用 Ensembl 官方 Variation 批量接口（`rest.ensembl.org/variation/homo_sapiens`，每次 POST 150–180 个 rsID，共 2 次请求即可覆盖全库 327 个位点）。
- 从 `mappings` 中仅选取 `coord_system === 'chromosome'` 且位于常规染色体 `1–22, X, Y` 的主映射，记录：
  - `chromosome`、`start`（bp）
  - `armPosition = clamp(start / CHR_LENGTH_BP[chr], 0.02, 0.98)`（保留 3 位小数）
  - `centromerePos`（按标准 GRCh38 染色体着丝粒比例查表）
  - 正链 `refAllele` / `altAlleles`（仅限单碱基 `A/C/G/T`）与 `MAF`（若存在，格式化为百分比字符串）
- 调用 Ensembl 染色体区带接口（`rest.ensembl.org/info/assembly/homo_sapiens/{chr}?bands=1`），按 `start <= pos <= end` 精确映射官方 GRCh38 细胞遗传学区带（如 `13q12.12`、`22q12.2`）。

### 步骤 2：NHGRI-EBI GWAS Catalog 逐位点拉取并严格按癌种过滤
- 并发度控制在 `6–8`，逐个查询 `www.ebi.ac.uk/gwas/rest/api/singleNucleotidePolymorphisms/{rsid}/associations?projection=associationBySnp`（做好失败重试与速率控制）。
- 对每个位点关联的每个 `cancerId`，按以下**严格癌种白名单**匹配 `study.diseaseTrait.trait` 与 `efoTraits[].trait`（忽略大小写，任一不匹配直接跳过）：
  - `lung_cancer`：lung cancer / carcinoma / adenocarcinoma / non-small cell lung / squamous cell lung
  - `pancreatic_cancer`：pancreatic cancer / carcinoma / adenocarcinoma / ductal
  - `colorectal_cancer`：colorectal cancer / carcinoma / colon cancer / rectal cancer
  - `gastric_cancer`：gastric cancer / carcinoma / adenocarcinoma / stomach cancer
  - `esophageal_cancer`：esophageal / oesophageal cancer / carcinoma / squamous
  - `liver_cancer`：hepatocellular carcinoma / liver cancer / carcinoma
  - `kidney_cancer`：renal cell carcinoma / kidney cancer / carcinoma
  - `bladder_cancer`：bladder cancer / urinary bladder carcinoma
  - `thyroid_cancer`：thyroid cancer / carcinoma
  - `laryngeal_cancer`：laryngeal cancer / carcinoma / larynx cancer
  - `oral_cancer`：oral cancer / oral cavity / oropharyngeal / head and neck squamous
  - `cll`：chronic lymphocytic leukemia / leukaemia
  - `lymphoma`：lymphoma / hodgkin / diffuse large b-cell / follicular lymphoma
  - `multiple_myeloma`：multiple myeloma / myeloma
  - `basal_cell_carcinoma`：basal cell carcinoma
  - `glioma`：glioma / glioblastoma
  - `nasopharyngeal_cancer`：nasopharyngeal carcinoma / cancer
  - `melanoma`：melanoma / cutaneous melanoma
  - `breast_cancer`：breast cancer / carcinoma
  - `cervical_cancer`：cervical cancer / carcinoma / cervix cancer
  - `ovarian_cancer`：ovarian cancer / carcinoma
  - `uterine_fibroids`：uterine fibroid / uterine leiomyoma / leiomyoma
  - `male_breast_cancer`：male breast cancer / breast cancer / carcinoma
  - `prostate_cancer`：prostate cancer / carcinoma
  - `testicular_cancer`：testicular germ cell / testicular cancer / tumor / tumour
- **字段严格校验**：
  - 必须具备有效数值 `orPerCopyNum`（`0 < OR <= 20`）、有效 `pvalueMantissa` + `pvalueExponent`、有效 `pubmedId`、以及明确的 `strongestRiskAlleles` 单碱基风险等位基因。
  - 从 Ensembl 正链二等位基因反推 `nonEffectAllele`；如遇非回文互补链碱基可安全对齐至正链，如遇无法唯一确定链向的歧义记录则跳过不录。
  - `pValue` 格式化为规范科学计数法（如 `1.50 × 10⁻¹²`），确保 `parseCuratedPValue()` 可 100% 解析。
  - `ci95` 从 `range` 提取 `lo.toFixed(2)–hi.toFixed(2)`，缺失时记 `'—'`。
  - `ancestry` 根据 `initialSampleSize` / `replicationSampleSize` 映射为项目已有标准人群键（`East Asian (Chinese)`、`East Asian (Japanese)`、`East Asian (Meta-analysis)`、`European`、`Multi-ethnic (East Asian & European)`、`Multi-ethnic (Meta-analysis)`），确保 9 种语言自动翻译生效。
- **多条候选记录择优规则**：同一 `(rsid, cancerId)` 命中多篇文献时，优先顺序为：
  1. 东亚 / 中国人群队列优先（更贴合中文面板适用人群）；
  2. 具备完整 95% CI 优先；
  3. 统计学显著性最强（`-log10(P)` 最大）优先。

### 步骤 3：生成静态离线文件并输出覆盖率审计报告
- 输出到 `src/data/gwas_catalog_verified.json`，数据结构与 `CuratedLocusRecord` 完全一致（key 为小写 `rsid`）。
- 运行结束后在终端打印完整覆盖率审计表：
  - GRCh38 区带覆盖率（目标接近 `327 / 327`）
  - 25 个癌种各自的 GWAS 证据补全率（例如 `breast_cancer: X/12`、`cll: X/42`、`testicular_cancer: X/47` 等）

---

## 二、将静态核验库接入 `src/utils/locusMetrics.ts`

1. 在 `src/utils/locusMetrics.ts` 顶部静态导入 `gwasCatalogVerified from '../data/gwas_catalog_verified.json'`。
2. 修改 `getLocusVisualMeta(locus, cancerId)` 的合并策略：
   - 染色体与 GRCh38 区带：优先取 `CURATED_LOCUS_META[key]`，缺失时回退取 `gwasCatalogVerified[key]`。
   - `perCancer[cancerId]` 证据：优先取 `CURATED_LOCUS_META[key]?.perCancer?.[cancerId]`（保护我们已人工核验的 15 条金标准记录），缺失时回退取 `gwasCatalogVerified[key]?.perCancer?.[cancerId]`。
   - 合并 `mafLabel`（若人工未填则使用 Ensembl MAF）。
3. 确认 `src/utils/locusConsole.ts` 中的 `parseCuratedPValue()` 能正确解析 `gwas_catalog_verified.json` 中的每一条 `pValue`（写一个简短的 Node 校验脚本断言 0 条解析失败）。

---

## 三、构建验证、清理与发布 `v1.0.5` 到 GitHub

1. 运行 `npx tsc --noEmit` 与 `npm run build` 确认零报错。
2. 抽检预览页面（简体中文、日文、英文）：
   - 切换多个此前无数据的癌种（乳腺癌、肾癌、甲状腺癌、慢性淋巴细胞白血病、淋巴瘤、多发性骨髓瘤、黑色素瘤、睾丸癌等），确认 Lead Signal 大号等宽 `P` 值、微缩曼哈顿图、表格森林图置信区间与可点击 PubMed PMID 均正常渲染。
   - 确认刚才修改的“原版滑动下划线 + Blur-Up 列表动效 + 缺失位点大号浅灰 `-` / `数据缺失`”全部完好保留。
3. 将 `package.json` 和 `package-lock.json` 版本号更新为 `1.0.5`，重新运行 `npm run build`。
4. 仅暂存 `package.json`、`package-lock.json`、`scripts/sync_gwas_catalog.mjs` 与 `src/` 下的正式代码和数据变更（排除临时计划 `.md` 文件、`prototypes/` 以及本地 `vite.config.ts` 的穿透配置），提交（例如 `feat(data): v1.0.5 verify & enrich 327 loci via Ensembl GRCh38 and GWAS Catalog`），打上 `v1.0.5` 标签并同步推送 `main` 分支与 `v1.0.5` 标签到 GitHub 远端仓库 `origin`（`zhangchengxiang0571-hue/oncolocus-desktop`）。
5. 完成后向用户汇报：327 个位点的 GRCh38 区带覆盖率、25 个癌种各自的 GWAS 补全数量、新提交哈希与标签推送状态。
