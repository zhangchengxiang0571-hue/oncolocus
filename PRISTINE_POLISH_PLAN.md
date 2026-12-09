# 位点图谱 / OncoLocus — Pristine 视觉质感精修计划（供 Antigravity 执行）

> **项目根目录**：`/Users/zhangchengxiang/Claude-backup-restore-subscription-20261101-013743/Antigravity`  
> **已安装技能**：`.agents/skills/pristine`（请先加载并遵循 `pristine` 的 `/pristine polish` 工作流）  
> **核心定位**：100% 离线肿瘤易感基因位点检索与 A4 临床报告桌面端（Electron + Vite + React 19 + Tailwind CSS v4）。  
> **前置基线**：已完成第一轮基础字号（≥12px）与语义 token 规整，本轮目标是在**保留现有纯白极简 + Glisse 液态玻璃风格**的前提下，把整体视觉精致度、层级对比、呼吸感与微交互明显拉高一档。

## 一、执行流程（必须先看真机画面再动手）

1. 加载 `.agents/skills/pristine`，读取 `DESIGN.md` 与 `src/index.css` 中现有的设计 token。
2. 启动本地预览（`npm run dev` 或 `npm run build && npm run preview`），在桌面宽度（`1360×880` 与 `1440×900`）下对 **首页检索台、右侧详情抽屉、完整临床专著页、25 癌种全库目录、A4 临床报告校样台** 实际截图并做视觉诊断评分。
3. 针对诊断出的真实视觉短板执行增量精修（只改 `src/` 下的组件与样式）。
4. 精修完成后再次截屏复核，确保零控制台报错、`npm run build` 零错误，并输出简明的前后对比总结。

## 二、重点打磨方向（高体感提升项）

### 1. 首页检索台（`HeroSearchStage.tsx` / `CommandBar.tsx` / `LocusDataTable.tsx`）
- 优化 Hero 标题、副标题、双层胶囊搜索舱与 25 癌种筛选栏之间的垂直节奏和留白比例，让首屏更像 Apple / Linear 级别的极简科研工具。
- 打磨 `LocusDataTable` 的行高、表头视觉权重、等宽数据列（`rsID`、染色体区段、`OR` 效应值）的对齐与悬停反馈，让高风险位点（如 `OR ≥ 1.5`）在克制前提下更具扫读辨识度。
- 深化过浅的辅助灰（`#9CA3AF` 在 `12px` 下对比度偏低，可向 `#6B7280` / `#71717A` 适度加深一档），兼顾柔和与清晰。

### 2. 右侧磨砂玻璃抽屉（`LocusInspectorDrawer.tsx` / `LocusSpecimenVisual.tsx`）
- 精修染色体区段定位图与群体相对风险高斯曲线的视觉精致度（线条、刻度、基线对比、留白）。
- 优化抽屉内多癌种切换 Tab、元数据三列网格与临床解读摘要的排版层级，让底部主操作按钮（`加入 A4 临床报告`）与主体内容过渡更自然。

### 3. 25 癌种全库目录与临床专著详情页（`CatalogView.tsx` / `SearchResults.tsx` / `CancerKnowledgeCard.tsx`）
- 提升 25 癌种双列目录的分组节奏、位点数字对齐与悬停微交互。
- 打磨临床专著页的左侧大纲（ScrollSpy 毛玻璃胶囊）、基因型卡片与正文阅读行距，增强长文科研专著的出版级质感。

### 4. A4 临床报告校样工作室（`A4ProofingStudio.tsx` / `ReportDocument.tsx`）
- 优化左侧 `312px` 控制栏的输入控件、模块显隐行与章节大纲的对齐、间距和视觉分组，使工具栏更紧凑精致。
- 审查 A4 纸面上的辅助小字与表格对比度，确保屏幕预览与实际导出 PDF 均清晰锐利。

### 5. 顺手收尾清理
- 清理 `dsh` 上一轮遗留的未追踪临时文件（`screenshots/`、`docs/`、`scripts/capture-ui.mjs`、`scripts/check-overflow.mjs`、`scripts/make-comparisons.py`、`scripts/measure-a4.mjs`、`scripts/measure-ui.mjs`），保持仓库干净。

## 三、硬性红线与保护约束（严禁破坏）

1. **视觉风格红线**：
   - 保持纯白浅色极简主调（`#FFFFFF` / `#F7F7F8` / `#111113` + `#6366F1` 点缀）和现有字体族，**禁止**改成传统重边框医疗后台风格；
   - 本应用为 100% 本地离线引擎，**禁止**添加无意义的加载骨架屏（skeleton）、网络重试提示或冗余离线状态条。
2. **桌面端与已修复功能红线**：
   - 严禁破坏 `src/index.css` 中的 `.mac-titlebar-drag` 顶部拖拽区、`.glisse-dock` 免拖拽规则和全部 `@media print` 打印隔离样式；
   - 严禁破坏 `A4ProofingStudio.tsx` 的左右双栏独立滚动结构（`lg:h-screen lg:overflow-hidden` + 两侧 `overflow-y-auto overscroll-contain`）；
   - 严禁破坏 `HeroSearchStage.tsx` 25 癌种筛选栏的左右翻页箭头、鼠标按住拖拽和滚轮横向滚动；
   - 严禁破坏右侧抽屉按 `Esc` 关闭的无障碍交互与 `src/utils/locusMetrics.ts` 的无符号右移修复。
3. **禁止触碰的工程与数据文件**：
   - 严禁修改 `electron/`、`package.json`、`electron-builder.yml`、`.github/workflows/release.yml`（保留 `--publish never` 与 `publish: null`）；
   - 严禁修改根目录保护文件（`siri-ai-v4.conf`、`siri-ai-v5.conf`、`女性.txt`、`男性.txt`）、`raw_data/`、`src/data/knowledge_zh.json`、`src/data/knowledge_en.json`。

## 四、验收标准

- `npm run build`（`tsc -b && vite build`）零错误通过；
- 首页、抽屉、详情页、25 癌种目录、A4 报告工作室在 `1360×880` 与 `1440×900` 下无溢出、无遮挡、无控制台报错；
- 9 语言切换正常，A4 左右栏独立滚动正常，打印预览无异常。
